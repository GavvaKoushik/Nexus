package com.nexus.nexus.organization.dto;
import java.time.LocalDateTime;
public record RiskResponse(Long id, String title, String mitigationPlan, String likelihood, String impact, String status, LocalDateTime createdAt) {}
