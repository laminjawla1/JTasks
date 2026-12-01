package com.jgroup.jtasks.schedulers;

import com.jgroup.jtasks.workspaces.enums.WorkspaceMemberInvitationStatus;
import com.jgroup.jtasks.workspaces.repositories.WorkspaceMemberInvitationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Slf4j
@Service
@RequiredArgsConstructor
public class WorkspaceInvitationScheduler {

    private final WorkspaceMemberInvitationRepository workspaceMemberInvitationRepository;

    @Transactional
    @Scheduled(cron = "0 0 0 * * *", zone = "Africa/Banjul")
    public void expireWorkspaceMemberInvitations() {

        Instant now = Instant.now();

        int updated = workspaceMemberInvitationRepository.bulkExpireInvitations(
                WorkspaceMemberInvitationStatus.EXPIRED,
                WorkspaceMemberInvitationStatus.PENDING,
                now
        );

        log.info("{} workspace invitation(s) expired at {}.", updated, now);
    }
}
