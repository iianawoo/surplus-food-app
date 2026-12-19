package kg.alatoo.backend.reservation;

import kg.alatoo.backend.offer.OfferCategory;
import kg.alatoo.backend.payment.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record ReservationResponse(
        Long id, ReservationStatus status, String qrToken,
        PaymentMethod paymentMethod, PaymentStatus paymentStatus,
        Long offerId, String storeName, String address, BigDecimal price, BigDecimal minValue,
        OfferCategory category, Instant pickupStart, Instant pickupEnd, Instant createdAt
) {

    public static ReservationResponse from(Reservation r) {
        var o = r.getOffer();
        var s = o.getStore();
        return new ReservationResponse(r.getId(), r.getStatus(), r.getQrToken(),
                r.getPaymentMethod(), r.getPaymentStatus(),
                o.getId(), s.getName(), s.getAddress(), o.getPrice(), o.getMinValue(),
                o.getCategory(), o.getPickupStart(), o.getPickupEnd(), r.getCreatedAt());
    }
}
