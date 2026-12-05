package com.nexus.nexus.organization.controller;

import com.nexus.nexus.organization.dto.CreateTaskRequest;
import com.nexus.nexus.organization.dto.TaskResponse;
import com.nexus.nexus.organization.dto.UpdateTaskStatusRequest;
import com.nexus.nexus.organization.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects/{projectId}/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    public ResponseEntity<TaskResponse> createTask(
            @PathVariable Long projectId,
            @Valid @RequestBody CreateTaskRequest request) {

        TaskResponse response =
                taskService.createTask(
                        projectId,
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping
    public ResponseEntity<List<TaskResponse>> getTasks(
            @PathVariable Long projectId) {

        return ResponseEntity.ok(
                taskService.getTasks(projectId)
        );
    }

    @PatchMapping("/{taskId}/status")
    public ResponseEntity<TaskResponse> updateStatus(
            @PathVariable Long taskId,
            @Valid @RequestBody UpdateTaskStatusRequest request) {

        TaskResponse response =
                taskService.updateStatus(
                        taskId,
                        request
                );

        return ResponseEntity.ok(response);
    }

}