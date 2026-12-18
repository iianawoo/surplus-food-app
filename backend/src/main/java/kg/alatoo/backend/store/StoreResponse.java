package kg.alatoo.backend.store;

public record StoreResponse(Long id, String name, String address, Double latitude, Double longitude, boolean verified) {

    public static StoreResponse from(Store s) {
        return new StoreResponse(s.getId(), s.getName(), s.getAddress(), s.getLatitude(), s.getLongitude(), s.isVerified());
    }
}