package com.jgroup.jtasks.projects.projects.members;

import com.jgroup.jtasks.projects.projects.projects.Project;
import com.jgroup.jtasks.projects.projects.projects.ProjectRepository;
import com.jgroup.jtasks.workspaces.domains.WorkspaceMember;
import com.jgroup.jtasks.workspaces.repositories.WorkspaceMemberRepository;
import jakarta.persistence.EntityExistsException;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProjectMemberService {
    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final WorkspaceMemberRepository workspaceMemberRepository;

    @Transactional(readOnly = true)
    public List<ProjectMemberResponse> getMembers(UUID workspaceId, UUID projectId) {
        return projectRepository.findByIdAndWorkspaceId(projectId, workspaceId)
                .orElseThrow(() -> new EntityNotFoundException("Project not found"))
                .getMembers().stream().map(ProjectMember::response).toList();
    }

    @Transactional
    public ProjectMemberResponse addMember(UUID workspaceId, UUID projectId, @Valid AddProjectMemberRequest request) {
        Project project = projectRepository.findByIdAndWorkspaceId(projectId, workspaceId)
                .orElseThrow(() -> new EntityNotFoundException("Project not found"));

        WorkspaceMember workspaceMember = workspaceMemberRepository.findById(request.workspaceMemberId())
                .orElseThrow(() -> new EntityNotFoundException("Workspace member not found"));

        if (projectMemberRepository.existsByUserId(workspaceMember.getUser().getId())) {
            throw new EntityExistsException("This user already exists as a member");
        }

        ProjectMember projectMember = new ProjectMember();
        projectMember.setProject(project);
        projectMember.setUser(workspaceMember.getUser());
        return projectMemberRepository.save(projectMember).response();
    }
}
