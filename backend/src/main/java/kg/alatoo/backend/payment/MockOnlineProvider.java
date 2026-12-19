package kg.alatoo.backend.payment;

import kg.alatoo.backend.reservation.PaymentMethod;
import kg.alatoo.backend.reservation.Reservation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.time.Instant;

// simulates a payment gateway: every payment succeeds, refunds are only logged
@Slf4j
@Component
public class MockOnlineProvider implements PaymentProvider {

    @Override
    public PaymentMethod method() {
        return PaymentMethod.ONLINE;
    }

    @Override
    public void onReserve(Reservation r) {
        r.setPaymentStatus(PaymentStatus.PAID);
        r.setPaidAt(Instant.now());
        log.info("[mock gateway] charged reservation {}", r.getId());
    }

    @Override
    public void onPickup(Reservation r) {
        // already paid online
    }

    @Override
    public void onCancel(Reservation r) {
        if (r.getPaymentStatus() == PaymentStatus.PAID) {
            r.setPaymentStatus(PaymentStatus.REFUNDED);
            log.info("[mock gateway] refunded reservation {}", r.getId());
        }
    }
}
