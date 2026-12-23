package com.company.bni.member.dto;

import jakarta.validation.constraints.Size;

public record MemberPhotoRequest(
        @Size(max = 500000, message = "Profile photo payload is too large")
        String profilePhotoUrl
) {}
