package net.employee.employee_management_system.mapper;

import net.employee.employee_management_system.dto.LeaveRequestDto;
import net.employee.employee_management_system.entity.LeaveRequest;
import net.employee.employee_management_system.entity.LeaveStatus;

public class LeaveRequestMapper {

    public static LeaveRequestDto mapToDto(LeaveRequest leave) {
        LeaveRequestDto dto = new LeaveRequestDto();
        dto.setId(leave.getId());
        dto.setEmployeeName(leave.getEmployeeName());
        dto.setLeaveType(leave.getLeaveType());
        dto.setStartDate(leave.getStartDate());
        dto.setEndDate(leave.getEndDate());
        dto.setReason(leave.getReason());
        dto.setStatus(leave.getStatus());
        return dto;
    }

    public static LeaveRequest mapToEntity(LeaveRequestDto dto) {
        LeaveRequest leave = new LeaveRequest();
        leave.setId(dto.getId());
        leave.setEmployeeName(dto.getEmployeeName());
        leave.setLeaveType(dto.getLeaveType());
        leave.setStartDate(dto.getStartDate());
        leave.setEndDate(dto.getEndDate());
        leave.setReason(dto.getReason());
        leave.setStatus(dto.getStatus() != null ? dto.getStatus() : LeaveStatus.PENDING);
        return leave;
    }
}