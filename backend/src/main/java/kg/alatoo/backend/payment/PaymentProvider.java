package kg.alatoo.backend.payment;

import kg.alatoo.backend.reservation.PaymentMethod;
import kg.alatoo.backend.reservation.Reservation;

// one implementation per payment method, a real gateway can be added later
public interface PaymentProvider {

    PaymentMethod method();

    void onReserve(Reservation reservation);

    void onPickup(Reservation reservation);

    void onCancel(Reservation reservation);
}
