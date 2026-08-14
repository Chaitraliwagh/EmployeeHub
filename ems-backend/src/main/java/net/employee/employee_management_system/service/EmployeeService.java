package net.employee.employee_management_system.service;

import net.employee.employee_management_system.dto.EmployeeDto;

import java.util.List;

public interface EmployeeService {
    EmployeeDto createEmployee(EmployeeDto employeeDto);
    EmployeeDto createEmployeeForCompany(EmployeeDto employeeDto, Long companyId);
    EmployeeDto getEmployeeById(Long employeeId);
    List<EmployeeDto> getAllEmployees();
    List<EmployeeDto> getEmployeesForCompany(Long companyId);
    EmployeeDto updateEmployee(Long employeeId, EmployeeDto updatedEmployee);
    void deleteEmployee(Long employeeId);
}
