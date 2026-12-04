package com.jgroup.jtasks.projects.projects;

import com.jgroup.jtasks.projects.dto.ProjectRequest;
import com.jgroup.jtasks.users.User;
import com.jgroup.jtasks.users.UserResponse;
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
@RequestMapping("/workspaces/{workspaceId}/projects")
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).PROJECTS_PROJECT_READ
        )
    """)
    public ResponseEntity<List<ProjectResponse>> getAll(@PathVariable UUID workspaceId) {
        return ResponseEntity.ok(projectService.getAll(workspaceId));
    }

    @PostMapping
    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).PROJECTS_PROJECT_CREATE
        )
    """)
    public ResponseEntity<ProjectResponse> create(
            @AuthenticationPrincipal User currentUser,
            @PathVariable UUID workspaceId,
            @Valid @RequestBody ProjectRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(projectService.create(currentUser, workspaceId, request));
    }

    @GetMapping("/{projectId}")
    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).PROJECTS_PROJECT_READ
        )
    """)
    public ResponseEntity<ProjectResponse> get(@PathVariable UUID workspaceId, @PathVariable UUID projectId) {
        return ResponseEntity.ok(projectService.get(workspaceId, projectId));
    }

    @PutMapping("/{projectId}")
    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).PROJECTS_PROJECT_UPDATE
        )
    """)
    public ResponseEntity<ProjectResponse> update(
            @PathVariable UUID workspaceId, @PathVariable UUID projectId, @Valid @RequestBody ProjectUpdate request) {
        return ResponseEntity.ok(projectService.update(workspaceId, projectId, request));
    }

    @DeleteMapping("/{projectId}")
    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).PROJECTS_PROJECT_UPDATE
        )
    """)
    public ResponseEntity<Void> delete(@PathVariable UUID workspaceId, @PathVariable UUID projectId) {
        projectService.delete(workspaceId, projectId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{projectId}/members")
    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).PROJECTS_MEMBERS_READ
        )
    """)
    public ResponseEntity<List<UserResponse>> getMembers(@PathVariable UUID workspaceId, @PathVariable UUID projectId) {
        return ResponseEntity.ok(projectService.getMembers(workspaceId, projectId));
    }
}
