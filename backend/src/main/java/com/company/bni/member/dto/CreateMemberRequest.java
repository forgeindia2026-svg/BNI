package com.company.bni.member.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record CreateMemberRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 150)
        String fullName,
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        String email,
        @Size(max = 25)
        String mobile,
        @NotBlank(message = "Initial password is required")
        @Size(min = 8, message = "Password must be at least 8 characters")
        String password,
        @NotNull(message = "Chapter ID is required")
        UUID chapterId,
        UUID categoryId,
        @Size(max = 120)
        String customCategoryName,
        @NotBlank(message = "Business name is required")
        @Size(max = 200)
        String businessName,
        @Size(max = 1000)
        String businessDescription,
        @Size(max = 255)
        String website,
        @Size(max = 500)
        String address,
        @Size(max = 255)
        String serviceArea,
        @Size(max = 500000)
        String profilePhotoUrl
) {
    public CreateMemberRequest(
            String fullName,
            String email,
            String mobile,
            String password,
            UUID chapterId,
            UUID categoryId,
            String customCategoryName,
            String businessName,
            String businessDescription,
            String website,
            String address,
            String serviceArea
    ) {
        this(fullName, email, mobile, password, chapterId, categoryId, customCategoryName,
                businessName, businessDescription, website, address, serviceArea, null);
    }
}
