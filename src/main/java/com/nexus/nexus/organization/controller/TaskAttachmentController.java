package com.nexus.nexus.organization.controller;

import org.springframework.core.io.Resource;
import com.nexus.nexus.organization.dto.AttachmentResponse;
import com.nexus.nexus.organization.service.TaskAttachmentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/tasks/{taskId}/attachments")
public class TaskAttachmentController {

    private final TaskAttachmentService attachmentService;

    public TaskAttachmentController(
            TaskAttachmentService attachmentService) {

        this.attachmentService = attachmentService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AttachmentResponse> uploadAttachment(
            @PathVariable Long taskId,
            @RequestParam("file") MultipartFile file)
            throws IOException {

        AttachmentResponse response =
                attachmentService.uploadAttachment(
                        taskId,
                        file
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping
    public ResponseEntity<List<AttachmentResponse>> getAttachments(
            @PathVariable Long taskId) {

        return ResponseEntity.ok(
                attachmentService.getAttachments(taskId)
        );
    }

    @GetMapping("/download/{attachmentId}")
    public ResponseEntity<Resource> downloadAttachment(
            @PathVariable Long attachmentId)
            throws IOException {

        Resource resource =
                attachmentService.downloadAttachment(
                        attachmentId
                );

        return ResponseEntity.ok()
                .header(
                        "Content-Disposition",
                        "attachment; filename=\"" +
                                resource.getFilename() +
                                "\""
                )
                .body(resource);
    }

}