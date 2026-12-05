package com.nexus.nexus.organization.repository;

import com.nexus.nexus.organization.entity.Task;
import com.nexus.nexus.organization.entity.TaskActivity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskActivityRepository
        extends JpaRepository<TaskActivity, Long> {

    List<TaskActivity> findByTaskOrderByCreatedAtAsc(Task task);
}