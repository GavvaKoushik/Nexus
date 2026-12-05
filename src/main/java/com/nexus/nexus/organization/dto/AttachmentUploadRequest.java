package com.nexus.nexus.organization.dto;

import org.springframework.web.multipart.MultipartFile;

public class AttachmentUploadRequest {

    private MultipartFile file;

    public MultipartFile getFile() {
        return file;
    }

    public void setFile(MultipartFile file) {
        this.file = file;
    }
}