package com.nexus.nexus.organization.dto;

import java.time.LocalDateTime;

public class ProjectResponse {

    private Long id;
    private String name;
    private String key;
    private String description;
    private Long organizationId;
    private LocalDateTime createdAt;

    public ProjectResponse(
            Long id,
            String name,
            String key,
            String description,
            Long organizationId,
            LocalDateTime createdAt) {

        this.id = id;
        this.name = name;
        this.key = key;
        this.description = description;
        this.organizationId = organizationId;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getKey() {
        return key;
    }

    public String getDescription() {
        return description;
    }

    public Long getOrganizationId() {
        return organizationId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}