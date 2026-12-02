package com.jgroup.jtasks.seeders;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class DatabaseSeeder {

    private final PrivilegeSeeder privilegeSeeder;

    @Bean
    CommandLineRunner seedDatabase() {
        return _ -> {
            log.info("Starting database seeding");

            privilegeSeeder.seedPrivileges();
            privilegeSeeder.synchronizeOwnerPrivileges();

            log.info("Database seeding completed");
        };
    }
}