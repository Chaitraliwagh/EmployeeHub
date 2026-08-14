package net.employee.employee_management_system.controller;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.AuthResponse;
import net.employee.employee_management_system.dto.LoginRequest;
import net.employee.employee_management_system.dto.RegisterRequest;
import net.employee.employee_management_system.entity.AppUser;
import net.employee.employee_management_system.entity.Role;
import net.employee.employee_management_system.repository.AppUserRepository;
import net.employee.employee_management_system.repository.EmployeeRepository;
import net.employee.employee_management_system.security.AppUserDetailsService;
import net.employee.employee_management_system.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@CrossOrigin("*")
@RestController
@AllArgsConstructor
@RequestMapping("/api/auth")
public class AuthController {

    private final AppUserRepository appUserRepository;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final AppUserDetailsService userDetailsService;
    private final JwtService jwtService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        // Public sign-up is deliberately limited to employee accounts. HR and
        // administrator access must be provisioned by an administrator.
        if (request.getRole() != null && request.getRole() != Role.EMPLOYEE) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Public registration is available for employee accounts only.");
        }
        if (request.getUsername() == null || request.getUsername().isBlank()
                || request.getPassword() == null || request.getPassword().length() < 6
                || request.getEmployeeId() == null) {
            return ResponseEntity.badRequest()
                    .body("Username, a password of at least 6 characters, and employee ID are required.");
        }
        if (!employeeRepository.existsById(request.getEmployeeId())) {
            return ResponseEntity.badRequest().body("The employee ID could not be found.");
        }
        if (appUserRepository.existsByUsername(request.getUsername())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already taken.");
        }
        if (appUserRepository.findByEmployeeId(request.getEmployeeId()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("This employee already has a login account.");
        }

        AppUser user = new AppUser();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.EMPLOYEE);
        user.setEmployeeId(request.getEmployeeId());
        user.setCompanyId(employeeRepository.findById(request.getEmployeeId()).map(employee -> employee.getCompanyId()).orElse(null));
        appUserRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED).body("User registered.");
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());
        String token = jwtService.generateToken(userDetails);

        AppUser user = appUserRepository.findByUsername(request.getUsername()).orElseThrow();

        return ResponseEntity.ok(new AuthResponse(token, user.getUsername(), user.getRole(), user.getEmployeeId()));
    }
}
