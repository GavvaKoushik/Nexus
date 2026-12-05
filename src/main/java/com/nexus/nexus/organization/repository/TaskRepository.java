package com.nexus.nexus.organization.repository;

import com.nexus.nexus.organization.entity.Project;
import com.nexus.nexus.organization.entity.Task;
import com.nexus.nexus.organization.entity.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByProject(Project project);

    List<Task> findByProjectAndStatus(
            Project project,
            TaskStatus status
    );
}