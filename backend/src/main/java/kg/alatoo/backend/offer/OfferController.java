package kg.alatoo.backend.offer;

import jakarta.validation.Valid;
import kg.alatoo.backend.auth.AuthUser;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/offers")
@RequiredArgsConstructor
public class OfferController {

    private final OfferService offerService;

    @PostMapping
    @PreAuthorize("hasRole('SELLER')")
    public OfferResponse create(@AuthenticationPrincipal AuthUser user, @Valid @RequestBody OfferRequest req) {
        return offerService.create(user.id(), req);
    }

    @GetMapping("/nearby")
    public List<OfferResponse> nearby(@RequestParam double lat, @RequestParam double lng,
                                      @RequestParam(defaultValue = "5") double radiusKm) {
        return offerService.nearby(lat, lng, radiusKm);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('SELLER')")
    public List<OfferResponse> my(@AuthenticationPrincipal AuthUser user) {
        return offerService.myOffers(user.id());
    }

    @GetMapping("/{id}")
    public OfferResponse one(@PathVariable Long id,
                             @RequestParam(required = false) Double lat,
                             @RequestParam(required = false) Double lng) {
        return offerService.getOne(id, lat, lng);
    }
}
