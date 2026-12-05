package com.nexus.nexus.organization.dto;

import java.time.LocalDateTime;

public class AttachmentResponse {

    private Long id;
    private String fileName;
    private String fileType;
    private Long fileSize;
    private Long taskId;
    private Long uploadedBy;
    private LocalDateTime uploadedAt;

    public AttachmentResponse(
            Long id,
            String fileName,
            String fileType,
            Long fileSize,
            Long taskId,
            Long uploadedBy,
            LocalDateTime uploadedAt) {

        this.id = id;
        this.fileName = fileName;
        this.fileType = fileType;
        this.fileSize = fileSize;
        this.taskId = taskId;
        this.uploadedBy = uploadedBy;
        this.uploadedAt = uploadedAt;
    }

    public Long getId() {
        return id;
    }

    public String getFileName() {
        return fileName;
    }

    public String getFileType() {
        return fileType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public Long getTaskId() {
        return taskId;
    }

    public Long getUploadedBy() {
        return uploadedBy;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }
}