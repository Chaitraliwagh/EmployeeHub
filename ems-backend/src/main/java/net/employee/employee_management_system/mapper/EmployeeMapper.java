package net.employee.employee_management_system.mapper;

import net.employee.employee_management_system.dto.EmployeeDto;
import net.employee.employee_management_system.entity.Employee;

public class EmployeeMapper {

    public static EmployeeDto mapToEmployeeDto(Employee employee) {
        EmployeeDto dto = new EmployeeDto();
        dto.setId(employee.getId());
        dto.setFirstName(employee.getFirstName());
        dto.setLastName(employee.getLastName());
        dto.setEmail(employee.getEmail());
        dto.setDepartment(employee.getDepartment());
        dto.setDesignation(employee.getDesignation());
        dto.setPhoneNumber(employee.getPhoneNumber());
        dto.setSalary(employee.getSalary());
        dto.setJoiningDate(employee.getJoiningDate());
        dto.setStatus(employee.getStatus());
        dto.setGender(employee.getGender());
        dto.setAddress(employee.getAddress());
        dto.setDateOfBirth(employee.getDateOfBirth());
        dto.setManagerName(employee.getManagerName());
        dto.setProfileImageUrl(employee.getProfileImageUrl());
        dto.setCompanyId(employee.getCompanyId());
        dto.setEmployeeCode(employee.getEmployeeCode());
        return dto;
    }

    public static Employee mapToEmployee(EmployeeDto employeeDto) {
        Employee employee = new Employee();
        employee.setId(employeeDto.getId());
        employee.setFirstName(employeeDto.getFirstName());
        employee.setLastName(employeeDto.getLastName());
        employee.setEmail(employeeDto.getEmail());
        employee.setDepartment(employeeDto.getDepartment());
        employee.setDesignation(employeeDto.getDesignation());
        employee.setPhoneNumber(employeeDto.getPhoneNumber());
        employee.setSalary(employeeDto.getSalary());
        employee.setJoiningDate(employeeDto.getJoiningDate());
        // Default to ACTIVE if the client didn't send a status.
        employee.setStatus(employeeDto.getStatus() != null ? employeeDto.getStatus() : net.employee.employee_management_system.entity.EmployeeStatus.ACTIVE);
        employee.setGender(employeeDto.getGender());
        employee.setAddress(employeeDto.getAddress());
        employee.setDateOfBirth(employeeDto.getDateOfBirth());
        employee.setManagerName(employeeDto.getManagerName());
        employee.setProfileImageUrl(employeeDto.getProfileImageUrl());
        employee.setCompanyId(employeeDto.getCompanyId());
        return employee;
    }
}
