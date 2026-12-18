package kg.alatoo.backend.pickup;

import jakarta.validation.Valid;
import kg.alatoo.backend.auth.AuthUser;
import kg.alatoo.backend.reservation.ReservationResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pickups")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SELLER')")
public class PickupController {

    private final PickupService pickupService;

    @PostMapping("/confirm")
    public ReservationResponse confirm(@AuthenticationPrincipal AuthUser user, @Valid @RequestBody PickupRequest req) {
        return pickupService.confirm(req.qrToken(), user.id());
    }
}
