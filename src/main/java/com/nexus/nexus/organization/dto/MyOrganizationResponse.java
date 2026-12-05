package com.nexus.nexus.organization.dto;

public class MyOrganizationResponse {

    private Long organizationId;
    private String name;
    private String slug;
    private String role;

    public MyOrganizationResponse(
            Long organizationId,
            String name,
            String slug,
            String role) {

        this.organizationId = organizationId;
        this.name = name;
        this.slug = slug;
        this.role = role;
    }

    public Long getOrganizationId() {
        return organizationId;
    }

    public String getName() {
        return name;
    }

    public String getSlug() {
        return slug;
    }

    public String getRole() {
        return role;
    }
}