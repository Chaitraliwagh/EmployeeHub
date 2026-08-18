package net.employee.employee_management_system.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class HrRegisterRequest {
    private String username;
    private String password;
    private String contactName;
    private String contactPhone;
    private String contactDesignation;
    private String companyName;
    private String businessEmail;
    private String website;
}