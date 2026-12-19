package kg.alatoo.backend.reservation;

import kg.alatoo.backend.common.NotFoundException;
import kg.alatoo.backend.offer.Offer;
import kg.alatoo.backend.offer.OfferRepository;
import kg.alatoo.backend.payment.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReservationService {

    static final Duration CANCEL_CUTOFF = Duration.ofMinutes(30);

    private final Map<String, ReservationStrategy> strategies;
    private final ReservationRepository reservationRepository;
    private final OfferRepository offerRepository;
    private final PaymentService paymentService;

    @Value("${app.reservation.strategy:pessimistic}")
    private String strategyName;

    public ReservationResponse reserve(Long offerId, Long buyerId, PaymentMethod method) {
        if (reservationRepository.existsByOfferIdAndBuyerIdAndStatus(offerId, buyerId, ReservationStatus.RESERVED)) {
            throw new AlreadyReservedException();
        }
        paymentService.checkAllowed(buyerId, method);

        Reservation r = strategies.get(strategyName).reserve(offerId, buyerId, method);
        paymentService.onReserve(r.getId());
        return getOne(r.getId());
    }

    @Transactional(readOnly = true)
    public ReservationResponse getOne(Long id) {
        return reservationRepository.findById(id).map(ReservationResponse::from)
                .orElseThrow(() -> new NotFoundException("Reservation not found"));
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> my(Long buyerId) {
        return reservationRepository.findByBuyerIdOrderByCreatedAtDesc(buyerId).stream()
                .map(ReservationResponse::from).toList();
    }

    @Transactional
    public ReservationResponse cancel(Long reservationId, Long buyerId) {
        Reservation r = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new NotFoundException("Reservation not found"));
        if (!r.getBuyer().getId().equals(buyerId)) {
            throw new AccessDeniedException("Not your reservation");
        }
        if (r.getStatus() != ReservationStatus.RESERVED) {
            throw new IllegalArgumentException("Reservation cannot be cancelled");
        }
        if (Instant.now().isAfter(r.getOffer().getPickupStart().minus(CANCEL_CUTOFF))) {
            throw new IllegalArgumentException("Too late to cancel");
        }

        Offer offer = offerRepository.findByIdForUpdate(r.getOffer().getId()).orElseThrow();
        offer.setQuantityLeft(offer.getQuantityLeft() + 1);
        r.setStatus(ReservationStatus.CANCELLED);
        paymentService.onCancel(r);
        return ReservationResponse.from(r);
    }
}
