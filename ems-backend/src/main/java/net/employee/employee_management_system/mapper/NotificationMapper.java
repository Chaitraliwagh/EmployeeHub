package net.employee.employee_management_system.mapper;

import net.employee.employee_management_system.dto.NotificationDto;
import net.employee.employee_management_system.entity.Notification;

public class NotificationMapper {

    public static NotificationDto mapToDto(Notification n) {
        NotificationDto dto = new NotificationDto();
        dto.setId(n.getId());
        dto.setType(n.getType());
        dto.setTitle(n.getTitle());
        dto.setMessage(n.getMessage());
        dto.setCreatedAt(n.getCreatedAt());
        dto.setRead(n.isRead());
        return dto;
    }
}