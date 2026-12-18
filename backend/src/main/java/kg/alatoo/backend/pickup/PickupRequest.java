package kg.alatoo.backend.pickup;

import jakarta.validation.constraints.NotBlank;

public record PickupRequest(@NotBlank String qrToken) {
}
