package net.employee.employee_management_system.service;

public interface EmailService {
    /** Returns true if the email was accepted for delivery, false if it failed. */
    boolean sendInviteEmail(String toEmail, String employeeName, String activationLink);
}