package com.company.bni.chapter.dto;

import com.company.bni.chapter.ChapterStatus;
import jakarta.validation.constraints.NotNull;

public record ChapterStatusRequest(
        @NotNull(message = "Status is required")
        ChapterStatus status
) {}
