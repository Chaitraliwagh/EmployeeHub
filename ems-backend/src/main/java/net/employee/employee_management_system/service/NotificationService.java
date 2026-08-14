package net.employee.employee_management_system.service;

import net.employee.employee_management_system.dto.NotificationDto;

import java.util.List;

public interface NotificationService {
    List<NotificationDto> getAllNotifications();
    void createNotification(String type, String title, String message);
    NotificationDto markRead(Long id);
    void markAllRead();
    void clearAll();
}