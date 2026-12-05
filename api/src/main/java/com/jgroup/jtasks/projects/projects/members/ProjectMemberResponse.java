package com.jgroup.jtasks.projects.projects.members;

import com.jgroup.jtasks.users.UserResponse;

import java.time.Instant;
import java.util.UUID;

public record ProjectMemberResponse(UUID id, UserResponse user, Instant createdAt, Instant updatedAt) {
}
