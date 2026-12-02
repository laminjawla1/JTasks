package com.jgroup.jtasks.workspaces.dto;

import com.jgroup.jtasks.authorization.roles.RoleResponse;
import com.jgroup.jtasks.workspaces.enums.WorkspaceMemberInvitationStatus;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public record WorkspaceMemberInvitationResponse(
        UUID id,
        WorkspaceResponse workspace,
        String email,
        Instant expiresAt,
        Set<RoleResponse> roles,
        WorkspaceMemberInvitationStatus status,
        Instant createdAt,
        Instant updatedAt
) {}
