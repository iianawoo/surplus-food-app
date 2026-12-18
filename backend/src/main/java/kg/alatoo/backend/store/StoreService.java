package kg.alatoo.backend.store;

import kg.alatoo.backend.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StoreService {

    private final StoreRepository storeRepository;
    private final UserRepository userRepository;

    @Transactional
    public StoreResponse create(Long ownerId, StoreRequest req) {
        Store s = new Store();
        s.setOwner(userRepository.getReferenceById(ownerId));
        s.setName(req.name().trim());
        s.setAddress(req.address().trim());
        s.setLatitude(req.latitude());
        s.setLongitude(req.longitude());
        return StoreResponse.from(storeRepository.save(s));
    }

    @Transactional(readOnly = true)
    public List<StoreResponse> myStores(Long ownerId) {
        return storeRepository.findByOwnerId(ownerId).stream().map(StoreResponse::from).toList();
    }
}
