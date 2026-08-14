package net.employee.employee_management_system.service;

import net.employee.employee_management_system.dto.AttendanceRecordDto;
import net.employee.employee_management_system.dto.DailyAttendanceSummaryDto;
import net.employee.employee_management_system.dto.MonthlyTrendDto;

import java.time.LocalDate;
import java.util.List;

public interface AttendanceService {
    List<AttendanceRecordDto> getAttendanceForDate(LocalDate date);
    AttendanceRecordDto markAttendance(AttendanceRecordDto dto);
    List<DailyAttendanceSummaryDto> getWeeklySummary();
    List<MonthlyTrendDto> getMonthlyTrend(int months);
    net.employee.employee_management_system.dto.MyAttendanceSummaryDto getMySummary(Long employeeId);
}