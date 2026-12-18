package kg.alatoo.backend.reservation;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Slf4j
@Component
@RequiredArgsConstructor
public class NoShowJob {

    static final int PENALTY = 10;

    private final ReservationRepository reservationRepository;

    @Scheduled(fixedDelay = 60_000)
    @Transactional
    public void markNoShows() {
        var expired = reservationRepository.findByStatusAndOffer_PickupEndBefore(
                ReservationStatus.RESERVED, Instant.now());
        for (Reservation r : expired) {
            r.setStatus(ReservationStatus.NO_SHOW);
            var buyer = r.getBuyer();
            buyer.setReliabilityScore(Math.max(0, buyer.getReliabilityScore() - PENALTY));
        }
        if (!expired.isEmpty()) {
            log.info("Marked {} reservations as no-show", expired.size());
        }
    }
}
