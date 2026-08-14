package net.employee.employee_management_system.service.impl;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.PerformanceReviewDto;
import net.employee.employee_management_system.entity.PerformanceReview;
import net.employee.employee_management_system.mapper.PerformanceReviewMapper;
import net.employee.employee_management_system.repository.PerformanceReviewRepository;
import net.employee.employee_management_system.service.PerformanceReviewService;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@AllArgsConstructor
public class PerformanceReviewServiceImpl implements PerformanceReviewService {

    private final PerformanceReviewRepository performanceReviewRepository;

    @Override
    public List<PerformanceReviewDto> getAllReviews() {
        return performanceReviewRepository.findAll()
                .stream()
                .map(PerformanceReviewMapper::mapToDto)
                .toList();
    }

    @Override
    public PerformanceReviewDto upsertReview(Long employeeId, PerformanceReviewDto dto) {
        PerformanceReview review = performanceReviewRepository.findByEmployeeId(employeeId)
                .orElse(new PerformanceReview());

        review.setEmployeeId(employeeId);
        review.setScore(dto.getScore());
        review.setAttendance(dto.getAttendance());
        review.setTasksCompleted(dto.getTasksCompleted());
        review.setGoalsCompleted(dto.getGoalsCompleted());
        review.setGoalsTotal(dto.getGoalsTotal());
        review.setReviewedAt(LocalDate.now());

        PerformanceReview saved = performanceReviewRepository.save(review);
        return PerformanceReviewMapper.mapToDto(saved);
    }
}