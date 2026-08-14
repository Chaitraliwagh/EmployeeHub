package net.employee.employee_management_system.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "performance_reviews")
public class PerformanceReview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false, unique = true)
    private Long employeeId;

    @Column(name = "score")
    private int score;

    @Column(name = "attendance")
    private int attendance;

    @Column(name = "tasks_completed")
    private int tasksCompleted;

    @Column(name = "goals_completed")
    private int goalsCompleted;

    @Column(name = "goals_total")
    private int goalsTotal;

    @Column(name = "reviewed_at")
    private LocalDate reviewedAt;
}