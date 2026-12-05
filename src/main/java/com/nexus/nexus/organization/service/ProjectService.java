package com.nexus.nexus.organization.service;

import com.nexus.nexus.common.exception.ForbiddenException;
import com.nexus.nexus.organization.dto.CreateProjectRequest;
import com.nexus.nexus.organization.dto.ProjectResponse;
import com.nexus.nexus.organization.entity.Organization;
import com.nexus.nexus.organization.entity.OrganizationMember;
import com.nexus.nexus.organization.entity.OrganizationRole;
import com.nexus.nexus.organization.entity.Project;
import com.nexus.nexus.organization.repository.OrganizationMemberRepository;
import com.nexus.nexus.organization.repository.OrganizationRepository;
import com.nexus.nexus.organization.repository.ProjectRepository;
import com.nexus.nexus.user.entity.User;
import com.nexus.nexus.user.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final OrganizationRepository organizationRepository;
    private final OrganizationMemberRepository memberRepository;
    private final UserRepository userRepository;

    public ProjectService(
            ProjectRepository projectRepository,
            OrganizationRepository organizationRepository,
            OrganizationMemberRepository memberRepository,
            UserRepository userRepository) {

        this.projectRepository = projectRepository;
        this.organizationRepository = organizationRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    public ProjectResponse createProject(
            Long organizationId,
            CreateProjectRequest request) {

        // 1. Get logged-in user
        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        // 2. Find organization
        Organization organization =
                organizationRepository.findById(organizationId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Organization not found"));

        // 3. Check membership
        OrganizationMember membership =
                memberRepository
                        .findByOrganizationAndUser(
                                organization,
                                currentUser)
                        .orElseThrow(() ->
                                new ForbiddenException(
                                        "You are not a member of this organization"));

        // 4. Only OWNER or ADMIN can create projects
        if (membership.getRole() != OrganizationRole.OWNER
                && membership.getRole() != OrganizationRole.ADMIN) {

            throw new ForbiddenException(
                    "Only OWNER or ADMIN can create projects");
        }

        // 5. Normalize project key
        String projectKey =
                request.getKey().trim().toUpperCase();

        // 6. Prevent duplicate key inside organization
        if (projectRepository.existsByOrganizationAndKey(
                organization,
                projectKey)) {

            throw new RuntimeException(
                    "Project key already exists");
        }

        // 7. Create project
        Project project = new Project();

        project.setName(request.getName().trim());
        project.setKey(projectKey);
        project.setDescription(request.getDescription());
        project.setOrganization(organization);

        Project savedProject =
                projectRepository.save(project);

        // 8. Convert entity → response DTO
        return new ProjectResponse(
                savedProject.getId(),
                savedProject.getName(),
                savedProject.getKey(),
                savedProject.getDescription(),
                organization.getId(),
                savedProject.getCreatedAt()
        );
    }

    public List<ProjectResponse> getProjects(
            Long organizationId) {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Organization organization =
                organizationRepository.findById(organizationId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Organization not found"));

        // User must belong to organization
        memberRepository.findByOrganizationAndUser(
                organization,
                currentUser
        ).orElseThrow(() ->
                new ForbiddenException(
                        "You are not a member of this organization"));

        return projectRepository
                .findByOrganization(organization)
                .stream()
                .map(project -> new ProjectResponse(
                        project.getId(),
                        project.getName(),
                        project.getKey(),
                        project.getDescription(),
                        organization.getId(),
                        project.getCreatedAt()
                ))
                .toList();
    }
}