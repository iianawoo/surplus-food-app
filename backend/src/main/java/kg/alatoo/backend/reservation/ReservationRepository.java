package kg.alatoo.backend.reservation;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByBuyerIdOrderByCreatedAtDesc(Long buyerId);

    Optional<Reservation> findByQrToken(String qrToken);

    long countByOfferIdAndStatus(Long offerId, ReservationStatus status);

    List<Reservation> findByStatusAndOffer_PickupEndBefore(ReservationStatus status, java.time.Instant time);
}
