package net.employee.employee_management_system.repository;

import net.employee.employee_management_system.entity.PerformanceReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PerformanceReviewRepository extends JpaRepository<PerformanceReview, Long> {
    Optional<PerformanceReview> findByEmployeeId(Long employeeId);
}