package kg.alatoo.backend.reservation;

import jakarta.persistence.*;
import kg.alatoo.backend.offer.Offer;
import kg.alatoo.backend.payment.PaymentStatus;
import kg.alatoo.backend.user.User;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "reservations")
@Getter
@Setter
@NoArgsConstructor
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "offer_id")
    private Offer offer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "buyer_id")
    private User buyer;

    @Enumerated(EnumType.STRING)
    private ReservationStatus status;

    private String qrToken;

    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus = PaymentStatus.UNPAID;

    private Instant paidAt;
    private Instant createdAt = Instant.now();
    private Instant pickedUpAt;

    public static Reservation create(Offer offer, User buyer, PaymentMethod method) {
        Reservation r = new Reservation();
        r.offer = offer;
        r.buyer = buyer;
        r.paymentMethod = method;
        r.status = ReservationStatus.RESERVED;
        r.qrToken = UUID.randomUUID().toString().replace("-", "");
        return r;
    }
}
