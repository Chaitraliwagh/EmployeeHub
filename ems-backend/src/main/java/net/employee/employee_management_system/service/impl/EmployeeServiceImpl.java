package net.employee.employee_management_system.service.impl;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import net.employee.employee_management_system.dto.EmployeeDto;
import net.employee.employee_management_system.entity.Company;
import net.employee.employee_management_system.entity.Employee;
import net.employee.employee_management_system.mapper.EmployeeMapper;
import net.employee.employee_management_system.repository.CompanyRepository;
import net.employee.employee_management_system.repository.EmployeeRepository;
import net.employee.employee_management_system.service.EmployeeService;
import net.employee.employee_management_system.service.NotificationService;
import org.springframework.stereotype.Service;
import net.employee.employee_management_system.exception.ResourceNotFoundException;
import java.util.List;

@Getter
@Setter
@Service
@AllArgsConstructor
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final NotificationService notificationService;
    private final CompanyRepository companyRepository;

    @Override
    public EmployeeDto createEmployee(EmployeeDto employeeDto) {

        Employee employee = EmployeeMapper.mapToEmployee(employeeDto);
        employee.setEmployeeCode(generateEmployeeCode(employee.getCompanyId()));
        Employee savedEmployee = employeeRepository.save(employee);

        notificationService.createNotification(
                "employee_added",
                "New employee added",
                savedEmployee.getFirstName() + " " + savedEmployee.getLastName() + " was added to the team."
        );

        return EmployeeMapper.mapToEmployeeDto(savedEmployee);
    }

    @Override
    public EmployeeDto createEmployeeForCompany(EmployeeDto employeeDto, Long companyId) {
        employeeDto.setCompanyId(companyId);
        return createEmployee(employeeDto);
    }

    // Generates e.g. "ACME-EMP-001" for a company employee, or "EMP-001"
    // for a company-less (platform-managed) employee. Sequence is scoped
    // per company so each company's numbering starts fresh at 001.
    private String generateEmployeeCode(Long companyId) {
        if (companyId == null) {
            long nextSeq = employeeRepository.countByCompanyIdIsNull() + 1;
            return "EMP-" + String.format("%03d", nextSeq);
        }
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found with id " + companyId));
        long nextSeq = employeeRepository.countByCompanyId(companyId) + 1;
        return company.getCode() + "-EMP-" + String.format("%03d", nextSeq);
    }

    @Override
    public EmployeeDto getEmployeeById(Long employeeId) {

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Employee not found with id " + employeeId));

        return EmployeeMapper.mapToEmployeeDto(employee);
    }

    @Override
    public List<EmployeeDto> getAllEmployees() {

        List<Employee> employees = employeeRepository.findAll();

        return employees.stream()
                .map(EmployeeMapper::mapToEmployeeDto)
                .toList();
    }

    @Override
    public List<EmployeeDto> getEmployeesForCompany(Long companyId) {
        return employeeRepository.findByCompanyId(companyId).stream().map(EmployeeMapper::mapToEmployeeDto).toList();
    }

    @Override
    public EmployeeDto updateEmployee(Long employeeId, EmployeeDto updatedEmployee) {
        Employee employee = employeeRepository.findById(employeeId).orElseThrow(
                () -> new ResourceNotFoundException("Employee is not exists with given id" + employeeId)
        );

        employee.setFirstName(updatedEmployee.getFirstName());
        employee.setLastName(updatedEmployee.getLastName());
        employee.setEmail(updatedEmployee.getEmail());
        employee.setDepartment(updatedEmployee.getDepartment());
        employee.setDesignation(updatedEmployee.getDesignation());
        employee.setPhoneNumber(updatedEmployee.getPhoneNumber());
        employee.setSalary(updatedEmployee.getSalary());
        employee.setJoiningDate(updatedEmployee.getJoiningDate());
        if (updatedEmployee.getStatus() != null) {
            employee.setStatus(updatedEmployee.getStatus());
        }
        employee.setGender(updatedEmployee.getGender());
        employee.setAddress(updatedEmployee.getAddress());
        employee.setDateOfBirth(updatedEmployee.getDateOfBirth());
        employee.setManagerName(updatedEmployee.getManagerName());
        // employeeCode is intentionally never touched here — it's assigned
        // once at creation and stays fixed for the employee's lifetime.
        Employee updatedEmployeeObj = employeeRepository.save(employee);

        notificationService.createNotification(
                "employee_updated",
                "Employee updated",
                updatedEmployeeObj.getFirstName() + " " + updatedEmployeeObj.getLastName() + "'s profile was updated."
        );

        return EmployeeMapper.mapToEmployeeDto(updatedEmployeeObj);

    }

    @Override
    public void deleteEmployee(Long employeeId) {

        Employee employee = employeeRepository.findById(employeeId).orElseThrow(
                () -> new ResourceNotFoundException("Employee is not exists with given id" + employeeId)
        );

        String fullName = employee.getFirstName() + " " + employee.getLastName();
        employeeRepository.deleteById(employeeId);

        notificationService.createNotification(
                "employee_deleted",
                "Employee removed",
                fullName + " was removed from the system."
        );
    }
}