package kg.alatoo.backend.reservation;

import kg.alatoo.backend.common.SoldOutException;
import kg.alatoo.backend.offer.*;
import kg.alatoo.backend.store.Store;
import kg.alatoo.backend.store.StoreRepository;
import kg.alatoo.backend.user.Role;
import kg.alatoo.backend.user.User;
import kg.alatoo.backend.user.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class ConcurrentReservationTest {

    static final int BOXES = 10;
    static final int BUYERS = 100;

    @Autowired Map<String, ReservationStrategy> strategies;
    @Autowired UserRepository userRepository;
    @Autowired StoreRepository storeRepository;
    @Autowired OfferRepository offerRepository;
    @Autowired ReservationRepository reservationRepository;

    List<User> createdUsers = new ArrayList<>();
    Store store;
    Offer offer;

    @ParameterizedTest
    @ValueSource(strings = {"pessimistic", "optimistic", "atomic"})
    void noOverselling(String strategyName) throws Exception {
        prepareData();
        ReservationStrategy strategy = strategies.get(strategyName);

        AtomicInteger success = new AtomicInteger();
        AtomicInteger soldOut = new AtomicInteger();
        AtomicInteger conflicts = new AtomicInteger();
        AtomicInteger errors = new AtomicInteger();

        ExecutorService pool = Executors.newFixedThreadPool(BUYERS);
        CountDownLatch start = new CountDownLatch(1);
        List<Future<?>> futures = new ArrayList<>();

        for (int i = 0; i < BUYERS; i++) {
            Long buyerId = createdUsers.get(i + 1).getId();
            futures.add(pool.submit(() -> {
                start.await();
                try {
                    strategy.reserve(offer.getId(), buyerId, PaymentMethod.AT_PICKUP);
                    success.incrementAndGet();
                } catch (SoldOutException e) {
                    soldOut.incrementAndGet();
                } catch (ReservationConflictException e) {
                    conflicts.incrementAndGet();
                } catch (Exception e) {
                    errors.incrementAndGet();
                    e.printStackTrace();
                }
                return null;
            }));
        }

        long t0 = System.currentTimeMillis();
        start.countDown();
        for (Future<?> f : futures) f.get(60, TimeUnit.SECONDS);
        long took = System.currentTimeMillis() - t0;
        pool.shutdown();

        Offer after = offerRepository.findById(offer.getId()).orElseThrow();
        long saved = reservationRepository.countByOfferIdAndStatus(offer.getId(), ReservationStatus.RESERVED);

        System.out.printf("[%s] success=%d soldOut=%d conflicts=%d errors=%d left=%d time=%dms%n",
                strategyName, success.get(), soldOut.get(), conflicts.get(), errors.get(),
                after.getQuantityLeft(), took);

        assertEquals(0, errors.get());
        assertTrue(after.getQuantityLeft() >= 0);
        assertEquals(success.get(), saved);
        assertEquals(BOXES - after.getQuantityLeft(), saved);
        if (!strategyName.equals("optimistic")) {
            assertEquals(BOXES, success.get());
        }
    }

    void prepareData() {
        String tag = UUID.randomUUID().toString().substring(0, 8);
        for (int i = 0; i <= BUYERS; i++) {
            User u = new User();
            u.setName("test" + i);
            u.setEmail("t" + i + "_" + tag + "@test.kg");
            u.setPasswordHash("x");
            u.setRole(i == 0 ? Role.SELLER : Role.BUYER);
            createdUsers.add(userRepository.save(u));
        }

        store = new Store();
        store.setOwner(createdUsers.get(0));
        store.setName("Test bakery");
        store.setAddress("Bishkek");
        store.setLatitude(42.87);
        store.setLongitude(74.59);
        store = storeRepository.save(store);

        offer = new Offer();
        offer.setStore(store);
        offer.setCategory(OfferCategory.BAKERY);
        offer.setMinValue(new BigDecimal("600"));
        offer.setPrice(new BigDecimal("250"));
        offer.setQuantityTotal(BOXES);
        offer.setQuantityLeft(BOXES);
        offer.setPickupStart(Instant.now().plus(1, ChronoUnit.HOURS));
        offer.setPickupEnd(Instant.now().plus(2, ChronoUnit.HOURS));
        offer = offerRepository.save(offer);
    }

    @AfterEach
    void cleanup() {
        reservationRepository.deleteAll(
                reservationRepository.findAll().stream()
                        .filter(r -> r.getOffer().getId().equals(offer.getId()))
                        .toList());
        offerRepository.deleteById(offer.getId());
        storeRepository.delete(store);
        userRepository.deleteAll(createdUsers);
        createdUsers.clear();
    }
}
