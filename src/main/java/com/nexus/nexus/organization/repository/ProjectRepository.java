package com.nexus.nexus.organization.repository;

import com.nexus.nexus.organization.entity.Organization;
import com.nexus.nexus.organization.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository
        extends JpaRepository<Project, Long> {

    List<Project> findByOrganization(Organization organization);

    Optional<Project> findByOrganizationAndKey(
            Organization organization,
            String key
    );

    boolean existsByOrganizationAndKey(
            Organization organization,
            String key
    );
}