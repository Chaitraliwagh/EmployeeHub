package net.employee.employee_management_system.controller;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.AdminUserRequest;
import net.employee.employee_management_system.dto.UserDto;
import net.employee.employee_management_system.entity.AppUser;
import net.employee.employee_management_system.entity.Role;
import net.employee.employee_management_system.entity.CompanyStatus;
import net.employee.employee_management_system.repository.AppUserRepository;
import net.employee.employee_management_system.repository.CompanyRepository;
import net.employee.employee_management_system.repository.EmployeeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin("*")
@RestController
@AllArgsConstructor
@RequestMapping("/api/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserManagementController {
    private final AppUserRepository appUserRepository;
    private final EmployeeRepository employeeRepository;
    private final CompanyRepository companyRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(appUserRepository.findAll().stream().map(this::toDto).toList());
    }

    @PostMapping
    public ResponseEntity<UserDto> createUser(@RequestBody AdminUserRequest request) {
        validate(request, null, true);
        AppUser user = new AppUser();
        user.setUsername(request.getUsername().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        applyDetails(user, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(appUserRepository.save(user)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserDto> updateUser(@PathVariable Long id, @RequestBody AdminUserRequest request, Authentication authentication) {
        AppUser user = appUserRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found."));
        if (user.getUsername().equals(authentication.getName()) && request.getRole() != user.getRole()) {
            throw new AccessDeniedException("You cannot change your own role.");
        }
        validate(request, user, false);
        user.setUsername(request.getUsername().trim());
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            if (request.getPassword().length() < 6) throw new IllegalArgumentException("Password must contain at least 6 characters.");
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        applyDetails(user, request);
        return ResponseEntity.ok(toDto(appUserRepository.save(user)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id, Authentication authentication) {
        AppUser user = appUserRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found."));
        if (user.getUsername().equals(authentication.getName())) throw new AccessDeniedException("You cannot delete your own account.");
        appUserRepository.delete(user);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleInvalidRequest(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(exception.getMessage());
    }

    private void validate(AdminUserRequest request, AppUser existing, boolean creating) {
        if (request.getUsername() == null || request.getUsername().isBlank() || request.getRole() == null) {
            throw new IllegalArgumentException("Username and role are required.");
        }
        if (creating && (request.getPassword() == null || request.getPassword().length() < 6)) {
            throw new IllegalArgumentException("A password of at least 6 characters is required.");
        }
        appUserRepository.findByUsername(request.getUsername().trim()).ifPresent(found -> {
            if (existing == null || !found.getId().equals(existing.getId())) throw new IllegalArgumentException("Username already taken.");
        });
        if (request.getRole() == Role.EMPLOYEE) {
            if (request.getEmployeeId() == null || !employeeRepository.existsById(request.getEmployeeId())) {
                throw new IllegalArgumentException("A valid employee record is required for an employee login.");
            }
            appUserRepository.findByEmployeeId(request.getEmployeeId()).ifPresent(found -> {
                if (existing == null || !found.getId().equals(existing.getId())) throw new IllegalArgumentException("That employee already has a login account.");
            });
        }
        if (request.getRole() == Role.HR) {
            if (request.getCompanyId() == null || !companyRepository.existsById(request.getCompanyId())) {
                throw new IllegalArgumentException("A company is required for an HR account.");
            }
            if (companyRepository.findById(request.getCompanyId()).orElseThrow().getStatus() != CompanyStatus.VERIFIED) {
                throw new IllegalArgumentException("Only verified companies can receive HR access.");
            }
        }
    }

    private void applyDetails(AppUser user, AdminUserRequest request) {
        user.setRole(request.getRole());
        user.setEmployeeId(request.getRole() == Role.EMPLOYEE ? request.getEmployeeId() : null);
        if (request.getRole() == Role.HR) {
            user.setCompanyId(request.getCompanyId());
        } else if (request.getRole() == Role.EMPLOYEE) {
            user.setCompanyId(employeeRepository.findById(request.getEmployeeId()).map(employee -> employee.getCompanyId()).orElse(null));
        } else {
            user.setCompanyId(null);
        }
    }

    private UserDto toDto(AppUser user) {
        String employeeName = user.getEmployeeId() == null ? null : employeeRepository.findById(user.getEmployeeId())
                .map(employee -> employee.getFirstName() + " " + employee.getLastName()).orElse(null);
        String companyName = user.getCompanyId() == null ? null : companyRepository.findById(user.getCompanyId()).map(company -> company.getName()).orElse(null);
        return new UserDto(user.getId(), user.getUsername(), user.getRole(), user.getEmployeeId(), employeeName, user.getCompanyId(), companyName);
    }
}
