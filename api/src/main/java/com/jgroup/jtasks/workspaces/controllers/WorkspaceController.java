package com.jgroup.jtasks.workspaces.controllers;

import com.jgroup.jtasks.auditlogs.AuditLogResponse;
import com.jgroup.jtasks.commons.MessageResponse;
import com.jgroup.jtasks.users.User;
import com.jgroup.jtasks.workspaces.dto.*;
import com.jgroup.jtasks.workspaces.services.WorkspaceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/workspaces")
public class WorkspaceController {
    private final WorkspaceService workspaceService;

    @GetMapping
    public ResponseEntity<List<WorkspaceResponse>> getAll(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(workspaceService.getAll(currentUser));
    }

    @PostMapping
    public ResponseEntity<WorkspaceResponse> create(
            @AuthenticationPrincipal User user, @Valid @RequestBody WorkspaceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(workspaceService.create(user, request));
    }

    @GetMapping("/{workspaceId}")
    public ResponseEntity<WorkspaceResponse> get(
            @AuthenticationPrincipal User currentUser, @PathVariable UUID workspaceId) {
        return ResponseEntity.ok(workspaceService.get(currentUser, workspaceId));
    }

    @PutMapping("/{workspaceId}")
    public ResponseEntity<WorkspaceResponse> update(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody WorkspaceRequest request,
            @PathVariable UUID workspaceId
    ) {
        return ResponseEntity.ok(workspaceService.update(currentUser, request, workspaceId));
    }

    @DeleteMapping("/{workspaceId}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal User currentUser, @PathVariable UUID workspaceId) {
        workspaceService.delete(currentUser, workspaceId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{workspaceId}/members")
    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).WORKSPACE_MEMBER_READ
        )
    """)
    public ResponseEntity<List<WorkspaceMemberResponse>> getMembers(@PathVariable UUID workspaceId) {
        return ResponseEntity.ok(workspaceService.getMembers(workspaceId));
    }

    @PatchMapping("/{workspaceId}/members/{memberId}")
    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).WORKSPACE_MEMBER_UPDATE
        )
    """)
    public ResponseEntity<WorkspaceMemberResponse> updateMembership(
            @PathVariable UUID workspaceId, @PathVariable UUID memberId, @Valid @RequestBody WorkspaceMemberRequest request) {
        return ResponseEntity.ok(workspaceService.updateMembership(workspaceId, memberId, request));
    }

    @DeleteMapping("/{workspaceId}/members/{memberId}")
    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).WORKSPACE_MEMBER_REMOVE
        )
    """)
    public ResponseEntity<Void> removeMember(@PathVariable UUID workspaceId, @PathVariable UUID memberId) {
        workspaceService.removeMember(workspaceId, memberId);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).WORKSPACE_INVITATION_CREATE
        )
    """)
    @PostMapping("/{workspaceId}/members/invitations")
    public ResponseEntity<MessageResponse> inviteMember(
            @AuthenticationPrincipal User currentUser,
            @PathVariable UUID workspaceId,
            @Valid @RequestBody WorkspaceMemberInvitationRequest request) {
        return ResponseEntity.ok(workspaceService.inviteMember(currentUser, workspaceId, request));
    }

    @GetMapping("/{workspaceId}/members/invitations")
    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).WORKSPACE_INVITATION_READ
        )
    """)
    public ResponseEntity<List<WorkspaceMemberInvitationResponse>> getInvitations(
            @AuthenticationPrincipal User currentUser, @PathVariable UUID workspaceId) {
        return ResponseEntity.ok(workspaceService.getInvitations(currentUser, workspaceId));
    }

    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).WORKSPACE_INVITATION_REVOKE
        )
    """)
    @PatchMapping("/{workspaceId}/members/invitations/{invitationId}")
    public ResponseEntity<Void> revokeInvitation(
            @AuthenticationPrincipal User currentUser, @PathVariable UUID workspaceId, @PathVariable UUID invitationId) {
        workspaceService.revokeInvitation(currentUser, workspaceId, invitationId);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).WORKSPACE_INVITATION_READ
        )
    """)
    @GetMapping("/{workspaceId}/members/invitations/{token}")
    public ResponseEntity<WorkspaceMemberInvitationResponse> getInvitation(
            @AuthenticationPrincipal User currentUser, @PathVariable UUID workspaceId, @PathVariable String token) {
        return ResponseEntity.ok(workspaceService.getInvitation(currentUser, workspaceId, token));
    }

    @PatchMapping("/{workspaceId}/members/invitations/{token}/accept")
    public ResponseEntity<Void> acceptInvitation(
            @AuthenticationPrincipal User currentUser, @PathVariable UUID workspaceId, @PathVariable String token) {
        workspaceService.acceptInvitation(currentUser, workspaceId, token);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{workspaceId}/members/invitations/{token}/decline")
    public ResponseEntity<Void> declineInvitation(
            @AuthenticationPrincipal User currentUser, @PathVariable UUID workspaceId, @PathVariable String token) {
        workspaceService.declineInvitation(currentUser, workspaceId, token);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).WORKSPACE_AUDIT_READ
        )
    """)
    @GetMapping("/{workspaceId}/audit-logs")
    public ResponseEntity<List<AuditLogResponse>> getAuditLogs(
            @AuthenticationPrincipal User currentUser, @PathVariable UUID workspaceId) {
        return ResponseEntity.ok(workspaceService.getAuditLogs(currentUser, workspaceId));
    }
}
