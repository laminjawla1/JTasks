package com.jgroup.jtasks.seeders;

import com.jgroup.jtasks.authorization.privileges.Privilege;
import com.jgroup.jtasks.authorization.privileges.PrivilegeRepository;
import com.jgroup.jtasks.authorization.privileges.Privileges;
import com.jgroup.jtasks.authorization.roles.Role;
import com.jgroup.jtasks.authorization.roles.RoleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PrivilegeSeeder {

    private final RoleRepository roleRepository;
    private final PrivilegeRepository privilegeRepository;

    @Transactional
    public void seedPrivileges() {
        log.info("Seeding privileges");

        for (Privileges privilege : Privileges.values()) {
            if (!privilegeRepository.existsByName(privilege)) {
                privilegeRepository.save(new Privilege(privilege));
            }
        }
        log.info("Privilege seeding completed");
    }

    @Transactional
    public void synchronizeOwnerPrivileges() {
        log.info("Synchronizing workspace owner privileges");

        List<Privilege> allPrivileges = privilegeRepository.findAll();

        List<Role> ownerRoles = roleRepository.findAllBySystemRoleTrue();

        for (Role role : ownerRoles) {
            role.getPrivileges().addAll(allPrivileges);
        }

        roleRepository.saveAll(ownerRoles);

        log.info("Synchronized privileges for {} system roles", ownerRoles.size());
    }
}