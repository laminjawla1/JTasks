package com.jgroup.jtasks.users;

import com.jgroup.jtasks.authorization.privileges.Privilege;
import com.jgroup.jtasks.authorization.roles.Role;
import com.jgroup.jtasks.commons.BaseEntity;
import com.jgroup.jtasks.projects.projects.Project;
import com.jgroup.jtasks.projects.domains.Task;
import com.jgroup.jtasks.workspaces.domains.WorkspaceMember;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.*;

@Entity
@Getter
@Setter
@Table(name = "users")
public class User extends BaseEntity implements UserDetails {

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private Boolean emailVerified = false;

    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    private Status status;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<WorkspaceMember> memberships = new HashSet<>();


    @ManyToMany(mappedBy = "assignees", fetch = FetchType.LAZY)
    private Set<Task> tasks = new HashSet<>();

    @ManyToMany(mappedBy = "members", fetch = FetchType.LAZY)
    private Set<Project> projects = new HashSet<>();

    public UserResponse response() {
        return new UserResponse(getId(), firstName, lastName, email, emailVerified, status, getCreatedAt(), getUpdatedAt());
    }

    @Override
    @SuppressWarnings("NullableProblems")
    public Collection<? extends GrantedAuthority> getAuthorities() {
        Set<Role> roles = new HashSet<>();
        for (var membership : memberships) {
            roles.addAll(membership.getRoles());
        }

        Set<Privilege> privileges = new HashSet<>();
        for (var role : roles) {
            privileges.addAll(role.getPrivileges());
        }

        Set<GrantedAuthority> authorities = new HashSet<>();
        for (var role : roles) authorities.add(new SimpleGrantedAuthority(role.getName()));
        for (var privilege : privileges) authorities.add(new SimpleGrantedAuthority(privilege.getName().name()));

        return authorities;
    }

    @Override
    @SuppressWarnings("NullableProblems")
    public String getUsername() {
        return email;
    }
}
