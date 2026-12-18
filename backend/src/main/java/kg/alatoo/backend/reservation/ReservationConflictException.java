package kg.alatoo.backend.reservation;

public class ReservationConflictException extends RuntimeException {
    public ReservationConflictException(Long offerId) {
        super("Too many conflicts on offer " + offerId + ", try again");
    }
}
