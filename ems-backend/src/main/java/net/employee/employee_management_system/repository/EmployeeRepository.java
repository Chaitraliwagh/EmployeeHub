package net.employee.employee_management_system.repository;

import net.employee.employee_management_system.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    List<Employee> findByCompanyId(Long companyId);
    long countByCompanyId(Long companyId);
    long countByCompanyIdIsNull();
}