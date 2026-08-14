package net.employee.employee_management_system.mapper;

import net.employee.employee_management_system.dto.PerformanceReviewDto;
import net.employee.employee_management_system.entity.PerformanceReview;

public class PerformanceReviewMapper {

    public static PerformanceReviewDto mapToDto(PerformanceReview review) {
        PerformanceReviewDto dto = new PerformanceReviewDto();
        dto.setId(review.getId());
        dto.setEmployeeId(review.getEmployeeId());
        dto.setScore(review.getScore());
        dto.setAttendance(review.getAttendance());
        dto.setTasksCompleted(review.getTasksCompleted());
        dto.setGoalsCompleted(review.getGoalsCompleted());
        dto.setGoalsTotal(review.getGoalsTotal());
        dto.setReviewedAt(review.getReviewedAt());
        return dto;
    }
}