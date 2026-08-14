package net.employee.employee_management_system.mapper;

import net.employee.employee_management_system.dto.AttendanceRecordDto;
import net.employee.employee_management_system.entity.AttendanceRecord;

public class AttendanceMapper {

    public static AttendanceRecordDto mapToDto(AttendanceRecord record) {
        AttendanceRecordDto dto = new AttendanceRecordDto();
        dto.setId(record.getId());
        dto.setEmployeeId(record.getEmployeeId());
        dto.setAttendanceDate(record.getAttendanceDate());
        dto.setStatus(record.getStatus());
        dto.setCheckIn(record.getCheckIn());
        return dto;
    }

    public static AttendanceRecord mapToEntity(AttendanceRecordDto dto) {
        AttendanceRecord record = new AttendanceRecord();
        record.setId(dto.getId());
        record.setEmployeeId(dto.getEmployeeId());
        record.setAttendanceDate(dto.getAttendanceDate());
        record.setStatus(dto.getStatus());
        record.setCheckIn(dto.getCheckIn());
        return record;
    }
}