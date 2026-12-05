package com.nexus.nexus.organization.service;

import com.nexus.nexus.common.exception.ForbiddenException;
import com.nexus.nexus.organization.dto.CommentResponse;
import com.nexus.nexus.organization.dto.CreateCommentRequest;
import com.nexus.nexus.organization.entity.Organization;
import com.nexus.nexus.organization.entity.Task;
import com.nexus.nexus.organization.entity.TaskComment;
import com.nexus.nexus.organization.repository.OrganizationMemberRepository;
import com.nexus.nexus.organization.repository.TaskCommentRepository;
import com.nexus.nexus.organization.repository.TaskRepository;
import com.nexus.nexus.user.entity.User;
import com.nexus.nexus.user.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import com.nexus.nexus.organization.entity.ActivityType;
import com.nexus.nexus.organization.service.TaskActivityService;

import java.util.List;

@Service
public class TaskCommentService {

    private final TaskCommentRepository commentRepository;
    private final TaskRepository taskRepository;
    private final OrganizationMemberRepository memberRepository;
    private final UserRepository userRepository;
    private final TaskActivityService activityService;

    public TaskCommentService(
            TaskCommentRepository commentRepository,
            TaskRepository taskRepository,
            OrganizationMemberRepository memberRepository,
            UserRepository userRepository,
            TaskActivityService activityService) {

        this.commentRepository = commentRepository;
        this.taskRepository = taskRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
        this.activityService = activityService;
    }

    public CommentResponse addComment(
            Long taskId,
            CreateCommentRequest request) {

        // 1. Get logged-in user
        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User currentUser =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException("User not found"));

        // 2. Find task
        Task task =
                taskRepository.findById(taskId)
                        .orElseThrow(() ->
                                new RuntimeException("Task not found"));

        // 3. Get organization through project
        Organization organization =
                task.getProject().getOrganization();

        // 4. User must belong to organization
        memberRepository
                .findByOrganizationAndUser(
                        organization,
                        currentUser)
                .orElseThrow(() ->
                        new ForbiddenException(
                                "You are not a member of this organization"));

        // 5. Create comment
        TaskComment comment = new TaskComment();

        comment.setContent(request.getContent().trim());
        comment.setTask(task);
        comment.setUser(currentUser);

        // 6. Save
        TaskComment savedComment =
                commentRepository.save(comment);
        activityService.recordActivity(
                task,
                currentUser,
                ActivityType.COMMENT_ADDED,
                "Comment added"
        );

        return toResponse(savedComment);
    }

    public List<CommentResponse> getComments(
            Long taskId) {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User currentUser =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException("User not found"));

        Task task =
                taskRepository.findById(taskId)
                        .orElseThrow(() ->
                                new RuntimeException("Task not found"));

        Organization organization =
                task.getProject().getOrganization();

        // User must belong to organization
        memberRepository
                .findByOrganizationAndUser(
                        organization,
                        currentUser)
                .orElseThrow(() ->
                        new ForbiddenException(
                                "You are not a member of this organization"));

        return commentRepository
                .findByTaskOrderByCreatedAtAsc(task)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private CommentResponse toResponse(
            TaskComment comment) {

        return new CommentResponse(
                comment.getId(),
                comment.getContent(),
                comment.getTask().getId(),
                comment.getUser().getId(),
                comment.getCreatedAt()
        );
    }
}