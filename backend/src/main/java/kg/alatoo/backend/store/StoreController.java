package kg.alatoo.backend.store;

import jakarta.validation.Valid;
import kg.alatoo.backend.auth.AuthUser;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stores")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SELLER')")
public class StoreController {

    private final StoreService storeService;

    @PostMapping
    public StoreResponse create(@AuthenticationPrincipal AuthUser user, @Valid @RequestBody StoreRequest req) {
        return storeService.create(user.id(), req);
    }

    @GetMapping("/my")
    public List<StoreResponse> my(@AuthenticationPrincipal AuthUser user) {
        return storeService.myStores(user.id());
    }
}