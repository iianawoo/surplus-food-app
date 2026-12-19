package kg.alatoo.backend.offer;

import jakarta.validation.Valid;
import kg.alatoo.backend.auth.AuthUser;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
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

    @GetMapping("/{id}/photo")
    public ResponseEntity<byte[]> photo(@PathVariable Long id) {
        var p = offerService.photo(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(p.contentType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(1)))
                .body(p.bytes());
    }

    @GetMapping("/{id}")
    public OfferResponse one(@PathVariable Long id,
                             @RequestParam(required = false) Double lat,
                             @RequestParam(required = false) Double lng) {
        return offerService.getOne(id, lat, lng);
    }
}
