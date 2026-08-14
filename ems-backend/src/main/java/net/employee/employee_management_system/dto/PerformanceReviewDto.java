package net.employee.employee_management_system.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PerformanceReviewDto {
    private Long id;
    private Long employeeId;
    private int score;
    private int attendance;
    private int tasksCompleted;
    private int goalsCompleted;
    private int goalsTotal;
    private LocalDate reviewedAt;
}