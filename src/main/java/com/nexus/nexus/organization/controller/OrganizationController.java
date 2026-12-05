package com.nexus.nexus.organization.controller;

import com.nexus.nexus.organization.dto.AddMemberRequest;
import com.nexus.nexus.organization.dto.CreateOrganizationRequest;
import com.nexus.nexus.organization.dto.MyOrganizationResponse;
import com.nexus.nexus.organization.entity.Organization;
import com.nexus.nexus.organization.entity.OrganizationMember;
import com.nexus.nexus.organization.service.OrganizationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/organizations")
public class OrganizationController {

    private final OrganizationService organizationService;

    public OrganizationController(
            OrganizationService organizationService) {

        this.organizationService = organizationService;
    }

    @PostMapping
    public ResponseEntity<Organization> createOrganization(
            @Valid @RequestBody CreateOrganizationRequest request) {

        Organization organization =
                organizationService.createOrganization(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(organization);
    }

    @GetMapping("/my")
    public List<MyOrganizationResponse> getMyOrganizations() {
        return organizationService.getMyOrganizations();
    }

    @PostMapping("/{organizationId}/members")
    public ResponseEntity<Void> addMember(
            @PathVariable Long organizationId,
            @Valid @RequestBody AddMemberRequest request) {

        organizationService.addMember(
                organizationId,
                request
        );

        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{organizationId}/members/{userId}/role")
    public ResponseEntity<Void> updateMemberRole(
            @PathVariable Long organizationId,
            @PathVariable Long userId,
            @RequestParam String role) {

        organizationService.updateMemberRole(
                organizationId,
                userId,
                role
        );

        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{organizationId}/members/{userId}")
    public ResponseEntity<Void> removeMember(
            @PathVariable Long organizationId,
            @PathVariable Long userId) {

        organizationService.removeMember(
                organizationId,
                userId
        );

        return ResponseEntity.noContent().build();
    }

}