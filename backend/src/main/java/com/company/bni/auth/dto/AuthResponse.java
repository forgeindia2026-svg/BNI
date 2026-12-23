package com.company.bni.auth.dto;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        long expiresInMs,
        UserProfileResponse user
) {}
