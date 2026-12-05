package com.nexus.nexus.organization.service;

import com.nexus.nexus.common.exception.ForbiddenException;
import com.nexus.nexus.organization.dto.AddMemberRequest;
import com.nexus.nexus.organization.dto.CreateOrganizationRequest;
import com.nexus.nexus.organization.dto.MyOrganizationResponse;
import com.nexus.nexus.organization.entity.Organization;
import com.nexus.nexus.organization.entity.OrganizationMember;
import com.nexus.nexus.organization.entity.OrganizationRole;
import com.nexus.nexus.organization.repository.OrganizationMemberRepository;
import com.nexus.nexus.organization.repository.OrganizationRepository;
import com.nexus.nexus.user.entity.User;
import com.nexus.nexus.user.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OrganizationService {

    private final OrganizationRepository organizationRepository;
    private final OrganizationMemberRepository memberRepository;
    private final UserRepository userRepository;

    public OrganizationService(
            OrganizationRepository organizationRepository,
            OrganizationMemberRepository memberRepository,
            UserRepository userRepository) {

        this.organizationRepository = organizationRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    public Organization createOrganization(
            CreateOrganizationRequest request) {

        if (organizationRepository.existsBySlug(request.getSlug())) {
            throw new RuntimeException("Organization slug already exists");
        }

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Organization organization = new Organization();

        organization.setName(request.getName());
        organization.setSlug(request.getSlug());

        Organization savedOrganization =
                organizationRepository.save(organization);

        OrganizationMember member = new OrganizationMember();

        member.setOrganization(savedOrganization);
        member.setUser(user);
        member.setRole(OrganizationRole.OWNER);

        memberRepository.save(member);

        return savedOrganization;
    }

    public List<MyOrganizationResponse> getMyOrganizations() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return memberRepository.findByUser(user)
                .stream()
                .map(member -> new MyOrganizationResponse(
                        member.getOrganization().getId(),
                        member.getOrganization().getName(),
                        member.getOrganization().getSlug(),
                        member.getRole().name()
                ))
                .toList();
    }

    public void addMember(
            Long organizationId,
            AddMemberRequest request) {

        // 1. Get currently logged-in user
        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String currentUserEmail = authentication.getName();

        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() ->
                        new RuntimeException("Current user not found"));

        // 2. Find organization
        Organization organization =
                organizationRepository.findById(organizationId)
                        .orElseThrow(() ->
                                new RuntimeException("Organization not found"));

        // 3. Find current user's membership
        OrganizationMember currentMembership =
                memberRepository
                        .findByOrganizationAndUser(
                                organization,
                                currentUser
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "You are not a member of this organization"
                                ));

        // 4. Check permission
        if (currentMembership.getRole() != OrganizationRole.OWNER
                && currentMembership.getRole() != OrganizationRole.ADMIN) {

            throw new ForbiddenException(
                    "You do not have permission to add members"
            );
        }

        // 5. Find user being invited
        User userToAdd =
                userRepository.findByEmail(request.getEmail())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User with this email does not exist"
                                ));

        // 6. Check whether already a member
        if (memberRepository
                .findByOrganizationAndUser(
                        organization,
                        userToAdd
                )
                .isPresent()) {

            throw new RuntimeException(
                    "User is already a member of this organization"
            );
        }

        // 7. Convert requested role
        OrganizationRole role;

        try {
            role = OrganizationRole.valueOf(
                    request.getRole().toUpperCase()
            );
        } catch (IllegalArgumentException e) {
            throw new RuntimeException(
                    "Invalid organization role"
            );
        }

        // 8. Nobody can create another OWNER
        if (role == OrganizationRole.OWNER) {
            throw new RuntimeException(
                    "Cannot add another OWNER"
            );
        }

        // 9. Create membership
        OrganizationMember member =
                new OrganizationMember();

        member.setOrganization(organization);
        member.setUser(userToAdd);
        member.setRole(role);

        memberRepository.save(member);
    }

    public void updateMemberRole(
            Long organizationId,
            Long userId,
            String newRole) {

        // 1. Get currently logged-in user
        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String currentUserEmail = authentication.getName();

        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() ->
                        new RuntimeException("Current user not found"));

        // 2. Find organization
        Organization organization =
                organizationRepository.findById(organizationId)
                        .orElseThrow(() ->
                                new RuntimeException("Organization not found"));

        // 3. Find current user's membership
        OrganizationMember currentMembership =
                memberRepository
                        .findByOrganizationAndUser(
                                organization,
                                currentUser
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "You are not a member of this organization"
                                ));

        // 4. ONLY OWNER can change roles
        if (currentMembership.getRole() != OrganizationRole.OWNER) {

            throw new ForbiddenException(
                    "Only the organization owner can change member roles"
            );
        }

        // 5. Find the member whose role we want to change
        User targetUser = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        OrganizationMember targetMembership =
                memberRepository
                        .findByOrganizationAndUser(
                                organization,
                                targetUser
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User is not a member of this organization"
                                ));

        // 6. Convert requested role
        OrganizationRole role;

        try {
            role = OrganizationRole.valueOf(
                    newRole.toUpperCase()
            );
        } catch (IllegalArgumentException e) {

            throw new RuntimeException(
                    "Invalid organization role"
            );
        }

        // 7. Don't allow changing someone to OWNER
        if (role == OrganizationRole.OWNER) {

            throw new ForbiddenException(
                    "Cannot promote a member to OWNER"
            );
        }

        // 8. Update role
        targetMembership.setRole(role);

        memberRepository.save(targetMembership);
    }

    public void removeMember(
            Long organizationId,
            Long userId) {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String currentUserEmail = authentication.getName();

        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() ->
                        new RuntimeException("Current user not found"));

        Organization organization =
                organizationRepository.findById(organizationId)
                        .orElseThrow(() ->
                                new RuntimeException("Organization not found"));

        OrganizationMember currentMembership =
                memberRepository
                        .findByOrganizationAndUser(
                                organization,
                                currentUser
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "You are not a member of this organization"
                                ));

        // Only OWNER can remove members
        if (currentMembership.getRole() != OrganizationRole.OWNER) {

            throw new ForbiddenException(
                    "Only the organization owner can remove members"
            );
        }

        // Find the member to remove
        User targetUser =
                userRepository.findById(userId)
                        .orElseThrow(() ->
                                new RuntimeException("User not found"));

        OrganizationMember targetMembership =
                memberRepository
                        .findByOrganizationAndUser(
                                organization,
                                targetUser
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User is not a member of this organization"
                                ));

        // OWNER cannot remove themselves
        if (targetMembership.getRole() == OrganizationRole.OWNER) {

            throw new ForbiddenException(
                    "The organization owner cannot be removed"
            );
        }

        memberRepository.delete(targetMembership);
    }

}