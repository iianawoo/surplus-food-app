package kg.alatoo.backend.payment;

import kg.alatoo.backend.reservation.PaymentMethod;
import kg.alatoo.backend.reservation.Reservation;
import org.springframework.stereotype.Component;

import java.time.Instant;

@Component
public class PayAtPickupProvider implements PaymentProvider {

    @Override
    public PaymentMethod method() {
        return PaymentMethod.AT_PICKUP;
    }

    @Override
    public void onReserve(Reservation r) {
        r.setPaymentStatus(PaymentStatus.UNPAID);
    }

    @Override
    public void onPickup(Reservation r) {
        // seller takes cash or card at the counter
        r.setPaymentStatus(PaymentStatus.PAID);
        r.setPaidAt(Instant.now());
    }

    @Override
    public void onCancel(Reservation r) {
        // nothing was paid
    }
}
