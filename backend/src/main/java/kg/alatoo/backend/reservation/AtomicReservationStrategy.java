package kg.alatoo.backend.reservation;

import kg.alatoo.backend.common.SoldOutException;
import kg.alatoo.backend.offer.OfferRepository;
import kg.alatoo.backend.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component("atomic")
@RequiredArgsConstructor
public class AtomicReservationStrategy implements ReservationStrategy {

    private final OfferRepository offerRepository;
    private final ReservationRepository reservationRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public Reservation reserve(Long offerId, Long buyerId, PaymentMethod method) {
        int updated = offerRepository.decrementIfAvailable(offerId);
        if (updated == 0) {
            throw new SoldOutException(offerId);
        }
        Reservation r = Reservation.create(
                offerRepository.getReferenceById(offerId),
                userRepository.getReferenceById(buyerId),
                method);
        return reservationRepository.save(r);
    }
}