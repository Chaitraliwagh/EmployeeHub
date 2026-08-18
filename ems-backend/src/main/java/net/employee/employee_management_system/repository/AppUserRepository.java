package net.employee.employee_management_system.repository;

import net.employee.employee_management_system.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AppUserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByUsername(String username);
    boolean existsByUsername(String username);
    boolean existsByRole(net.employee.employee_management_system.entity.Role role);
    Optional<AppUser> findByEmployeeId(Long employeeId);
}
