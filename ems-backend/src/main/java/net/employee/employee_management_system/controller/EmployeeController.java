// ems-backend/src/main/java/net/employee/employee_management_system/controller/EmployeeController.java
package net.employee.employee_management_system.controller;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.EmployeeDto;
import net.employee.employee_management_system.entity.AppUser;
import net.employee.employee_management_system.repository.AppUserRepository;
import net.employee.employee_management_system.service.EmployeeService;
import net.employee.employee_management_system.service.FileStorageService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@CrossOrigin("*")
@RestController
@AllArgsConstructor
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;
    private final FileStorageService fileStorageService;
    private final AppUserRepository appUserRepository;

    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    @PostMapping
    public ResponseEntity<EmployeeDto> createEmployee(@RequestBody EmployeeDto employeeDto, Authentication authentication) {
        AppUser user = currentUser(authentication);
        EmployeeDto created = user.getCompanyId() == null ? employeeService.createEmployee(employeeDto) : employeeService.createEmployeeForCompany(employeeDto, user.getCompanyId());
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    @GetMapping
    public ResponseEntity<List<EmployeeDto>> getAllEmployees(Authentication authentication) {
        AppUser user = currentUser(authentication);
        return ResponseEntity.ok(user.getCompanyId() == null ? employeeService.getAllEmployees() : employeeService.getEmployeesForCompany(user.getCompanyId()));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<EmployeeDto> getMyEmployee(Authentication authentication) {
        AppUser user = appUserRepository.findByUsername(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(employeeService.getEmployeeById(user.getEmployeeId()));
    }

    @GetMapping("{id}")
    public ResponseEntity<EmployeeDto> getEmployeeById(
            @PathVariable Long id,
            Authentication authentication
    ) {
        boolean isHrOrAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN")
                                || authority.getAuthority().equals("ROLE_HR"));

        if (!isHrOrAdmin) {
            AppUser user = appUserRepository.findByUsername(authentication.getName()).orElseThrow();
            if (!id.equals(user.getEmployeeId())) {
                throw new AccessDeniedException("You can only view your own profile.");
            }
        }
        EmployeeDto employee = employeeService.getEmployeeById(id);
        AppUser user = currentUser(authentication);
        if (user.getCompanyId() != null && !user.getCompanyId().equals(employee.getCompanyId())) throw new AccessDeniedException("This employee belongs to another company.");
        return ResponseEntity.ok(employee);
    }

    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    @PutMapping("{id}")
    public ResponseEntity<EmployeeDto> updateEmployee(
            @PathVariable Long id,
            @RequestBody EmployeeDto updatedEmployee, Authentication authentication
    ) {
        ensureCompanyAccess(id, authentication);
        return ResponseEntity.ok(employeeService.updateEmployee(id, updatedEmployee));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("{id}")
    public ResponseEntity<String> deleteEmployee(@PathVariable Long id) {
        employeeService.deleteEmployee(id);
        return ResponseEntity.ok("Employee deleted successfully.");
    }

    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    @PostMapping("/{id}/avatar")
    public ResponseEntity<EmployeeDto> uploadAvatar(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file, Authentication authentication
    ) {
        ensureCompanyAccess(id, authentication);
        String url = fileStorageService.store(file);
        EmployeeDto employee = employeeService.getEmployeeById(id);
        employee.setProfileImageUrl(url);
        return ResponseEntity.ok(employeeService.updateEmployee(id, employee));
    }

    private AppUser currentUser(Authentication authentication) { return appUserRepository.findByUsername(authentication.getName()).orElseThrow(); }
    private void ensureCompanyAccess(Long employeeId, Authentication authentication) {
        AppUser user = currentUser(authentication);
        EmployeeDto employee = employeeService.getEmployeeById(employeeId);
        if (user.getCompanyId() != null && !user.getCompanyId().equals(employee.getCompanyId())) throw new AccessDeniedException("This employee belongs to another company.");
    }
}
