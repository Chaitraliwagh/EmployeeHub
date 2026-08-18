package net.employee.employee_management_system.controller;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.CompanyDto;
import net.employee.employee_management_system.entity.Company;
import net.employee.employee_management_system.entity.CompanyStatus;
import net.employee.employee_management_system.repository.CompanyRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Locale;
import net.employee.employee_management_system.entity.AppUser;
import net.employee.employee_management_system.repository.AppUserRepository;
import org.springframework.security.core.Authentication;
@RestController
@CrossOrigin("*")
@AllArgsConstructor
@RequestMapping("/api/companies")
public class CompanyController {
    private final CompanyRepository companyRepository;
    private final AppUserRepository appUserRepository;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<CompanyDto> list() { return companyRepository.findAll().stream().map(this::toDto).toList(); }

    @PostMapping
    public ResponseEntity<?> requestOnboarding(@RequestBody CompanyDto dto) {
        if (dto.getName() == null || dto.getName().isBlank() || dto.getBusinessEmail() == null || dto.getBusinessEmail().isBlank()) {
            return ResponseEntity.badRequest().body("Company name and business email are required.");
        }
        String code = dto.getCode() == null || dto.getCode().isBlank() ? dto.getName().replaceAll("[^A-Za-z0-9]", "").toUpperCase(Locale.ROOT) : dto.getCode().trim().toUpperCase(Locale.ROOT);
        if (code.isBlank() || companyRepository.existsByCode(code) || companyRepository.existsByBusinessEmail(dto.getBusinessEmail().trim())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("That company code or business email is already registered.");
        }
        Company company = new Company();
        company.setName(dto.getName().trim()); company.setCode(code); company.setBusinessEmail(dto.getBusinessEmail().trim()); company.setWebsite(dto.getWebsite());
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(companyRepository.save(company)));
    }
    @GetMapping("/me")
    public ResponseEntity<?> getMyCompany(Authentication authentication) {
        AppUser user = appUserRepository.findByUsername(authentication.getName()).orElseThrow();
        if (user.getCompanyId() == null) {
            return ResponseEntity.noContent().build();
        }
        Company company = companyRepository.findById(user.getCompanyId())
                .orElseThrow(() -> new IllegalArgumentException("Company not found."));
        return ResponseEntity.ok(toDto(company));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody CompanyDto dto) {
        Company company = companyRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Company not found."));
        if (dto.getStatus() == null) return ResponseEntity.badRequest().body("A company status is required.");
        company.setStatus(dto.getStatus());
        return ResponseEntity.ok(toDto(companyRepository.save(company)));
    }

    private CompanyDto toDto(Company company) {
        CompanyDto dto = new CompanyDto();
        dto.setId(company.getId());
        dto.setName(company.getName());
        dto.setCode(company.getCode());
        dto.setBusinessEmail(company.getBusinessEmail());
        dto.setWebsite(company.getWebsite());
        dto.setContactName(company.getContactName());
        dto.setContactPhone(company.getContactPhone());
        dto.setContactDesignation(company.getContactDesignation());
        dto.setStatus(company.getStatus());
        return dto;
    }
}
