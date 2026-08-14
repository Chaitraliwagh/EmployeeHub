package net.employee.employee_management_system.controller;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.DepartmentDto;
import net.employee.employee_management_system.service.DepartmentService;
import net.employee.employee_management_system.entity.AppUser;
import net.employee.employee_management_system.repository.AppUserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
@CrossOrigin("*")
@RestController
@AllArgsConstructor
@RequestMapping("/api/departments")
public class DepartmentController {

    private final DepartmentService departmentService;
    private final AppUserRepository appUserRepository;

    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    @PostMapping
    public ResponseEntity<DepartmentDto> createDepartment(@RequestBody DepartmentDto departmentDto, Authentication authentication) {
        AppUser user = currentUser(authentication);
        if (user.getCompanyId() != null) departmentDto.setCompanyId(user.getCompanyId());
        DepartmentDto saved = departmentService.createDepartment(departmentDto);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }


    @GetMapping
    public ResponseEntity<List<DepartmentDto>> getAllDepartments(Authentication authentication) {
        AppUser user = currentUser(authentication);
        return ResponseEntity.ok(user.getCompanyId() == null ? departmentService.getAllDepartments() : departmentService.getDepartmentsForCompany(user.getCompanyId()));
    }

    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    @PutMapping("{id}")
    public ResponseEntity<DepartmentDto> updateDepartment(
            @PathVariable("id") Long id,
            @RequestBody DepartmentDto updatedDepartment, Authentication authentication) {
        AppUser user = currentUser(authentication);
        if (user.getCompanyId() != null && departmentService.getDepartmentsForCompany(user.getCompanyId()).stream().noneMatch(department -> department.getId().equals(id))) throw new AccessDeniedException("This department belongs to another company.");
        return ResponseEntity.ok(departmentService.updateDepartment(id, updatedDepartment));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("{id}")
    public ResponseEntity<String> deleteDepartment(@PathVariable("id") Long id) {
        departmentService.deleteDepartment(id);
        return ResponseEntity.ok("Department deleted Successfully");
    }

    private AppUser currentUser(Authentication authentication) { return appUserRepository.findByUsername(authentication.getName()).orElseThrow(); }
}
