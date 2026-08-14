package net.employee.employee_management_system.service.impl;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.AttendanceRecordDto;
import net.employee.employee_management_system.dto.DailyAttendanceSummaryDto;
import net.employee.employee_management_system.dto.MonthlyTrendDto;
import net.employee.employee_management_system.entity.AttendanceRecord;
import net.employee.employee_management_system.mapper.AttendanceMapper;
import net.employee.employee_management_system.repository.AttendanceRecordRepository;
import net.employee.employee_management_system.service.AttendanceService;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;
import net.employee.employee_management_system.dto.MyAttendanceSummaryDto;
@Service
@AllArgsConstructor
public class AttendanceServiceImpl implements AttendanceService {

    private final AttendanceRecordRepository attendanceRecordRepository;

    @Override
    public List<AttendanceRecordDto> getAttendanceForDate(LocalDate date) {
        return attendanceRecordRepository.findByAttendanceDate(date)
                .stream()
                .map(AttendanceMapper::mapToDto)
                .toList();
    }
    @Override
    public MyAttendanceSummaryDto getMySummary(Long employeeId) {
        LocalDate today = LocalDate.now();
        LocalDate monthStart = today.withDayOfMonth(1);

        String todayStatus = attendanceRecordRepository
                .findByEmployeeIdAndAttendanceDate(employeeId, today)
                .map(AttendanceRecord::getStatus)
                .orElse(null);
        String todayCheckIn = attendanceRecordRepository
                .findByEmployeeIdAndAttendanceDate(employeeId, today)
                .map(AttendanceRecord::getCheckIn)
                .orElse(null);

        List<AttendanceRecord> monthRecords =
                attendanceRecordRepository.findByEmployeeIdAndAttendanceDateBetween(employeeId, monthStart, today);

        long total = monthRecords.size();
        long presentOrLate = monthRecords.stream()
                .filter(r -> "Present".equals(r.getStatus()) || "Late".equals(r.getStatus()))
                .count();
        int pct = total == 0 ? 0 : (int) Math.round((presentOrLate * 100.0) / total);

        return new MyAttendanceSummaryDto(todayStatus, todayCheckIn, pct);
    }

    @Override
    public AttendanceRecordDto markAttendance(AttendanceRecordDto dto) {
        // Upsert: one record per employee per day.
        AttendanceRecord record = attendanceRecordRepository
                .findByEmployeeIdAndAttendanceDate(dto.getEmployeeId(), dto.getAttendanceDate())
                .orElse(new AttendanceRecord());

        record.setEmployeeId(dto.getEmployeeId());
        record.setAttendanceDate(dto.getAttendanceDate());
        record.setStatus(dto.getStatus());
        record.setCheckIn(dto.getCheckIn());

        AttendanceRecord saved = attendanceRecordRepository.save(record);
        return AttendanceMapper.mapToDto(saved);
    }

    @Override
    public List<DailyAttendanceSummaryDto> getWeeklySummary() {
        LocalDate today = LocalDate.now();
        LocalDate start = today.minusDays(6);
        List<AttendanceRecord> records = attendanceRecordRepository.findByAttendanceDateBetween(start, today);

        Map<LocalDate, List<AttendanceRecord>> byDate = records.stream()
                .collect(Collectors.groupingBy(AttendanceRecord::getAttendanceDate));

        return byDate.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> {
                    String dayLabel = entry.getKey().getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
                    long present = entry.getValue().stream().filter(r -> "Present".equals(r.getStatus())).count();
                    long late = entry.getValue().stream().filter(r -> "Late".equals(r.getStatus())).count();
                    long absent = entry.getValue().stream().filter(r -> "Absent".equals(r.getStatus())).count();
                    return new DailyAttendanceSummaryDto(dayLabel, present, late, absent);
                })
                .toList();
    }

    @Override
    public List<MonthlyTrendDto> getMonthlyTrend(int months) {
        LocalDate today = LocalDate.now();
        LocalDate start = today.minusMonths(months - 1L).withDayOfMonth(1);
        List<AttendanceRecord> records = attendanceRecordRepository.findByAttendanceDateBetween(start, today);

        Map<String, List<AttendanceRecord>> byMonth = records.stream()
                .collect(Collectors.groupingBy(r ->
                        r.getAttendanceDate().getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH)
                                + "-" + r.getAttendanceDate().getYear()));

        return byMonth.entrySet().stream()
                .map(entry -> {
                    long total = entry.getValue().size();
                    long presentOrLate = entry.getValue().stream()
                            .filter(r -> "Present".equals(r.getStatus()) || "Late".equals(r.getStatus()))
                            .count();
                    int pct = total == 0 ? 0 : (int) Math.round((presentOrLate * 100.0) / total);
                    String label = entry.getKey().split("-")[0];
                    return new MonthlyTrendDto(label, pct);
                })
                .toList();
    }
}