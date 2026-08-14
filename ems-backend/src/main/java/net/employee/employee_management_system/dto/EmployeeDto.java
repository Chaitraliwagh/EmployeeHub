package net.employee.employee_management_system.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import net.employee.employee_management_system.entity.EmployeeStatus;
import net.employee.employee_management_system.entity.Gender;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeDto {

	private Long id;
    private String firstName;
    private String lastName;
    private String email;

    // ---- New fields added for the enhanced HR UI ----
    private String department;
    private String designation;
    private String phoneNumber;
    private Double salary;
    private LocalDate joiningDate;
    private EmployeeStatus status;
    private Gender gender;
    private String address;
    private LocalDate dateOfBirth;
    private String managerName;
    private String profileImageUrl;
    private Long companyId;
    private String employeeCode;
}
