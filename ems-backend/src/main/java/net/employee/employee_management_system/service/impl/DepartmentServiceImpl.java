package net.employee.employee_management_system.service.impl;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.DepartmentDto;
import net.employee.employee_management_system.entity.Department;
import net.employee.employee_management_system.exception.ResourceNotFoundException;
import net.employee.employee_management_system.mapper.DepartmentMapper;
import net.employee.employee_management_system.repository.DepartmentRepository;
import net.employee.employee_management_system.service.DepartmentService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@AllArgsConstructor
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;

    @Override
    public DepartmentDto createDepartment(DepartmentDto departmentDto) {
        Department department = DepartmentMapper.mapToDepartment(departmentDto);
        Department saved = departmentRepository.save(department);
        return DepartmentMapper.mapToDepartmentDto(saved);
    }

    @Override
    public List<DepartmentDto> getAllDepartments() {
        return departmentRepository.findAll()
                .stream()
                .map(DepartmentMapper::mapToDepartmentDto)
                .toList();
    }

    @Override
    public List<DepartmentDto> getDepartmentsForCompany(Long companyId) {
        return departmentRepository.findByCompanyId(companyId).stream().map(DepartmentMapper::mapToDepartmentDto).toList();
    }

    @Override
    public DepartmentDto updateDepartment(Long id, DepartmentDto updatedDepartment) {
        Department department = departmentRepository.findById(id).orElseThrow(
                () -> new ResourceNotFoundException("Department is not exists with given id " + id)
        );

        department.setName(updatedDepartment.getName());
        department.setDescription(updatedDepartment.getDescription());
        department.setManagerName(updatedDepartment.getManagerName());

        Department saved = departmentRepository.save(department);
        return DepartmentMapper.mapToDepartmentDto(saved);
    }

    @Override
    public void deleteDepartment(Long id) {
        Department department = departmentRepository.findById(id).orElseThrow(
                () -> new ResourceNotFoundException("Department is not exists with given id " + id)
        );
        departmentRepository.deleteById(id);
    }
}
