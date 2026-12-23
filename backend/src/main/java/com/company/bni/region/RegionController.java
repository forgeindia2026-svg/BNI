package com.company.bni.region;

import com.company.bni.common.dto.ApiResponse;
import com.company.bni.region.dto.AssignAdminRequest;
import com.company.bni.region.dto.RegionRequest;
import com.company.bni.region.dto.RegionResponse;
import com.company.bni.region.dto.RegionStatusRequest;
import com.company.bni.security.CustomUserDetails;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/regions")
public class RegionController {

    private final RegionService regionService;

    public RegionController(RegionService regionService) {
        this.regionService = regionService;
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<RegionResponse>> create(@Valid @RequestBody RegionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Region created", regionService.create(request)));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'REGION_ADMIN')")
    public ResponseEntity<ApiResponse<List<RegionResponse>>> list(@AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(regionService.listForUser(principal)));
    }

    @GetMapping("/{regionId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'REGION_ADMIN')")
    public ResponseEntity<ApiResponse<RegionResponse>> getById(
            @PathVariable UUID regionId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(regionService.getById(regionId, principal)));
    }

    @PutMapping("/{regionId}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<RegionResponse>> update(
            @PathVariable UUID regionId,
            @Valid @RequestBody RegionRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Region updated", regionService.update(regionId, request)));
    }

    @PatchMapping("/{regionId}/status")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<RegionResponse>> updateStatus(
            @PathVariable UUID regionId,
            @Valid @RequestBody RegionStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Region status updated", regionService.updateStatus(regionId, request.status())));
    }

    @PostMapping("/{regionId}/admins")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> assignAdmin(
            @PathVariable UUID regionId,
            @Valid @RequestBody AssignAdminRequest request) {
        regionService.assignAdmin(regionId, request.userId());
        return ResponseEntity.ok(ApiResponse.message("Region admin assigned"));
    }
}
