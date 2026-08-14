package net.employee.employee_management_system.service;

import net.employee.employee_management_system.dto.DepartmentDto;

import java.util.List;

public interface DepartmentService {
    DepartmentDto createDepartment(DepartmentDto departmentDto);
    List<DepartmentDto> getAllDepartments();
    List<DepartmentDto> getDepartmentsForCompany(Long companyId);
    DepartmentDto updateDepartment(Long id, DepartmentDto updatedDepartment);
    void deleteDepartment(Long id);
}
