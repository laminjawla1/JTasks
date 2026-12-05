package com.jgroup.jtasks.projects.projects.projects;

import com.jgroup.jtasks.projects.enums.ProjectStatus;
import com.jgroup.jtasks.projects.enums.ProjectVisibility;
import com.jgroup.jtasks.users.UserResponse;
import com.jgroup.jtasks.workspaces.dto.WorkspaceResponse;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record ProjectResponse(
        UUID id,
        String name,
        String description,
        WorkspaceResponse workspace,
        UserResponse lead,
        ProjectStatus status,
        ProjectVisibility visibility,
        LocalDate startDate,
        LocalDate endDate,
        Instant createdAt,
        Instant updatedAt
) { }
