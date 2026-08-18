package net.employee.employee_management_system.config;

import lombok.RequiredArgsConstructor;
import net.employee.employee_management_system.entity.AppUser;
import net.employee.employee_management_system.entity.Role;
import net.employee.employee_management_system.repository.AppUserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminBootstrapRunner implements ApplicationRunner {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${bootstrap.admin.username}")
    private String bootstrapUsername;

    @Value("${bootstrap.admin.password}")
    private String bootstrapPassword;

    @Override
    public void run(ApplicationArguments args) {
        boolean adminExists = appUserRepository.findAll().stream().anyMatch(u -> u.getRole() == Role.ADMIN);
        if (adminExists) {
            return; // already have at least one admin — never overwrite or create another automatically
        }

        AppUser admin = new AppUser();
        admin.setUsername(bootstrapUsername);
        admin.setPassword(passwordEncoder.encode(bootstrapPassword));
        admin.setRole(Role.ADMIN);
        admin.setCompanyId(null);
        appUserRepository.save(admin);

        System.out.println("=================================================================");
        System.out.println(" No admin account existed — created one from application.properties:");
        System.out.println("   username: " + bootstrapUsername);
        System.out.println("   Change this password immediately after your first login.");
        System.out.println("=================================================================");
    }
}