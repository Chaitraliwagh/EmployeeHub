package net.employee.employee_management_system.service.impl;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.LeaveRequestDto;
import net.employee.employee_management_system.entity.LeaveRequest;
import net.employee.employee_management_system.entity.LeaveStatus;
import net.employee.employee_management_system.exception.ResourceNotFoundException;
import net.employee.employee_management_system.mapper.LeaveRequestMapper;
import net.employee.employee_management_system.repository.LeaveRequestRepository;
import net.employee.employee_management_system.service.LeaveRequestService;
import org.springframework.stereotype.Service;
import net.employee.employee_management_system.service.NotificationService;

import java.util.List;
import net.employee.employee_management_system.repository.EmployeeRepository;
import net.employee.employee_management_system.repository.EmployeeRepository;
@Service
@AllArgsConstructor
public class LeaveRequestServiceImpl implements LeaveRequestService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final NotificationService notificationService;
    private final EmployeeRepository employeeRepository;

    @Override
    public LeaveRequestDto createLeaveRequest(LeaveRequestDto dto) {
        LeaveRequest leave = LeaveRequestMapper.mapToEntity(dto);
        LeaveRequest saved = leaveRequestRepository.save(leave);

        notificationService.createNotification(
                "leave",
                "Leave request received",
                saved.getEmployeeName() + " requested " + saved.getLeaveType() + " leave."
        );

        return LeaveRequestMapper.mapToDto(saved);
    }
    @Override
    public List<LeaveRequestDto> getLeaveRequestsForEmployee(Long employeeId) {
        String employeeName = employeeRepository.findById(employeeId)
                .map(employee -> employee.getFirstName() + " " + employee.getLastName())
                .orElseThrow(() -> new ResourceNotFoundException("Employee record not found."));

        return leaveRequestRepository.findByEmployeeNameOrderByIdDesc(employeeName)
                .stream()
                .map(LeaveRequestMapper::mapToDto)
                .toList();
    }
    @Override
    public List<LeaveRequestDto> getAllLeaveRequests() {
        return leaveRequestRepository.findAll()
                .stream()
                .map(LeaveRequestMapper::mapToDto)
                .toList();
    }


    @Override
    public LeaveRequestDto updateStatus(Long id, LeaveStatus status) {
        LeaveRequest leave = leaveRequestRepository.findById(id).orElseThrow(
                () -> new ResourceNotFoundException("Leave request is not exists with given id " + id)
        );
        leave.setStatus(status);
        LeaveRequest saved = leaveRequestRepository.save(leave);
        return LeaveRequestMapper.mapToDto(saved);
    }
}
