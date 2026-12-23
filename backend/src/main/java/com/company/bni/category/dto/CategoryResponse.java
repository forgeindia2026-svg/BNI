package com.company.bni.category.dto;

import com.company.bni.category.BusinessCategory;
import com.company.bni.category.CategoryStatus;

import java.util.UUID;

public record CategoryResponse(
        UUID id,
        String name,
        String description,
        CategoryStatus status
) {
    public static CategoryResponse from(BusinessCategory cat) {
        return new CategoryResponse(cat.getId(), cat.getName(), cat.getDescription(), cat.getStatus());
    }
}
