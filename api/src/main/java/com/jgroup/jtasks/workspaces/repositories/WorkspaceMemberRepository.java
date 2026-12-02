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

    List<WorkspaceMember> findAllByWorkspaceId(UUID workspaceId);

    boolean existsByWorkspaceIdAndUser_Email(UUID id, @NotNull @NotBlank @Email String email);

    Optional<WorkspaceMember> findByIdAndWorkspaceId(UUID memberId, UUID workspaceId);

    @Query("""
        SELECT count(member) > 0 FROM WorkspaceMember member
        LEFT JOIN member.roles role
        LEFT JOIN role.privileges privilege
        WHERE member.user.id = :userId
            AND member.workspace.id = :workspaceId
            AND privilege.name = :privilege
            AND member.status = :status
    """)
    boolean hasPrivilege(UUID userId, UUID workspaceId, Privileges privilege, MembershipStatus status);
}
