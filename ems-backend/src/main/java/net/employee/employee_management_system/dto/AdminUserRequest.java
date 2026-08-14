package net.employee.employee_management_system.dto;

import lombok.Getter;
import lombok.Setter;
import net.employee.employee_management_system.entity.Role;

@Getter
@Setter
public class AdminUserRequest {
    private String username;
    private String password;
    private Role role;
    private Long employeeId;
    private Long companyId;
}
