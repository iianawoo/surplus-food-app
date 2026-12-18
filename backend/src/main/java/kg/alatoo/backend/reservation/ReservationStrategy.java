package kg.alatoo.backend.reservation;

public interface ReservationStrategy {
    Reservation reserve(Long offerId, Long buyerId, PaymentMethod method);
}
