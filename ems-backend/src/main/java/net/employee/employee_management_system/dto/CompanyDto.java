package net.employee.employee_management_system.dto;

import lombok.Getter;
import lombok.Setter;
import net.employee.employee_management_system.entity.CompanyStatus;

@Getter
@Setter
public class CompanyDto {
    private Long id;
    private String name;
    private String code;
    private String businessEmail;
    private String website;
    private String contactName;
    private String contactPhone;
    private String contactDesignation;
    private CompanyStatus status;
}
