package net.employee.employee_management_system.service.impl;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.NotificationDto;
import net.employee.employee_management_system.entity.Notification;
import net.employee.employee_management_system.exception.ResourceNotFoundException;
import net.employee.employee_management_system.mapper.NotificationMapper;
import net.employee.employee_management_system.repository.NotificationRepository;
import net.employee.employee_management_system.service.NotificationService;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
@AllArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;

    @Override
    public List<NotificationDto> getAllNotifications() {
        return notificationRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(NotificationMapper::mapToDto)
                .toList();
    }

    @Override
    public void createNotification(String type, String title, String message) {
        Notification n = new Notification();
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        n.setCreatedAt(Instant.now());
        n.setRead(false);
        notificationRepository.save(n);
    }

    @Override
    public NotificationDto markRead(Long id) {
        Notification n = notificationRepository.findById(id).orElseThrow(
                () -> new ResourceNotFoundException("Notification is not exists with given id " + id)
        );
        n.setRead(true);
        return NotificationMapper.mapToDto(notificationRepository.save(n));
    }

    @Override
    public void markAllRead() {
        List<Notification> all = notificationRepository.findAll();
        all.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(all);
    }

    @Override
    public void clearAll() {
        notificationRepository.deleteAll();
    }
}