package com.nexus.nexus.organization.service;

import com.nexus.nexus.common.exception.ForbiddenException;
import com.nexus.nexus.organization.dto.CreateTaskRequest;
import com.nexus.nexus.organization.dto.TaskResponse;
import com.nexus.nexus.organization.dto.UpdateTaskStatusRequest;
import com.nexus.nexus.organization.entity.*;
import com.nexus.nexus.organization.repository.*;
import com.nexus.nexus.user.entity.User;
import com.nexus.nexus.user.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import com.nexus.nexus.organization.service.TaskActivityService;
import com.nexus.nexus.organization.entity.ActivityType;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final OrganizationMemberRepository memberRepository;
    private final UserRepository userRepository;
    private final TaskActivityService activityService;

    public TaskService(
            TaskRepository taskRepository,
            ProjectRepository projectRepository,
            OrganizationMemberRepository memberRepository,
            UserRepository userRepository,
            TaskActivityService activityService) {

        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
        this.activityService = activityService;
    }

    public TaskResponse createTask(
            Long projectId,
            CreateTaskRequest request) {

        // 1. Get logged-in user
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

        // 2. Find project
        Project project =
                projectRepository.findById(projectId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Project not found"));

        Organization organization =
                project.getOrganization();

        // 3. Check organization membership
        OrganizationMember membership =
                memberRepository
                        .findByOrganizationAndUser(
                                organization,
                                currentUser)
                        .orElseThrow(() ->
                                new ForbiddenException(
                                        "You are not a member of this organization"));

        // 4. Any organization member can create a task
        //    (we'll refine permissions later)

        // 5. Create task
        Task task = new Task();

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setPriority(request.getPriority());

        // New tasks always start as TODO
        task.setStatus(TaskStatus.TODO);

        task.setProject(project);
        task.setReporter(currentUser);
        task.setDueDate(request.getDueDate());

        // 6. Assign user if assigneeId was provided
        if (request.getAssigneeId() != null) {

            User assignee =
                    userRepository.findById(
                            request.getAssigneeId()
                    ).orElseThrow(() ->
                            new RuntimeException(
                                    "Assignee not found"));

            // Assignee must belong to same organization
            memberRepository
                    .findByOrganizationAndUser(
                            organization,
                            assignee)
                    .orElseThrow(() ->
                            new ForbiddenException(
                                    "Assignee is not a member of this organization"));

            task.setAssignee(assignee);
        }

        // 7. Save
        Task savedTask =
                taskRepository.save(task);
        activityService.recordActivity(
                savedTask,
                currentUser,
                ActivityType.TASK_CREATED,
                "Task created"
        );

        return toResponse(savedTask);
    }

    public List<TaskResponse> getTasks(
            Long projectId) {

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

        Project project =
                projectRepository.findById(projectId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Project not found"));

        Organization organization =
                project.getOrganization();

        // User must belong to organization
        memberRepository
                .findByOrganizationAndUser(
                        organization,
                        currentUser)
                .orElseThrow(() ->
                        new ForbiddenException(
                                "You are not a member of this organization"));

        return taskRepository
                .findByProject(project)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private TaskResponse toResponse(Task task) {

        Long reporterId =
                task.getReporter() != null
                        ? task.getReporter().getId()
                        : null;

        Long assigneeId =
                task.getAssignee() != null
                        ? task.getAssignee().getId()
                        : null;

        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getPriority(),
                task.getProject().getId(),
                reporterId,
                assigneeId,
                task.getCreatedAt(),
                task.getUpdatedAt(),
                task.getDueDate()
        );
    }

    public TaskResponse updateStatus(
            Long taskId,
            UpdateTaskStatusRequest request) {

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

        // Check organization membership
        memberRepository
                .findByOrganizationAndUser(
                        organization,
                        currentUser)
                .orElseThrow(() ->
                        new ForbiddenException(
                                "You are not a member of this organization"));

        // Update status
        task.setStatus(request.getStatus());

        Task savedTask =
                taskRepository.save(task);
        activityService.recordActivity(
                savedTask,
                currentUser,
                ActivityType.STATUS_CHANGED,
                "Task status changed to " + savedTask.getStatus()
        );

        return toResponse(savedTask);
    }

}