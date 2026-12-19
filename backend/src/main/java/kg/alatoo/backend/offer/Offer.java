package kg.alatoo.backend.offer;

import jakarta.persistence.*;
import kg.alatoo.backend.store.Store;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "offers")
@Getter
@Setter
@NoArgsConstructor
public class Offer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "store_id")
    private Store store;

    @Enumerated(EnumType.STRING)
    private OfferCategory category;

    private String description;
    private BigDecimal minValue;
    private BigDecimal price;
    private Integer quantityTotal;
    private Integer quantityLeft;
    private Instant pickupStart;
    private Instant pickupEnd;

    @Enumerated(EnumType.STRING)
    private OfferStatus status = OfferStatus.ACTIVE;

    // data url (data:image/jpeg;base64,...), small photos only
    @Column(columnDefinition = "text")
    private String photo;

    @Version
    private Integer version;
}
