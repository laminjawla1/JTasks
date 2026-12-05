package com.jgroup.jtasks.projects.projects.projects;

import com.jgroup.jtasks.projects.dto.ProjectRequest;
import com.jgroup.jtasks.projects.enums.*;
import com.jgroup.jtasks.projects.projects.members.ProjectMember;
import com.jgroup.jtasks.projects.projects.members.ProjectMemberRepository;
import com.jgroup.jtasks.users.User;
import com.jgroup.jtasks.users.UserRepository;
import com.jgroup.jtasks.workspaces.domains.Workspace;
import com.jgroup.jtasks.workspaces.domains.WorkspaceMember;
import com.jgroup.jtasks.workspaces.repositories.WorkspaceMemberRepository;
import com.jgroup.jtasks.workspaces.repositories.WorkspaceRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProjectService {
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final WorkspaceRepository workspaceRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final WorkspaceMemberRepository workspaceMemberRepository;

    @Transactional
    public ProjectResponse create(User currentUser, UUID workspaceId, ProjectRequest request) {
        User user = userRepository
                .findById(currentUser.getId()).orElseThrow(() -> new EntityNotFoundException("User not found"));

        Workspace workspace = workspaceRepository
                .findByUserAndId(currentUser.getId(), workspaceId)
                .orElseThrow(() -> new EntityNotFoundException("Workspace does not exist"));

        Project project = new Project();
        project.setName(request.name());
        project.setDescription(request.description());
        project.setWorkspace(workspace);
        project.setStatus(ProjectStatus.PENDING);
        project.setVisibility(request.visibility());
        project.setStartDate(request.startDate());
        project.setEndDate(request.endDate());
        project = projectRepository.save(project);

        WorkspaceMember leadMember = workspaceMemberRepository.findById(request.leadId())
                .orElseThrow(() -> new EntityNotFoundException("The selected lead is not a member of this workspace"));

        ProjectMember lead = new ProjectMember();
        lead.setProject(project);
        lead.setUser(leadMember.getUser());
        lead = projectMemberRepository.save(lead);

        ProjectMember member = new ProjectMember();
        member.setProject(project);
        member.setUser(user);
        member = projectMemberRepository.save(member);

        project.setLead(lead.getUser());
        project.addMember(lead);
        project.addMember(member);

        return projectRepository.save(project).response();
    }

    @Transactional(readOnly = true)
    public ProjectResponse get(UUID workspaceId, UUID projectId) {
        return projectRepository.findByIdAndWorkspaceId(projectId, workspaceId)
                .orElseThrow(() -> new EntityNotFoundException("Project not found")).response();
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> getAll(UUID workspaceId) {
        return projectRepository.findAllByWorkspaceId(workspaceId).stream().map(Project::response).toList();
    }

    @Transactional
    public ProjectResponse update(UUID workspaceId, UUID projectId, @Valid ProjectUpdate request) {
        Workspace workspace = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new EntityNotFoundException("Workspace not found"));

        Project project = projectRepository.findByIdAndWorkspaceId(projectId, workspace.getId())
                .orElseThrow(() -> new EntityNotFoundException("Project not found"));

        ProjectMember lead = projectMemberRepository.findById(request.leadId())
                .orElseThrow(() -> new EntityNotFoundException("The selected lead is not a member of this project"));

        project.setName(request.name());
        project.setWorkspace(workspace);
        project.setLead(lead.getUser());
        project.setStatus(request.status());
        project.setVisibility(request.visibility());
        project.setStartDate(request.startDate());
        project.setEndDate(request.endDate());
        project.addMember(lead);
        project = projectRepository.save(project);
        return projectRepository.save(project).response();
    }

    @Transactional
    public void delete(UUID workspaceId, UUID projectId) {
        Project project = projectRepository.findByIdAndWorkspaceId(projectId, workspaceId)
                .orElseThrow(() -> new EntityNotFoundException("Project not found"));
        projectRepository.delete(project);
    }
}
