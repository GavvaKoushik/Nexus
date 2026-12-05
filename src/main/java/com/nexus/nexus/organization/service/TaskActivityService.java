package com.nexus.nexus.organization.service;

import com.nexus.nexus.common.exception.ForbiddenException;
import com.nexus.nexus.organization.dto.TaskActivityResponse;
import com.nexus.nexus.organization.entity.ActivityType;
import com.nexus.nexus.organization.entity.Organization;
import com.nexus.nexus.organization.entity.Task;
import com.nexus.nexus.organization.entity.TaskActivity;
import com.nexus.nexus.organization.repository.OrganizationMemberRepository;
import com.nexus.nexus.organization.repository.TaskActivityRepository;
import com.nexus.nexus.organization.repository.TaskRepository;
import com.nexus.nexus.user.entity.User;
import com.nexus.nexus.user.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TaskActivityService {

    private final TaskActivityRepository activityRepository;
    private final TaskRepository taskRepository;
    private final OrganizationMemberRepository memberRepository;
    private final UserRepository userRepository;

    public TaskActivityService(
            TaskActivityRepository activityRepository,
            TaskRepository taskRepository,
            OrganizationMemberRepository memberRepository,
            UserRepository userRepository) {

        this.activityRepository = activityRepository;
        this.taskRepository = taskRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    public void recordActivity(
            Task task,
            User user,
            ActivityType type,
            String description) {

        TaskActivity activity = new TaskActivity();

        activity.setTask(task);
        activity.setUser(user);
        activity.setType(type);
        activity.setDescription(description);

        activityRepository.save(activity);
    }

    public List<TaskActivityResponse> getActivities(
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

        return activityRepository
                .findByTaskOrderByCreatedAtAsc(task)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private TaskActivityResponse toResponse(
            TaskActivity activity) {

        return new TaskActivityResponse(
                activity.getId(),
                activity.getType(),
                activity.getDescription(),
                activity.getTask().getId(),
                activity.getUser().getId(),
                activity.getCreatedAt()
        );
    }
}