package com.jgroup.jtasks.workspaces.dto;

import com.jgroup.jtasks.commons.MembershipStatus;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.Set;
import java.util.UUID;

public record WorkspaceMemberRequest(
        @NotEmpty
        Set<UUID> roleIds,

        @NotNull
        MembershipStatus status
) { }
