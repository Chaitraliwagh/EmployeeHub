package net.employee.employee_management_system.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import net.employee.employee_management_system.entity.Role;

@Getter
@Setter
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String username;
    private Role role;
    private Long employeeId;
}