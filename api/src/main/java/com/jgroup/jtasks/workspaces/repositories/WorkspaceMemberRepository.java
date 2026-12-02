package com.jgroup.jtasks.workspaces.repositories;

import com.jgroup.jtasks.authorization.privileges.Privileges;
import com.jgroup.jtasks.commons.MembershipStatus;
import com.jgroup.jtasks.workspaces.domains.WorkspaceMember;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface WorkspaceMemberRepository extends JpaRepository<WorkspaceMember, UUID> {
    Optional<WorkspaceMember> findByUserIdAndWorkspaceId(UUID userId, UUID workspaceId);

    @Query("""
        SELECT membership FROM WorkspaceMember membership
        LEFT JOIN FETCH membership.user user
        WHERE user.id = :userId AND membership.status = :status
    """)
    List<WorkspaceMember> findAllByUserIdAndStatusEquals(UUID userId, MembershipStatus status);

    @Query("""
        SELECT membership FROM WorkspaceMember membership
        LEFT JOIN FETCH membership.workspace workspace
        WHERE workspace.id = :workspaceId AND membership.status = :status
    """)
    List<WorkspaceMember> findAllByWorkspaceId(UUID workspaceId, MembershipStatus status);

    boolean existsByWorkspaceIdAndUser_Email(UUID id, @NotNull @NotBlank @Email String email);

    boolean existsByUserIdAndWorkspaceIdAndRolesPrivilegesNameAndStatusEquals(UUID userId, UUID workspaceId, Privileges privilege, MembershipStatus membershipStatus);

    @Query("""
        SELECT member FROM WorkspaceMember member
        WHERE member.id = :memberId AND member.workspace.id = :workspaceId AND member.status = :status
    """)
    Optional<WorkspaceMember> findAnActiveMember(UUID memberId, UUID workspaceId, MembershipStatus status);
}
