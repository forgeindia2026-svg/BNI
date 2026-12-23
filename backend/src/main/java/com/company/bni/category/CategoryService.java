package com.company.bni.category;

import com.company.bni.category.dto.CategoryRequest;
import com.company.bni.category.dto.CategoryResponse;
import com.company.bni.common.exception.BusinessException;
import com.company.bni.common.exception.ResourceNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class CategoryService {

    private final BusinessCategoryRepository categoryRepository;

    public CategoryService(BusinessCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listActive() {
        return categoryRepository.findByStatusOrderByNameAsc(CategoryStatus.ACTIVE).stream()
                .map(CategoryResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listAll() {
        return categoryRepository.findAllByOrderByNameAsc().stream()
                .map(CategoryResponse::from)
                .toList();
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new BusinessException("Business category already exists: " + name, HttpStatus.CONFLICT);
        }
        BusinessCategory category = new BusinessCategory();
        category.setName(name);
        category.setDescription(request.description());
        category.setStatus(CategoryStatus.ACTIVE);
        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse update(UUID categoryId, CategoryRequest request) {
        BusinessCategory category = findByIdOrThrow(categoryId);
        String newName = request.name().trim();
        if (!category.getName().equalsIgnoreCase(newName) && categoryRepository.existsByNameIgnoreCase(newName)) {
            throw new BusinessException("Business category already exists: " + newName, HttpStatus.CONFLICT);
        }
        category.setName(newName);
        category.setDescription(request.description());
        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse updateStatus(UUID categoryId, CategoryStatus status) {
        BusinessCategory category = findByIdOrThrow(categoryId);
        category.setStatus(status);
        return CategoryResponse.from(categoryRepository.save(category));
    }

    public BusinessCategory findByIdOrThrow(UUID categoryId) {
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Business category not found"));
    }

    @Transactional
    public BusinessCategory findOrCreateActive(String rawName) {
        String name = rawName.trim();
        return categoryRepository.findByNameIgnoreCase(name)
                .map(existing -> {
                    if (existing.getStatus() != CategoryStatus.ACTIVE) {
                        throw new BusinessException("Category '" + existing.getName() + "' exists but is inactive");
                    }
                    return existing;
                })
                .orElseGet(() -> {
                    BusinessCategory created = new BusinessCategory();
                    created.setName(name);
                    created.setStatus(CategoryStatus.ACTIVE);
                    return categoryRepository.save(created);
                });
    }
}
