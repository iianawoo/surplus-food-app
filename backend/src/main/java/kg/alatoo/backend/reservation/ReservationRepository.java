package kg.alatoo.backend.reservation;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByBuyerIdOrderByCreatedAtDesc(Long buyerId);

    Optional<Reservation> findByQrToken(String qrToken);

    long countByOfferIdAndStatus(Long offerId, ReservationStatus status);

    boolean existsByOfferIdAndBuyerIdAndStatus(Long offerId, Long buyerId, ReservationStatus status);

    List<Reservation> findByStatusAndOffer_PickupEndBefore(ReservationStatus status, Instant time);

    long countByBuyerIdAndStatusAndCreatedAtAfter(Long buyerId, ReservationStatus status, Instant after);
}
