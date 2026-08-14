package net.employee.employee_management_system.controller;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.AttendanceRecordDto;
import net.employee.employee_management_system.dto.DailyAttendanceSummaryDto;
import net.employee.employee_management_system.dto.MonthlyTrendDto;
import net.employee.employee_management_system.dto.MyAttendanceSummaryDto;
import net.employee.employee_management_system.entity.AppUser;
import net.employee.employee_management_system.repository.AppUserRepository;
import net.employee.employee_management_system.service.AttendanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@CrossOrigin("*")
@RestController
@AllArgsConstructor
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;
    private final AppUserRepository appUserRepository;

    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    @GetMapping
    public ResponseEntity<List<AttendanceRecordDto>> getAttendance(
            @RequestParam(required = false) String date) {
        LocalDate targetDate = (date != null) ? LocalDate.parse(date) : LocalDate.now();
        return ResponseEntity.ok(attendanceService.getAttendanceForDate(targetDate));
    }

    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    @PostMapping
    public ResponseEntity<AttendanceRecordDto> markAttendance(@RequestBody AttendanceRecordDto dto) {
        return ResponseEntity.ok(attendanceService.markAttendance(dto));
    }

    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    @GetMapping("/weekly-summary")
    public ResponseEntity<List<DailyAttendanceSummaryDto>> getWeeklySummary() {
        return ResponseEntity.ok(attendanceService.getWeeklySummary());
    }

    @PreAuthorize("hasAnyRole('ADMIN','HR')")
    @GetMapping("/monthly-trend")
    public ResponseEntity<List<MonthlyTrendDto>> getMonthlyTrend(
            @RequestParam(defaultValue = "6") int months) {
        return ResponseEntity.ok(attendanceService.getMonthlyTrend(months));
    }

    @PreAuthorize("hasRole('EMPLOYEE')")
    @GetMapping("/me")
    public ResponseEntity<MyAttendanceSummaryDto> getMySummary(Authentication authentication) {
        AppUser user = appUserRepository.findByUsername(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(attendanceService.getMySummary(user.getEmployeeId()));
    }
}