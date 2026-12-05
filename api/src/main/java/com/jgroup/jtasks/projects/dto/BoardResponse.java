package com.jgroup.jtasks.projects.dto;

import com.jgroup.jtasks.projects.projects.projects.ProjectResponse;

import java.time.Instant;
import java.util.UUID;

public record BoardResponse(
        UUID id,
        ProjectResponse project,
        String name,
        Float order,
        Instant createdAt,
        Instant updatedAt) {
}
