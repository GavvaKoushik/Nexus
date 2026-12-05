package com.nexus.nexus.organization.repository;

import com.nexus.nexus.organization.entity.OrganizationMember;
import com.nexus.nexus.organization.entity.OrganizationRole;
import com.nexus.nexus.organization.entity.Organization;
import com.nexus.nexus.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrganizationMemberRepository
        extends JpaRepository<OrganizationMember, Long> {

    Optional<OrganizationMember> findByOrganizationAndUser(
            Organization organization,
            User user
    );

    List<OrganizationMember> findByUser(User user);

    List<OrganizationMember> findByOrganization(Organization organization);

    boolean existsByOrganizationAndUser(
            Organization organization,
            User user
    );

    boolean existsByOrganizationAndUserAndRole(
            Organization organization,
            User user,
            OrganizationRole role
    );


}