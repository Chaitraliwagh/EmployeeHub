package net.employee.employee_management_system.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
public class InvitationDto {
    private String token;
    private Instant expiresAt;
    private String employeeName;
    private String employeeCode;
    private boolean emailSent;

    public InvitationDto(String token, Instant expiresAt, String employeeName, String employeeCode) {
        this.token = token;
        this.expiresAt = expiresAt;
        this.employeeName = employeeName;
        this.employeeCode = employeeCode;
    }
}