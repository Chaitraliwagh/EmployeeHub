package net.employee.employee_management_system.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MyAttendanceSummaryDto {
    private String todayStatus;   // "Present" / "Absent" / "Late" / "On Leave" / null if not marked yet
    private String todayCheckIn;
    private int monthlyPercentage;
}