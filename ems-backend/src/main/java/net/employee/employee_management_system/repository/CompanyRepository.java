package net.employee.employee_management_system.repository;

import net.employee.employee_management_system.entity.Company;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository extends JpaRepository<Company, Long> {
    boolean existsByCode(String code);
    boolean existsByBusinessEmail(String businessEmail);
}
