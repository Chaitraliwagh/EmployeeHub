package net.employee.employee_management_system.service;

import net.employee.employee_management_system.dto.PerformanceReviewDto;

import java.util.List;

public interface PerformanceReviewService {
    List<PerformanceReviewDto> getAllReviews();
    PerformanceReviewDto upsertReview(Long employeeId, PerformanceReviewDto dto);
}