package com.jgroup.jtasks.workspaces.services;

import com.jgroup.jtasks.authorization.privileges.Privileges;
import com.jgroup.jtasks.commons.MembershipStatus;
import com.jgroup.jtasks.workspaces.repositories.WorkspaceMemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class WorkspaceAuthorizationService {

    private final WorkspaceMemberRepository workspaceMemberRepository;

    public boolean hasPrivilege(UUID userId, UUID workspaceId, Privileges privilege) {
        return workspaceMemberRepository.hasPrivilege(userId, workspaceId, privilege, MembershipStatus.ACTIVE);
    }
}
