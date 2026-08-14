// ems-backend/src/main/java/net/employee/employee_management_system/service/LeaveRequestService.java
package net.employee.employee_management_system.service;

import net.employee.employee_management_system.dto.LeaveRequestDto;
import net.employee.employee_management_system.entity.LeaveStatus;

import java.util.List;

public interface LeaveRequestService {
    LeaveRequestDto createLeaveRequest(LeaveRequestDto dto);
    List<LeaveRequestDto> getAllLeaveRequests();
    List<LeaveRequestDto> getLeaveRequestsForEmployee(Long employeeId);
    LeaveRequestDto updateStatus(Long id, LeaveStatus status);
}