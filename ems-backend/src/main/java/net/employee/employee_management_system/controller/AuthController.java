package net.employee.employee_management_system.controller;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.AuthResponse;
import net.employee.employee_management_system.dto.LoginRequest;
import net.employee.employee_management_system.dto.RegisterRequest;
import net.employee.employee_management_system.entity.AppUser;
import net.employee.employee_management_system.entity.EmployeeInvitation;
import net.employee.employee_management_system.entity.Role;
import net.employee.employee_management_system.repository.AppUserRepository;
import net.employee.employee_management_system.repository.EmployeeInvitationRepository;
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
import net.employee.employee_management_system.dto.HrRegisterRequest;
import net.employee.employee_management_system.entity.Company;
import net.employee.employee_management_system.entity.CompanyStatus;
import net.employee.employee_management_system.repository.CompanyRepository;
import java.util.Locale;
import java.time.Instant;

@CrossOrigin("*")
@RestController
@AllArgsConstructor
@RequestMapping("/api/auth")
public class AuthController {

    private final AppUserRepository appUserRepository;
    private final EmployeeRepository employeeRepository;
    private final EmployeeInvitationRepository invitationRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final AppUserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final CompanyRepository companyRepository;
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (request.getUsername() == null || request.getUsername().isBlank()
                || request.getPassword() == null || request.getPassword().length() < 6
                || request.getInvitationToken() == null || request.getInvitationToken().isBlank()) {
            return ResponseEntity.badRequest()
                    .body("Username, a password of at least 6 characters, and a valid invitation link are required.");
        }

        EmployeeInvitation invite = invitationRepository.findByToken(request.getInvitationToken())
                .orElse(null);
        if (invite == null) {
            return ResponseEntity.badRequest().body("This invitation link is invalid.");
        }
        if (invite.isUsed()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("This invitation has already been used.");
        }
        if (invite.getExpiresAt().isBefore(Instant.now())) {
            return ResponseEntity.status(HttpStatus.GONE).body("This invitation has expired. Ask HR to resend it.");
        }
        if (appUserRepository.existsByUsername(request.getUsername())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already taken.");
        }
        if (appUserRepository.findByEmployeeId(invite.getEmployeeId()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("This employee already has a login account.");
        }

        AppUser user = new AppUser();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.EMPLOYEE);
        user.setEmployeeId(invite.getEmployeeId());
        user.setCompanyId(employeeRepository.findById(invite.getEmployeeId())
                .map(employee -> employee.getCompanyId()).orElse(null));
        appUserRepository.save(user);

        invite.setUsed(true);
        invitationRepository.save(invite);

        return ResponseEntity.status(HttpStatus.CREATED).body("User registered.");
    }
    @PostMapping("/register-hr")
    public ResponseEntity<?> registerHr(@RequestBody HrRegisterRequest request) {
        if (isBlank(request.getUsername()) || request.getPassword() == null || request.getPassword().length() < 6
                || isBlank(request.getCompanyName()) || isBlank(request.getBusinessEmail())) {
            return ResponseEntity.badRequest().body("Username, password, company name, and business email are required.");
        }
        if (appUserRepository.existsByUsername(request.getUsername())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already taken.");
        }
        String code = request.getCompanyName().replaceAll("[^A-Za-z0-9]", "").toUpperCase(Locale.ROOT);
        if (code.isBlank() || companyRepository.existsByCode(code) || companyRepository.existsByBusinessEmail(request.getBusinessEmail().trim())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("That company name or business email is already registered.");
        }

        Company company = new Company();
        company.setName(request.getCompanyName().trim());
        company.setCode(code);
        company.setBusinessEmail(request.getBusinessEmail().trim());
        company.setWebsite(request.getWebsite());
        company.setContactName(request.getContactName());
        company.setContactPhone(request.getContactPhone());
        company.setContactDesignation(request.getContactDesignation());
        company.setStatus(CompanyStatus.PENDING);
        Company savedCompany = companyRepository.save(company);

        AppUser hrUser = new AppUser();
        hrUser.setUsername(request.getUsername());
        hrUser.setPassword(passwordEncoder.encode(request.getPassword()));
        hrUser.setRole(Role.HR);
        hrUser.setCompanyId(savedCompany.getId());
        appUserRepository.save(hrUser);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body("Registration received. You can sign in once an administrator verifies " + company.getName() + ".");
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        AppUser user = appUserRepository.findByUsername(request.getUsername()).orElseThrow();

        if (user.getRole() == Role.HR && user.getCompanyId() != null) {
            Company company = companyRepository.findById(user.getCompanyId()).orElse(null);
            if (company == null || company.getStatus() == CompanyStatus.PENDING) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Your company registration is still pending admin verification.");
            }
            if (company.getStatus() == CompanyStatus.SUSPENDED) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Your company account has been suspended. Contact platform support.");
            }
        }

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());
        String token = jwtService.generateToken(userDetails);

        return ResponseEntity.ok(new AuthResponse(token, user.getUsername(), user.getRole(), user.getEmployeeId()));
    }
}