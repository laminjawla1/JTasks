package com.jgroup.jtasks.workspaces.services;

import com.jgroup.jtasks.authorization.privileges.Privileges;
import com.jgroup.jtasks.commons.MembershipStatus;
import com.jgroup.jtasks.workspaces.repositories.WorkspaceMemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class WorkspaceAuthorizationService {

    private final WorkspaceMemberRepository workspaceMemberRepository;

    public boolean hasPrivilege(UUID userId, UUID workspaceId, Privileges privilege) {
        return workspaceMemberRepository.existsByUserIdAndWorkspaceIdAndRolesPrivilegesNameAndStatusEquals(
            userId,
            workspaceId,
            privilege,
            MembershipStatus.ACTIVE
        );
    }
}
