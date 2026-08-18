package net.employee.employee_management_system.service;

public interface AiAssistantService {
    /**
     * Answers a question using only real data scoped to the asking user
     * (their own company/employee record — never another company's data).
     */
    String ask(String question, String username);
}