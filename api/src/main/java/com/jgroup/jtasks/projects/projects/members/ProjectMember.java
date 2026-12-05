package com.jgroup.jtasks.projects.projects.members;

import com.jgroup.jtasks.commons.BaseEntity;
import com.jgroup.jtasks.projects.projects.projects.Project;
import com.jgroup.jtasks.users.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name="project_members")
public class ProjectMember extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id")
    private Project project;

    public ProjectMemberResponse response() {
        return new ProjectMemberResponse(getId(), user.response(), getCreatedAt(), getUpdatedAt());
    }
}
