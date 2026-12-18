package kg.alatoo.backend.reservation;

import kg.alatoo.backend.common.NotFoundException;
import kg.alatoo.backend.common.SoldOutException;
import kg.alatoo.backend.offer.Offer;
import kg.alatoo.backend.offer.OfferRepository;
import kg.alatoo.backend.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.concurrent.ThreadLocalRandom;

@Component("optimistic")
@RequiredArgsConstructor
public class OptimisticReservationStrategy implements ReservationStrategy {

    static final int MAX_ATTEMPTS = 10;

    private final OfferRepository offerRepository;
    private final ReservationRepository reservationRepository;
    private final UserRepository userRepository;
    private final TransactionTemplate tx;

    @Override
    public Reservation reserve(Long offerId, Long buyerId, PaymentMethod method) {
        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            try {
                return tx.execute(status -> tryReserve(offerId, buyerId, method));
            } catch (OptimisticLockingFailureException e) {
                // someone changed the offer first, try again
                sleepRandom();
            }
        }
        throw new ReservationConflictException(offerId);
    }

    private Reservation tryReserve(Long offerId, Long buyerId, PaymentMethod method) {
        Offer offer = offerRepository.findById(offerId)
                .orElseThrow(() -> new NotFoundException("Offer not found"));
        if (offer.getQuantityLeft() <= 0) {
            throw new SoldOutException(offerId);
        }
        offer.setQuantityLeft(offer.getQuantityLeft() - 1);
        offerRepository.saveAndFlush(offer);

        Reservation r = Reservation.create(offer, userRepository.getReferenceById(buyerId), method);
        return reservationRepository.save(r);
    }

    private void sleepRandom() {
        try {
            Thread.sleep(ThreadLocalRandom.current().nextInt(5, 30));
        } catch (InterruptedException ignored) {
            Thread.currentThread().interrupt();
        }
    }
}