package com.nexus.nexus.organization.dto;

import com.nexus.nexus.organization.entity.ActivityType;

import java.time.LocalDateTime;

public class TaskActivityResponse {

    private Long id;
    private ActivityType type;
    private String description;
    private Long taskId;
    private Long userId;
    private LocalDateTime createdAt;

    public TaskActivityResponse(
            Long id,
            ActivityType type,
            String description,
            Long taskId,
            Long userId,
            LocalDateTime createdAt) {

        this.id = id;
        this.type = type;
        this.description = description;
        this.taskId = taskId;
        this.userId = userId;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public ActivityType getType() {
        return type;
    }

    public String getDescription() {
        return description;
    }

    public Long getTaskId() {
        return taskId;
    }

    public Long getUserId() {
        return userId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}