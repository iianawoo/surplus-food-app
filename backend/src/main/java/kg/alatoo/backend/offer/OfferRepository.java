package kg.alatoo.backend.offer;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface OfferRepository extends JpaRepository<Offer, Long> {

    List<Offer> findByStatus(OfferStatus status);

    List<Offer> findByStoreId(Long storeId);

    // pessimistic: SELECT ... FOR UPDATE
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from Offer o where o.id = :id")
    Optional<Offer> findByIdForUpdate(@Param("id") Long id);

    // atomic: returns 1 if decreased, 0 if sold out
    @Modifying
    @Query("update Offer o set o.quantityLeft = o.quantityLeft - 1 where o.id = :id and o.quantityLeft > 0")
    int decrementIfAvailable(@Param("id") Long id);

    @Query("select o from Offer o join fetch o.store " +
            "where o.status = :status and o.quantityLeft > 0 and o.pickupEnd > :now")
    List<Offer> findAvailable(@Param("status") OfferStatus status, @Param("now") Instant now);

    @Query("select o from Offer o join fetch o.store where o.id = :id")
    Optional<Offer> findWithStore(@Param("id") Long id);

    @Query("select o from Offer o join fetch o.store s where s.owner.id = :ownerId order by o.pickupStart desc")
    List<Offer> findByOwner(@Param("ownerId") Long ownerId);
}

