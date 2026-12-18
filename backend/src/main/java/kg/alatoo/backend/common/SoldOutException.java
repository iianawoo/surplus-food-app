package kg.alatoo.backend.common;

public class SoldOutException extends RuntimeException {
    public SoldOutException(Long offerId) {
        super("Offer " + offerId + " is sold out");
    }
}