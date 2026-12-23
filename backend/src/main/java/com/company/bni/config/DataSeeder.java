package com.company.bni.config;

import com.company.bni.user.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    @Bean
    public ApplicationRunner seedDefaultSuperAdmin(UserRepository userRepository,
                                                   RoleRepository roleRepository,
                                                   PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.count() > 0) {
                return;
            }
            Role superAdminRole = roleRepository.findByName(RoleName.SUPER_ADMIN)
                    .orElseThrow(() -> new IllegalStateException("SUPER_ADMIN role not seeded by Flyway"));

            User admin = new User();
            admin.setFullName("Platform Super Admin");
            admin.setEmail("admin@bni.local");
            admin.setMobile("+919000000001");
            admin.setPasswordHash(passwordEncoder.encode("Admin@12345"));
            admin.setStatus(UserStatus.ACTIVE);
            admin.getRoles().add(superAdminRole);

            userRepository.save(admin);
            log.info("Seeded default SUPER_ADMIN account: admin@bni.local");
        };
    }
}
