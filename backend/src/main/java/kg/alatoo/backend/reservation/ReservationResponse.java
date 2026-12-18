package kg.alatoo.backend.reservation;

import java.math.BigDecimal;
import java.time.Instant;

public record ReservationResponse(
        Long id, ReservationStatus status, String qrToken, PaymentMethod paymentMethod,
        Long offerId, String storeName, String address, BigDecimal price,
        Instant pickupStart, Instant pickupEnd, Instant createdAt
) {

    public static ReservationResponse from(Reservation r) {
        var o = r.getOffer();
        var s = o.getStore();
        return new ReservationResponse(r.getId(), r.getStatus(), r.getQrToken(), r.getPaymentMethod(),
                o.getId(), s.getName(), s.getAddress(), o.getPrice(),
                o.getPickupStart(), o.getPickupEnd(), r.getCreatedAt());
    }
}
