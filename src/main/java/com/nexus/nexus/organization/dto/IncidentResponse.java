package com.nexus.nexus.organization.dto;
import java.time.LocalDateTime;
public record IncidentResponse(Long id, String title, String affectedSystem, String resolutionNotes, String severity, String status, LocalDateTime createdAt) {}
