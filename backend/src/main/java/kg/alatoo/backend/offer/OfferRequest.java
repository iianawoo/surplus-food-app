package kg.alatoo.backend.offer;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;

public record OfferRequest(
        @NotNull Long storeId,
        @NotNull OfferCategory category,
        @Size(max = 500) String description,
        @NotNull @Positive BigDecimal minValue,
        @NotNull @Positive BigDecimal price,
        @NotNull @Min(1) @Max(50) Integer quantity,
        @NotNull Instant pickupStart,
        @NotNull Instant pickupEnd,
        @Size(max = 3_000_000) String photo
) {
}
