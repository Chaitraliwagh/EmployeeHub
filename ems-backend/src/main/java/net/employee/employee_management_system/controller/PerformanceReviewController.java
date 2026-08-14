package net.employee.employee_management_system.controller;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.PerformanceReviewDto;
import net.employee.employee_management_system.service.PerformanceReviewService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@CrossOrigin("*")
@RestController
@AllArgsConstructor
@RequestMapping("/api/performance")
public class PerformanceReviewController {

    private final PerformanceReviewService performanceReviewService;

    @GetMapping
    public ResponseEntity<List<PerformanceReviewDto>> getAllReviews() {
        return ResponseEntity.ok(performanceReviewService.getAllReviews());
    }

    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    @PutMapping("/{employeeId}")
    public ResponseEntity<PerformanceReviewDto> upsertReview(
            @PathVariable Long employeeId,
            @RequestBody PerformanceReviewDto dto) {
        return ResponseEntity.ok(performanceReviewService.upsertReview(employeeId, dto));
    }
}