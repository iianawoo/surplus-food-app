package kg.alatoo.backend.pickup;

import kg.alatoo.backend.common.NotFoundException;
import kg.alatoo.backend.payment.PaymentService;
import kg.alatoo.backend.reservation.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class PickupService {

    private final ReservationRepository reservationRepository;
    private final PaymentService paymentService;

    @Transactional
    public ReservationResponse confirm(String qrToken, Long sellerId) {
        Reservation r = reservationRepository.findByQrToken(qrToken)
                .orElseThrow(() -> new NotFoundException("QR code not found"));
        var offer = r.getOffer();
        if (!offer.getStore().getOwner().getId().equals(sellerId)) {
            throw new AccessDeniedException("This reservation is for another store");
        }
        if (r.getStatus() != ReservationStatus.RESERVED) {
            throw new IllegalArgumentException("Reservation is " + r.getStatus());
        }
        Instant now = Instant.now();
        if (now.isBefore(offer.getPickupStart()) || now.isAfter(offer.getPickupEnd())) {
            throw new IllegalArgumentException("Outside pickup window");
        }
        r.setStatus(ReservationStatus.PICKED_UP);
        r.setPickedUpAt(now);
        paymentService.onPickup(r);
        return ReservationResponse.from(r);
    }
}
