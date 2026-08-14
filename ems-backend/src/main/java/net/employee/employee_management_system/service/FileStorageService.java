package net.employee.employee_management_system.service;

import org.springframework.web.multipart.MultipartFile;

public interface FileStorageService {
    /**
     * Saves the file to disk and returns a URL path (e.g. "/uploads/xyz.jpg")
     * that the frontend can use directly as an <img src>.
     */
    String store(MultipartFile file);
}