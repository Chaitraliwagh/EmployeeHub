// ems-backend/src/main/java/net/employee/employee_management_system/controller/LeaveRequestController.java
package net.employee.employee_management_system.controller;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.LeaveRequestDto;
import net.employee.employee_management_system.entity.AppUser;
import net.employee.employee_management_system.entity.LeaveStatus;
import net.employee.employee_management_system.repository.AppUserRepository;
import net.employee.employee_management_system.repository.EmployeeRepository;
import net.employee.employee_management_system.service.LeaveRequestService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin("*")
@RestController
@AllArgsConstructor
@RequestMapping("/api/leave-requests")
public class LeaveRequestController {

    private final LeaveRequestService leaveRequestService;
    private final AppUserRepository appUserRepository;
    private final EmployeeRepository employeeRepository;

    @PostMapping
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<LeaveRequestDto> createLeaveRequest(
            @RequestBody LeaveRequestDto dto,
            Authentication authentication
    ) {
        AppUser user = appUserRepository.findByUsername(authentication.getName()).orElseThrow();

        String employeeName = employeeRepository.findById(user.getEmployeeId())
                .map(employee -> employee.getFirstName() + " " + employee.getLastName())
                .orElseThrow();

        dto.setEmployeeName(employeeName);
        dto.setStatus(LeaveStatus.PENDING);

        return new ResponseEntity<>(leaveRequestService.createLeaveRequest(dto), HttpStatus.CREATED);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    public ResponseEntity<List<LeaveRequestDto>> getAllLeaveRequests() {
        return ResponseEntity.ok(leaveRequestService.getAllLeaveRequests());
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<List<LeaveRequestDto>> getMyLeaveRequests(Authentication authentication) {
        AppUser user = appUserRepository.findByUsername(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(leaveRequestService.getLeaveRequestsForEmployee(user.getEmployeeId()));
    }

    @PatchMapping("{id}")
    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    public ResponseEntity<LeaveRequestDto> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        LeaveStatus status = LeaveStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(leaveRequestService.updateStatus(id, status));
    }
}