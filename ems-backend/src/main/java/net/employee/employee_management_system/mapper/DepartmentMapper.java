package net.employee.employee_management_system.mapper;

import net.employee.employee_management_system.dto.DepartmentDto;
import net.employee.employee_management_system.entity.Department;

public class DepartmentMapper {

    public static DepartmentDto mapToDepartmentDto(Department department) {
        DepartmentDto dto = new DepartmentDto();
        dto.setId(department.getId());
        dto.setName(department.getName());
        dto.setDescription(department.getDescription());
        dto.setManagerName(department.getManagerName());
        dto.setCompanyId(department.getCompanyId());
        return dto;
    }

    public static Department mapToDepartment(DepartmentDto dto) {
        Department department = new Department();
        department.setId(dto.getId());
        department.setName(dto.getName());
        department.setDescription(dto.getDescription());
        department.setManagerName(dto.getManagerName());
        department.setCompanyId(dto.getCompanyId());
        return department;
    }
}
