package kg.alatoo.backend.offer;

import java.math.BigDecimal;
import java.time.Instant;

public record OfferResponse(
        Long id, Long storeId, String storeName, String address,
        Double latitude, Double longitude, Double distanceKm,
        OfferCategory category, String description,
        BigDecimal minValue, BigDecimal price,
        Integer quantityTotal, Integer quantityLeft,
        Instant pickupStart, Instant pickupEnd, OfferStatus status,
        String photoUrl
) {

    public static OfferResponse from(Offer o, Double distanceKm) {
        var s = o.getStore();
        String photoUrl = o.getPhoto() == null ? null : "/api/offers/" + o.getId() + "/photo";
        return new OfferResponse(o.getId(), s.getId(), s.getName(), s.getAddress(),
                s.getLatitude(), s.getLongitude(), distanceKm,
                o.getCategory(), o.getDescription(), o.getMinValue(), o.getPrice(),
                o.getQuantityTotal(), o.getQuantityLeft(),
                o.getPickupStart(), o.getPickupEnd(), o.getStatus(), photoUrl);
    }
}
