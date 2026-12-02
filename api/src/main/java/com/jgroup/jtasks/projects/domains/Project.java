package com.jgroup.jtasks.projects.domains;

import com.jgroup.jtasks.commons.BaseEntity;
import com.jgroup.jtasks.projects.dto.ProjectResponse;
import com.jgroup.jtasks.projects.enums.ProjectStatus;
import com.jgroup.jtasks.projects.enums.ProjectVisibility;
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

    @ManyToMany(fetch = FetchType.LAZY, cascade = { CascadeType.PERSIST, CascadeType.MERGE })
    @JoinTable(
            name = "project_members",
            joinColumns = @JoinColumn(name = "project_id"),
            inverseJoinColumns = @JoinColumn(name = "member_id")
    )
    private Set<User> members = new HashSet<>();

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
                endDate
        );
    }

    public void addMember(User user) {
        this.members.add(user);
        user.getProjects().add(this);
    }

    public void removeMember(User user) {
        this.members.remove(user);
        user.getProjects().remove(this);
    }
}
