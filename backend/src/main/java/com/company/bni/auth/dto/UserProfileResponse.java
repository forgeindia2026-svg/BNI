package com.company.bni.auth.dto;

import com.company.bni.user.User;
import com.company.bni.user.UserStatus;

import java.util.List;
import java.util.UUID;

public record UserProfileResponse(
        UUID id,
        String fullName,
        String email,
        String mobile,
        UserStatus status,
        List<String> roles
) {
    public static UserProfileResponse from(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getMobile(),
                user.getStatus(),
                user.getRoles().stream().map(r -> r.getName().name()).sorted().toList()
        );
    }
}
