package kg.alatoo.backend.reservation;

import kg.alatoo.backend.auth.AuthUser;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@PreAuthorize("hasRole('BUYER')")
public class ReservationController {

    private final ReservationService reservationService;

    @PostMapping("/api/offers/{offerId}/reservations")
    public ReservationResponse reserve(@AuthenticationPrincipal AuthUser user, @PathVariable Long offerId,
                                       @RequestParam(defaultValue = "AT_PICKUP") PaymentMethod payment) {
        return reservationService.reserve(offerId, user.id(), payment);
    }

    @GetMapping("/api/reservations/my")
    public List<ReservationResponse> my(@AuthenticationPrincipal AuthUser user) {
        return reservationService.my(user.id());
    }

    @DeleteMapping("/api/reservations/{id}")
    public ReservationResponse cancel(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return reservationService.cancel(id, user.id());
    }
}