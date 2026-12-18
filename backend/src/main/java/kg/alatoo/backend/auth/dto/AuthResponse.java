package kg.alatoo.backend.auth.dto;

public record AuthResponse(String token, Long userId, String name, String role) {
}
