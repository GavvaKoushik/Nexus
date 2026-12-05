package com.nexus.nexus.organization.service;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import com.nexus.nexus.common.exception.ForbiddenException;
import com.nexus.nexus.organization.dto.AttachmentResponse;
import com.nexus.nexus.organization.entity.Organization;
import com.nexus.nexus.organization.entity.Task;
import com.nexus.nexus.organization.entity.TaskAttachment;
import com.nexus.nexus.organization.repository.OrganizationMemberRepository;
import com.nexus.nexus.organization.repository.TaskAttachmentRepository;
import com.nexus.nexus.organization.repository.TaskRepository;
import com.nexus.nexus.user.entity.User;
import com.nexus.nexus.user.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import com.nexus.nexus.organization.entity.ActivityType;
import com.nexus.nexus.organization.service.TaskActivityService;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
public class TaskAttachmentService {

    private final TaskAttachmentRepository attachmentRepository;
    private final TaskRepository taskRepository;
    private final OrganizationMemberRepository memberRepository;
    private final UserRepository userRepository;
    private final TaskActivityService activityService;


    private final Path uploadDirectory =
            Paths.get("uploads");

    public TaskAttachmentService(
            TaskAttachmentRepository attachmentRepository,
            TaskRepository taskRepository,
            OrganizationMemberRepository memberRepository,
            UserRepository userRepository,
            TaskActivityService activityService) {

        this.attachmentRepository = attachmentRepository;
        this.taskRepository = taskRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
        this.activityService = activityService;
    }

    public AttachmentResponse uploadAttachment(
            Long taskId,
            MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "File is required");
        }

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User currentUser =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"));

        Task task =
                taskRepository.findById(taskId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Task not found"));

        Organization organization =
                task.getProject().getOrganization();

        memberRepository
                .findByOrganizationAndUser(
                        organization,
                        currentUser)
                .orElseThrow(() ->
                        new ForbiddenException(
                                "You are not a member of this organization"));

        Files.createDirectories(uploadDirectory);

        String originalFileName =
                file.getOriginalFilename();

        String storedFileName =
                UUID.randomUUID() + "_" + originalFileName;

        Path filePath =
                uploadDirectory.resolve(storedFileName);

        Files.copy(
                file.getInputStream(),
                filePath
        );

        TaskAttachment attachment =
                new TaskAttachment();

        attachment.setFileName(originalFileName);
        attachment.setFileType(file.getContentType());
        attachment.setFileSize(file.getSize());
        attachment.setFilePath(filePath.toString());
        attachment.setTask(task);
        attachment.setUploadedBy(currentUser);

        TaskAttachment savedAttachment =
                attachmentRepository.save(attachment);
        activityService.recordActivity(
                task,
                currentUser,
                ActivityType.ATTACHMENT_ADDED,
                "Attachment added: " + originalFileName
        );

        return toResponse(savedAttachment);
    }

    public List<AttachmentResponse> getAttachments(
            Long taskId) {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User currentUser =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"));

        Task task =
                taskRepository.findById(taskId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Task not found"));

        Organization organization =
                task.getProject().getOrganization();

        memberRepository
                .findByOrganizationAndUser(
                        organization,
                        currentUser)
                .orElseThrow(() ->
                        new ForbiddenException(
                                "You are not a member of this organization"));

        return attachmentRepository
                .findByTaskOrderByUploadedAtAsc(task)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private AttachmentResponse toResponse(
            TaskAttachment attachment) {

        return new AttachmentResponse(
                attachment.getId(),
                attachment.getFileName(),
                attachment.getFileType(),
                attachment.getFileSize(),
                attachment.getTask().getId(),
                attachment.getUploadedBy().getId(),
                attachment.getUploadedAt()
        );
    }

    public Resource downloadAttachment(Long attachmentId)
            throws IOException {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User currentUser =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"));

        TaskAttachment attachment =
                attachmentRepository.findById(attachmentId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Attachment not found"));

        Organization organization =
                attachment.getTask()
                        .getProject()
                        .getOrganization();

        memberRepository
                .findByOrganizationAndUser(
                        organization,
                        currentUser)
                .orElseThrow(() ->
                        new ForbiddenException(
                                "You are not a member of this organization"));

        Path path =
                Paths.get(attachment.getFilePath());

        Resource resource =
                new UrlResource(
                        path.toUri()
                );

        if (!resource.exists() || !resource.isReadable()) {
            throw new RuntimeException(
                    "File not found or cannot be read");
        }

        return resource;
    }

}