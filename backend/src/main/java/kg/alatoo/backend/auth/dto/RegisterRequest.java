package kg.alatoo.backend.auth.dto;

import jakarta.validation.constraints.*;
import kg.alatoo.backend.user.Role;

public record RegisterRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 6, max = 100) String password,
        @NotNull Role role
) {
}