package com.nexus.nexus.organization.repository;

import com.nexus.nexus.organization.entity.Task;
import com.nexus.nexus.organization.entity.TaskComment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskCommentRepository
        extends JpaRepository<TaskComment, Long> {

    List<TaskComment> findByTaskOrderByCreatedAtAsc(Task task);
}