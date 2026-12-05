package com.jgroup.jtasks.projects.projects.members;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record AddProjectMemberRequest(@NotNull UUID workspaceMemberId) {
}
