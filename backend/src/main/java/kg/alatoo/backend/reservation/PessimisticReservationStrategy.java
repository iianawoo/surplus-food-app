package kg.alatoo.backend.reservation;

import kg.alatoo.backend.common.NotFoundException;
import kg.alatoo.backend.common.SoldOutException;
import kg.alatoo.backend.offer.Offer;
import kg.alatoo.backend.offer.OfferRepository;
import kg.alatoo.backend.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component("pessimistic")
@RequiredArgsConstructor
public class PessimisticReservationStrategy implements ReservationStrategy {

    private final OfferRepository offerRepository;
    private final ReservationRepository reservationRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public Reservation reserve(Long offerId, Long buyerId, PaymentMethod method) {
        // row is locked until commit, other requests wait
        Offer offer = offerRepository.findByIdForUpdate(offerId)
                .orElseThrow(() -> new NotFoundException("Offer not found"));

        if (offer.getQuantityLeft() <= 0) {
            throw new SoldOutException(offerId);
        }
        offer.setQuantityLeft(offer.getQuantityLeft() - 1);

        Reservation r = Reservation.create(offer, userRepository.getReferenceById(buyerId), method);
        return reservationRepository.save(r);
    }
}