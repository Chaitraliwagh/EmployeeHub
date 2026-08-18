package net.employee.employee_management_system.repository;

import net.employee.employee_management_system.entity.EmployeeInvitation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmployeeInvitationRepository extends JpaRepository<EmployeeInvitation, Long> {
    Optional<EmployeeInvitation> findByToken(String token);
}