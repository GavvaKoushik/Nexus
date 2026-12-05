package com.nexus.nexus.organization.controller;

import com.nexus.nexus.organization.dto.CommentResponse;
import com.nexus.nexus.organization.dto.CreateCommentRequest;
import com.nexus.nexus.organization.service.TaskCommentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks/{taskId}/comments")
public class TaskCommentController {

    private final TaskCommentService commentService;

    public TaskCommentController(
            TaskCommentService commentService) {

        this.commentService = commentService;
    }

    @PostMapping
    public ResponseEntity<CommentResponse> addComment(
            @PathVariable Long taskId,
            @Valid @RequestBody CreateCommentRequest request) {

        CommentResponse response =
                commentService.addComment(
                        taskId,
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping
    public ResponseEntity<List<CommentResponse>> getComments(
            @PathVariable Long taskId) {

        return ResponseEntity.ok(
                commentService.getComments(taskId)
        );
    }
}