package com.jgroup.jtasks.workspaces.services;

import com.jgroup.jtasks.auditlogs.AuditLogResponse;
import com.jgroup.jtasks.authorization.privileges.PrivilegeRepository;
import com.jgroup.jtasks.authorization.roles.*;
import com.jgroup.jtasks.commons.*;
import com.jgroup.jtasks.users.User;
import com.jgroup.jtasks.users.UserRepository;
import com.jgroup.jtasks.workspaces.domains.WorkspaceMemberInvitation;
import com.jgroup.jtasks.workspaces.dto.*;
import com.jgroup.jtasks.workspaces.enums.WorkspaceMemberInvitationStatus;
import com.jgroup.jtasks.workspaces.enums.WorkspaceStatus;
import com.jgroup.jtasks.workspaces.domains.Workspace;
import com.jgroup.jtasks.workspaces.repositories.WorkspaceMemberInvitationRepository;
import com.jgroup.jtasks.workspaces.repositories.WorkspaceMemberRepository;
import com.jgroup.jtasks.workspaces.domains.WorkspaceMember;
import com.jgroup.jtasks.workspaces.repositories.WorkspaceRepository;
import jakarta.persistence.EntityExistsException;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class WorkspaceService {

    @Value("${app.workspace.invitation.expiration}")
    private Duration invitationExpiresAt;

    private final EmailService emailService;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final PrivilegeRepository privilegeRepository;
    private final WorkspaceRepository workspaceRepository;
    private final WorkspaceMemberRepository workspaceMemberRepository;
    private final WorkspaceMemberInvitationRepository workspaceMemberInvitationRepository;

    private static final int TOKEN_BYTE_LENGTH = 32;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final Base64.Encoder BASE64_ENCODER = Base64.getUrlEncoder().withoutPadding();

    @Transactional
    public WorkspaceResponse create(User currentUser, WorkspaceRequest request) {
        log.info("Creating workspace '{}' for user {}", request.name(), currentUser.getId());

        if (workspaceRepository.existsByName(request.name())) {
            throw new EntityExistsException("Workspace name already taken");
        }

        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        Workspace workspace = new Workspace();
        workspace.setName(request.name());
        workspace.setDescription(request.description());
        workspace.setSlug(slugify(request.name()));
        workspace.setStatus(WorkspaceStatus.ACTIVE);
        workspace = workspaceRepository.save(workspace);

        WorkspaceMember member = new WorkspaceMember();
        member.setUser(user);
        member.setWorkspace(workspace);
        member.setStatus(MembershipStatus.ACTIVE);
        member = workspaceMemberRepository.save(member);

        workspace.getMembers().add(member);

        seedDefaultWorkspaceRoles(workspace);

        Role role = roleRepository.findByNameAndWorkspaceId(DefaultRole.OWNER.name(), workspace.getId())
                .orElseThrow(() -> new EntityNotFoundException("OWNER role not found"));

        member.addRole(role);
        workspace = workspaceRepository.save(workspace);

        log.info("Workspace '{}' created successfully. Workspace ID: {}", workspace.getName(), workspace.getId());
        return workspace.response();
    }

    @Transactional
    private void seedDefaultWorkspaceRoles(Workspace workspace) {
        log.info("Seeding default roles for workspace: {}", workspace.getId());

        List<Role> roles = new ArrayList<>();
        for (DefaultRole defaultRole : DefaultRole.values()) {
            log.info("Creating workspace role: {}", defaultRole);

            Role role = new Role();
            role.setWorkspace(workspace);
            role.setName(defaultRole.name());
            role.setSystemRole(defaultRole.isSystemRole());
            role.setPrivileges(privilegeRepository.findAllByNameIn(defaultRole.getPrivileges()));
            roles.add(role);
            log.info("Done seeding: {}", role);
        }
        roleRepository.saveAll(roles);
        log.info("Seeded {} default roles for workspace {}", roles.size(), workspace.getId());
    }

    private String slugify(String name) {
        return name.toLowerCase().replaceAll("\\s", "-");
    }

    @Transactional(readOnly = true)
    public List<WorkspaceResponse> getAll(User currentUser) {
        var user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
        return user.getMemberships().stream()
                .map(WorkspaceMember::getWorkspace)
                .map(Workspace::response).toList();
    }

    @Transactional
    public WorkspaceResponse update(User currentUser, @Valid WorkspaceRequest request, UUID workspaceId) {
        var workspace = workspaceRepository.findByUserAndId(currentUser.getId(), workspaceId)
                .orElseThrow(() -> new EntityNotFoundException("Workspace not found"));

        if (workspaceRepository.existsByName(request.name()) && !workspace.getName().equalsIgnoreCase(request.name())) {
            throw new EntityExistsException("Workspace name already taken");
        }
        workspace.setName(request.name());
        workspace.setSlug(slugify(request.name()));
        workspace.setDescription(request.description());
        return workspaceRepository.save(workspace).response();
    }

    @Transactional
    public void delete(User currentUser, UUID workspaceId) {
        var workspace = workspaceRepository.findByUserAndId(currentUser.getId(), workspaceId)
                .orElseThrow(() -> new EntityNotFoundException("Workspace not found"));
        workspaceRepository.delete(workspace);
    }

    @Transactional(readOnly = true)
    public WorkspaceResponse get(User currentUser, UUID workspaceId) {
        return workspaceRepository.findByUserAndId(currentUser.getId(), workspaceId)
                .orElseThrow(() -> new EntityNotFoundException("Workspace not found"))
                .response();
    }

    @Transactional(readOnly = true)
    public List<WorkspaceMemberResponse> getMembers(User currentUser, UUID workspaceId) {
        var user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        workspaceMemberRepository.findByUserIdAndWorkspaceId(user.getId(), workspaceId)
                .orElseThrow(() -> new AccessDeniedException("You are not authorised to view this workspace"));

        return workspaceMemberRepository.findAllByWorkspaceId(workspaceId, MembershipStatus.ACTIVE)
                .stream().map(WorkspaceMember::response).toList();
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> getAuditLogs(User currentUser, UUID workspaceId) {
        return List.of(new AuditLogResponse());
    }

    @Transactional
    public MessageResponse inviteMember(User currentUser, UUID workspaceId, WorkspaceMemberInvitationRequest request) {
        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        String email = EmailNormalizer.normalize(request.email());

        Workspace workspace = workspaceRepository.findByUserAndId(user.getId(), workspaceId)
                .orElseThrow(() -> new EntityNotFoundException("Workspace not found"));

        if (workspaceMemberRepository.existsByWorkspaceIdAndUser_Email(workspace.getId(), email)) {
            throw new EntityExistsException("This user is already a member of the workspace");
        }

        Instant now = Instant.now();

        int updated = workspaceMemberInvitationRepository.bulkUpdateInvitationExpiry(
                email,
                workspace.getId(),
                WorkspaceMemberInvitationStatus.EXPIRED,
                WorkspaceMemberInvitationStatus.PENDING,
                now
        );
        log.info("{} previous invitation(s) expired before resend.", updated);

        List<Role> roles = roleRepository.findAllById(request.roleIds());
        if (roles.isEmpty()) {
            throw new EntityNotFoundException("Please select at least one valid role");
        }

        WorkspaceMemberInvitation invitation = new WorkspaceMemberInvitation();
        String rawToken = generateInviteToken();
        String hashedToken = hashToken(rawToken);
        invitation.setTokenHash(hashedToken);
        invitation.setEmail(email);
        invitation.setRoles(new HashSet<>(roles));
        invitation.setWorkspace(workspace);
        invitation.setExpiresAt(now.plus(invitationExpiresAt));
        workspaceMemberInvitationRepository.save(invitation);
        emailService.sendWorkspaceInvitationLink(email, rawToken, workspace);
        return new MessageResponse("Invitation sent successfully");
    }

    public String generateInviteToken() {
        byte[] randomBytes = new byte[TOKEN_BYTE_LENGTH];
        SECURE_RANDOM.nextBytes(randomBytes);
        return BASE64_ENCODER.encodeToString(randomBytes);
    }

    public static String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hashBytes);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm not available", e);
        }
    }

    @Transactional(readOnly = true)
    public List<WorkspaceMemberInvitationResponse> getInvitations(User currentUser, UUID workspaceId) {
        return workspaceMemberInvitationRepository.findAllByMemberAndWorkspace(currentUser.getId(), workspaceId)
                .stream().map(WorkspaceMemberInvitation::response).toList();
    }

    @Transactional
    public void revokeInvitation(User currentUser, UUID workspaceId, UUID invitationId) {
        WorkspaceMemberInvitation invitation = workspaceMemberInvitationRepository
                .findAllByUserAndWorkspaceAndId(currentUser.getId(), workspaceId, invitationId)
                .orElseThrow(() -> new EntityNotFoundException("Invitation not found"));

        if (invitation.getStatus() != WorkspaceMemberInvitationStatus.PENDING) {
            throw new IllegalStateException("Only pending workspaces can be revoked");
        }

        invitation.setStatus(WorkspaceMemberInvitationStatus.REVOKED);
    }

    @Transactional(readOnly = true)
    public WorkspaceMemberInvitationResponse getInvitation(User currentUser, UUID workspaceId, String token) {
        return workspaceMemberInvitationRepository
                .getInvitation(
                        currentUser.getEmail(),
                        workspaceId,
                        hashToken(token),
                        WorkspaceMemberInvitationStatus.PENDING,
                        Instant.now())
                .orElseThrow(() -> new EntityNotFoundException("Invitation to found"))
                .response();
    }

    @Transactional
    public void acceptInvitation(User currentUser, UUID workspaceId, String token) {
        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        WorkspaceMemberInvitation invitation = workspaceMemberInvitationRepository.getInvitation(
            user.getEmail(),
            workspaceId,
            hashToken(token),
            WorkspaceMemberInvitationStatus.PENDING,
            Instant.now())
        .orElseThrow(() -> new EntityNotFoundException("Invitation to found"));

        Workspace workspace = invitation.getWorkspace();

        if (invitation.getStatus() != WorkspaceMemberInvitationStatus.PENDING) {
            throw new IllegalStateException("Only pending workspaces can be accepted");
        }

        List<Role> roles = roleRepository.findAllById(invitation.getRoles().stream().map(Role::getId).toList());

        WorkspaceMember member = new WorkspaceMember();
        member.setWorkspace(workspace);
        member.setUser(user);
        member.setStatus(MembershipStatus.ACTIVE);
        member.setRoles(new HashSet<>(roles));
        member = workspaceMemberRepository.save(member);
        workspace.getMembers().add(member);
        user.getMemberships().add(member);

        invitation.setStatus(WorkspaceMemberInvitationStatus.ACCEPTED);
    }

    @Transactional
    public void declineInvitation(User currentUser, UUID workspaceId, String token) {
        WorkspaceMemberInvitation invitation = workspaceMemberInvitationRepository.getInvitation(
                currentUser.getEmail(),
                workspaceId,
                hashToken(token),
                WorkspaceMemberInvitationStatus.PENDING,
                Instant.now())
        .orElseThrow(() -> new EntityNotFoundException("Invitation to found"));

        if (invitation.getStatus() != WorkspaceMemberInvitationStatus.PENDING) {
            throw new IllegalStateException("Only pending workspaces can be decline");
        }
        invitation.setStatus(WorkspaceMemberInvitationStatus.DECLINED);
    }

    @Transactional
    public WorkspaceMemberResponse updateMembership(UUID workspaceId, UUID memberId, @Valid WorkspaceMemberRequest request) {
        WorkspaceMember member = workspaceMemberRepository.findAnActiveMember(memberId, workspaceId, MembershipStatus.ACTIVE)
                .orElseThrow(() -> new EntityNotFoundException("Member not found"));

        member.setRoles(new HashSet<>(roleRepository.findAllById(request.roleIds())));
        member.setStatus(request.status());
        return workspaceMemberRepository.save(member).response();
    }
}
