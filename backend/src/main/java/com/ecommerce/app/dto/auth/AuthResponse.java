package com.ecommerce.app.dto.auth;

import java.util.Set;

public record AuthResponse(
        String token,
        Long userId,
        String fullName,
        String email,
        Set<String> roles
) {
}
