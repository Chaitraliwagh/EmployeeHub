// ems-backend/src/main/java/net/employee/employee_management_system/repository/LeaveRequestRepository.java
package net.employee.employee_management_system.repository;

import net.employee.employee_management_system.entity.LeaveRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {
    List<LeaveRequest> findByEmployeeNameOrderByIdDesc(String employeeName);
}