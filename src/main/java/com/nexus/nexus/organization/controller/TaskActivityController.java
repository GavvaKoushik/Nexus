package com.nexus.nexus.organization.controller;

import com.nexus.nexus.organization.dto.TaskActivityResponse;
import com.nexus.nexus.organization.service.TaskActivityService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks/{taskId}/activities")
public class TaskActivityController {

    private final TaskActivityService activityService;

    public TaskActivityController(
            TaskActivityService activityService) {

        this.activityService = activityService;
    }

    @GetMapping
    public ResponseEntity<List<TaskActivityResponse>> getActivities(
            @PathVariable Long taskId) {

        return ResponseEntity.ok(
                activityService.getActivities(taskId)
        );
    }
}