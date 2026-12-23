package com.company.bni.member.dto;

import com.company.bni.member.MemberStatus;
import jakarta.validation.constraints.NotNull;

public record MemberStatusRequest(
        @NotNull(message = "Status is required")
        MemberStatus status
) {}
