package net.employee.employee_management_system.controller;

import lombok.RequiredArgsConstructor;
import net.employee.employee_management_system.dto.InvitationDto;
import net.employee.employee_management_system.entity.Employee;
import net.employee.employee_management_system.entity.EmployeeInvitation;
import net.employee.employee_management_system.exception.ResourceNotFoundException;
import net.employee.employee_management_system.repository.EmployeeInvitationRepository;
import net.employee.employee_management_system.repository.EmployeeRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import net.employee.employee_management_system.service.EmailService;
import org.springframework.beans.factory.annotation.Value;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@CrossOrigin("*")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/employees")
public class InvitationController {

    private final EmployeeInvitationRepository invitationRepository;
    private final EmployeeRepository employeeRepository;
    private final EmailService emailService;


    @Value("${app.frontend-url}")
    private String frontendUrl;

    @GetMapping("/invitations/{token}")
    public ResponseEntity<InvitationDto> previewInvite(@PathVariable String token) {
        EmployeeInvitation invite = invitationRepository.findByToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("This invitation link is invalid."));
        Employee employee = employeeRepository.findById(invite.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found."));

        return ResponseEntity.ok(new InvitationDto(
                invite.getToken(),
                invite.getExpiresAt(),
                employee.getFirstName() + " " + employee.getLastName(),
                employee.getEmployeeCode()
        ));
    }
    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    @PostMapping("/{id}/invite")
    public ResponseEntity<InvitationDto> createInvite(@PathVariable Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id " + id));

        EmployeeInvitation invite = new EmployeeInvitation();
        invite.setEmployeeId(id);
        invite.setToken(UUID.randomUUID().toString());
        invite.setCreatedAt(Instant.now());
        invite.setExpiresAt(Instant.now().plus(7, ChronoUnit.DAYS));
        invite.setUsed(false);
        invitationRepository.save(invite);

        String activationLink = frontendUrl + "/register?token=" + invite.getToken();
        String employeeName = employee.getFirstName() + " " + employee.getLastName();
        boolean emailSent = emailService.sendInviteEmail(employee.getEmail(), employeeName, activationLink);

        InvitationDto dto = new InvitationDto(
                invite.getToken(),
                invite.getExpiresAt(),
                employeeName,
                employee.getEmployeeCode()
        );
        dto.setEmailSent(emailSent);
        return ResponseEntity.ok(dto);
    }
}