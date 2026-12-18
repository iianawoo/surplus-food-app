package kg.alatoo.backend.auth;

import kg.alatoo.backend.user.Role;

public record AuthUser(Long id, String email, Role role) {
}