package com.nexus.nexus.organization.controller;

import com.nexus.nexus.organization.dto.CreateProjectRequest;
import com.nexus.nexus.organization.dto.ProjectResponse;
import com.nexus.nexus.organization.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/organizations/{organizationId}/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @PostMapping
    public ResponseEntity<ProjectResponse> createProject(
            @PathVariable Long organizationId,
            @Valid @RequestBody CreateProjectRequest request) {

        ProjectResponse response =
                projectService.createProject(
                        organizationId,
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping
    public ResponseEntity<List<ProjectResponse>> getProjects(
            @PathVariable Long organizationId) {

        return ResponseEntity.ok(
                projectService.getProjects(organizationId)
        );
    }
}