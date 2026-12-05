package com.jgroup.jtasks.projects.projects.projects;

import com.jgroup.jtasks.commons.BaseEntity;
import com.jgroup.jtasks.projects.enums.ProjectStatus;
import com.jgroup.jtasks.projects.enums.ProjectVisibility;
import com.jgroup.jtasks.projects.projects.members.ProjectMember;
import com.jgroup.jtasks.users.User;
import com.jgroup.jtasks.workspaces.domains.Workspace;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Entity
@Getter
@Setter
@Table(name="projects")
public class Project extends BaseEntity {
    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "workspace_id")
    private Workspace workspace;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_id")
    private User lead;

    @Enumerated(EnumType.STRING)
    private ProjectStatus status;

    @Column(nullable = false)
    private LocalDate startDate;

    private LocalDate endDate;

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<ProjectMember> members = new HashSet<>();

    @Enumerated(EnumType.STRING)
    private ProjectVisibility visibility;

    public ProjectResponse response() {
        return new ProjectResponse(
            getId(),
                name,
                description,
                workspace.response(),
                lead.response(),
                status,
                visibility,
                startDate,
                endDate,
                getCreatedAt(),
                getUpdatedAt()
        );
    }

    public void addMember(ProjectMember member) {
        this.members.add(member);
    }
}
