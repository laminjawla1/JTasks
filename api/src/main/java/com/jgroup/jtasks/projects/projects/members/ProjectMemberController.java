package com.jgroup.jtasks.projects.projects.members;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/workspaces/{workspaceId}/projects/{projectId}")
public class ProjectMemberController {
    private final ProjectMemberService projectMemberService;

    @GetMapping("/members")
    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).PROJECTS_MEMBERS_READ
        )
    """)
    public ResponseEntity<List<ProjectMemberResponse>> getMembers(@PathVariable UUID workspaceId, @PathVariable UUID projectId) {
        return ResponseEntity.ok(projectMemberService.getMembers(workspaceId, projectId));
    }

    @PostMapping("/members")
    @PreAuthorize("""
        @workspaceAuthorizationService.hasPrivilege(
            authentication.principal.id, #workspaceId,
            T(com.jgroup.jtasks.authorization.privileges.Privileges).PROJECTS_MEMBERS_CREATE
        )
    """)
    public ResponseEntity<ProjectMemberResponse> addMember(
            @PathVariable UUID workspaceId, @PathVariable UUID projectId, @Valid @RequestBody AddProjectMemberRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(projectMemberService.addMember(workspaceId, projectId, request));
    }
}
