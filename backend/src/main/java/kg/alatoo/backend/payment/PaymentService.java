package kg.alatoo.backend.payment;

import kg.alatoo.backend.reservation.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
public class PaymentService {

    static final int MAX_NO_SHOWS = 2;
    static final Duration NO_SHOW_PERIOD = Duration.ofDays(30);

    private final Map<PaymentMethod, PaymentProvider> providers = new EnumMap<>(PaymentMethod.class);
    private final ReservationRepository reservationRepository;

    public PaymentService(List<PaymentProvider> providerList, ReservationRepository reservationRepository) {
        providerList.forEach(p -> providers.put(p.method(), p));
        this.reservationRepository = reservationRepository;
    }

    // after 2 no-shows in 30 days the buyer can only pay online
    public void checkAllowed(Long buyerId, PaymentMethod method) {
        if (method != PaymentMethod.AT_PICKUP) return;
        long noShows = reservationRepository.countByBuyerIdAndStatusAndCreatedAtAfter(
                buyerId, ReservationStatus.NO_SHOW, Instant.now().minus(NO_SHOW_PERIOD));
        if (noShows >= MAX_NO_SHOWS) {
            throw new IllegalArgumentException("Pay at pickup is not available after " + MAX_NO_SHOWS
                    + " missed pickups. Please pay online");
        }
    }

    @Transactional
    public void onReserve(Long reservationId) {
        Reservation r = reservationRepository.findById(reservationId).orElseThrow();
        provider(r).onReserve(r);
    }

    public void onPickup(Reservation r) {
        provider(r).onPickup(r);
    }

    public void onCancel(Reservation r) {
        provider(r).onCancel(r);
    }

    private PaymentProvider provider(Reservation r) {
        PaymentProvider p = providers.get(r.getPaymentMethod());
        if (p == null) throw new IllegalStateException("No provider for " + r.getPaymentMethod());
        return p;
    }
}
