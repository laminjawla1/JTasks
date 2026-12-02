package com.jgroup.jtasks.workspaces.domains;

import com.jgroup.jtasks.authorization.roles.Role;
import com.jgroup.jtasks.commons.BaseEntity;
import com.jgroup.jtasks.workspaces.dto.WorkspaceMemberInvitationResponse;
import com.jgroup.jtasks.workspaces.enums.WorkspaceMemberInvitationStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Entity
@Getter
@Setter
@Table(name = "workspace_member_invitations")
public class WorkspaceMemberInvitation extends BaseEntity {

    @Column(nullable = false)
    private String tokenHash;

    @Column(nullable = false)
    private String email;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "workspace_id", nullable = false)
    private Workspace workspace;

    @Column(nullable = false)
    private Instant expiresAt;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "workspace_member_invitation_roles",
            joinColumns = @JoinColumn(name = "invitation_id"),
            inverseJoinColumns = @JoinColumn(name = "role_id")
    )
    private Set<Role> roles = new HashSet<>();

    @Enumerated(EnumType.STRING)
    private WorkspaceMemberInvitationStatus status = WorkspaceMemberInvitationStatus.PENDING;

    public boolean isExpired() {
        return !Instant.now().isBefore(expiresAt);
    }

    public boolean isValid() {
        return !isExpired() && status == WorkspaceMemberInvitationStatus.PENDING;
    }

    public WorkspaceMemberInvitationResponse response() {
        return new WorkspaceMemberInvitationResponse(
                getId(),
                workspace.response(),
                email,
                expiresAt,
                roles.stream().map(Role::response).collect(Collectors.toSet()),
                status,
                getCreatedAt(),
                getUpdatedAt()
        );
    }
}