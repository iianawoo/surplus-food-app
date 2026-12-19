package kg.alatoo.backend.offer;

import kg.alatoo.backend.common.NotFoundException;
import kg.alatoo.backend.store.Store;
import kg.alatoo.backend.store.StoreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Base64;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OfferService {

    private final OfferRepository offerRepository;
    private final StoreRepository storeRepository;

    @Transactional
    public OfferResponse create(Long sellerId, OfferRequest req) {
        Store store = storeRepository.findById(req.storeId())
                .orElseThrow(() -> new NotFoundException("Store not found"));
        if (!store.getOwner().getId().equals(sellerId)) {
            throw new AccessDeniedException("Not your store");
        }
        if (!req.pickupEnd().isAfter(req.pickupStart())) {
            throw new IllegalArgumentException("Pickup end must be after pickup start");
        }
        if (req.pickupEnd().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Pickup window is already over");
        }
        if (req.price().compareTo(req.minValue()) >= 0) {
            throw new IllegalArgumentException("Price must be lower than the box value");
        }
        if (req.photo() != null && !req.photo().startsWith("data:image/")) {
            throw new IllegalArgumentException("Photo must be an image");
        }

        Offer o = new Offer();
        o.setStore(store);
        o.setCategory(req.category());
        o.setDescription(req.description());
        o.setMinValue(req.minValue());
        o.setPrice(req.price());
        o.setQuantityTotal(req.quantity());
        o.setQuantityLeft(req.quantity());
        o.setPickupStart(req.pickupStart());
        o.setPickupEnd(req.pickupEnd());
        o.setPhoto(req.photo());
        return OfferResponse.from(offerRepository.save(o), null);
    }

    @Transactional(readOnly = true)
    public List<OfferResponse> nearby(double lat, double lng, double radiusKm) {
        return offerRepository.findAvailable(OfferStatus.ACTIVE, Instant.now()).stream()
                .map(o -> OfferResponse.from(o, distanceKm(lat, lng,
                        o.getStore().getLatitude(), o.getStore().getLongitude())))
                .filter(r -> r.distanceKm() <= radiusKm)
                .sorted(Comparator.comparing(OfferResponse::distanceKm))
                .toList();
    }

    @Transactional(readOnly = true)
    public OfferResponse getOne(Long id, Double lat, Double lng) {
        Offer o = offerRepository.findWithStore(id)
                .orElseThrow(() -> new NotFoundException("Offer not found"));
        Double distance = (lat == null || lng == null) ? null
                : distanceKm(lat, lng, o.getStore().getLatitude(), o.getStore().getLongitude());
        return OfferResponse.from(o, distance);
    }

    @Transactional(readOnly = true)
    public Photo photo(Long id) {
        Offer o = offerRepository.findById(id).orElseThrow(() -> new NotFoundException("Offer not found"));
        String data = o.getPhoto();
        if (data == null) throw new NotFoundException("No photo");
        int comma = data.indexOf(',');
        String type = data.substring(5, data.indexOf(';'));
        return new Photo(type, Base64.getDecoder().decode(data.substring(comma + 1)));
    }

    public record Photo(String contentType, byte[] bytes) {
    }

    @Transactional(readOnly = true)
    public List<OfferResponse> myOffers(Long sellerId) {
        return offerRepository.findByOwner(sellerId).stream()
                .map(o -> OfferResponse.from(o, null))
                .toList();
    }

    // haversine formula
    static double distanceKm(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}
