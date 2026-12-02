package com.jgroup.jtasks.workspaces.repositories;

import com.jgroup.jtasks.workspaces.domains.WorkspaceMemberInvitation;
import com.jgroup.jtasks.workspaces.enums.WorkspaceMemberInvitationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface WorkspaceMemberInvitationRepository extends JpaRepository<WorkspaceMemberInvitation, UUID> {
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
        UPDATE WorkspaceMemberInvitation invitation
        SET invitation.expiresAt = :now,
            invitation.status = :status,
            invitation.updatedAt = :now
        WHERE invitation.email = :email
          AND invitation.workspace.id = :workspaceId
          AND invitation.status = :pending
          AND invitation.expiresAt > :now
    """)
    int bulkUpdateInvitationExpiry(
            String email,
            UUID workspaceId,
            WorkspaceMemberInvitationStatus status,
            WorkspaceMemberInvitationStatus pending,
            Instant now
    );

    @Query("""
        SELECT invitation FROM WorkspaceMemberInvitation invitation
        LEFT JOIN FETCH invitation.workspace workspace
        LEFT JOIN FETCH workspace.members member
        WHERE workspace.id = :workspaceId AND member.user.id = :memberId
    """)
    List<WorkspaceMemberInvitation> findAllByMemberAndWorkspace(UUID memberId, UUID workspaceId);


    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
        UPDATE WorkspaceMemberInvitation invitation
        SET invitation.status = :status,
            invitation.updatedAt = :now
        WHERE invitation.status = :pending
          AND invitation.expiresAt <= :now
    """)
    int bulkExpireInvitations(
            @Param("status") WorkspaceMemberInvitationStatus status,
            @Param("pending") WorkspaceMemberInvitationStatus pending,
            @Param("now") Instant now
    );

    @Query("""
        SELECT invitation FROM WorkspaceMemberInvitation invitation
        LEFT JOIN FETCH invitation.workspace workspace
        LEFT JOIN FETCH workspace.members member
        WHERE workspace.id = :workspaceId AND member.user.id = :memberId AND invitation.id = :invitationId
    """)
    Optional<WorkspaceMemberInvitation> findAllByUserAndWorkspaceAndId(UUID memberId, UUID workspaceId, UUID invitationId);

    @Query("""
        SELECT invitation FROM WorkspaceMemberInvitation invitation
        LEFT JOIN FETCH invitation.workspace workspace
        WHERE workspace.id = :workspaceId
            AND invitation.tokenHash = :tokenHash
            AND invitation.email = :email
            AND invitation.status = :status
            AND invitation.expiresAt > :now
    """)
    Optional<WorkspaceMemberInvitation> getInvitation(
            String email,
            UUID workspaceId,
            String tokenHash,
            WorkspaceMemberInvitationStatus status,
            Instant now
    );
}
