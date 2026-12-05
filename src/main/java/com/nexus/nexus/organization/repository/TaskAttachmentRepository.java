package com.nexus.nexus.organization.repository;

import com.nexus.nexus.organization.entity.Task;
import com.nexus.nexus.organization.entity.TaskAttachment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskAttachmentRepository
        extends JpaRepository<TaskAttachment, Long> {

    List<TaskAttachment> findByTaskOrderByUploadedAtAsc(Task task);
}