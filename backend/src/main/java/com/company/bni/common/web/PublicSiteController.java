package com.company.bni.common.web;

import com.company.bni.category.CategoryService;
import com.company.bni.category.dto.CategoryResponse;
import com.company.bni.common.dto.ApiResponse;
import com.company.bni.testimonial.ApprovalStatus;
import com.company.bni.testimonial.TestimonialController.TestimonialResponse;
import com.company.bni.testimonial.TestimonialRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/public/site-info")
public class PublicSiteController {

    private final CategoryService categoryService;
    private final TestimonialRepository testimonialRepository;

    public PublicSiteController(CategoryService categoryService,
                                TestimonialRepository testimonialRepository) {
        this.categoryService = categoryService;
        this.testimonialRepository = testimonialRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<PublicSiteInfoResponse>> getSiteInfo() {
        List<String> categories = categoryService.listActive().stream()
                .map(CategoryResponse::name)
                .toList();
        List<TestimonialResponse> testimonials = testimonialRepository
                .findAllWithDetails(ApprovalStatus.APPROVED)
                .stream()
                .limit(6)
                .map(TestimonialResponse::from)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(new PublicSiteInfoResponse(categories, testimonials)));
    }

    public record PublicSiteInfoResponse(
            List<String> categories,
            List<TestimonialResponse> testimonials
    ) {}
}
