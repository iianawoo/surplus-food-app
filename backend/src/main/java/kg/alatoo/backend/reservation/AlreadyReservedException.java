package kg.alatoo.backend.reservation;

public class AlreadyReservedException extends RuntimeException {
    public AlreadyReservedException() {
        super("You already reserved this box");
    }
}