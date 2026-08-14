package net.employee.employee_management_system.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DailyAttendanceSummaryDto {
    private String day;      // e.g. "Mon"
    private long present;
    private long late;
    private long absent;
}