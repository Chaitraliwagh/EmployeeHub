package net.employee.employee_management_system.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import net.employee.employee_management_system.entity.*;
import net.employee.employee_management_system.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AiAssistantServiceImpl implements net.employee.employee_management_system.service.AiAssistantService {

    private final AppUserRepository appUserRepository;
    private final EmployeeRepository employeeRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PerformanceReviewRepository performanceReviewRepository;

    @Value("${ai.api.key}")
    private String apiKey;

    @Value("${ai.api.model}")
    private String model;

    @Value("${ai.api.base-url}")
    private String baseUrl;

    @Override
    public String ask(String question, String username) {
        if (question == null || question.isBlank()) {
            return "Ask me something about attendance, leave, departments, or performance.";
        }

        AppUser user = appUserRepository.findByUsername(username).orElseThrow();
        String context = buildContext(user);

        String systemPrompt = """
                You are an HR data assistant embedded in an Employee Management System.
                Answer the user's question using ONLY the DATA SNAPSHOT below — it is the
                complete and current truth. Never invent numbers, names, or policies that
                are not in the snapshot. If the answer isn't in the snapshot, say so plainly
                instead of guessing. Keep answers short (2-4 sentences) and factual. You
                cannot create, approve, or change any records — you can only answer questions.

                DATA SNAPSHOT:
                %s
                """.formatted(context);

        return callClaude(systemPrompt, question);
    }

    // ---- Context assembly: strictly scoped per role, never cross-company ----

    private String buildContext(AppUser user) {
        if (user.getRole() == Role.EMPLOYEE) {
            return buildEmployeeContext(user);
        }
        return buildHrOrAdminContext(user);
    }

    private String buildEmployeeContext(AppUser user) {
        Employee me = employeeRepository.findById(user.getEmployeeId()).orElse(null);
        if (me == null) return "This user's employee record could not be found.";

        LocalDate today = LocalDate.now();
        String todayStatus = attendanceRecordRepository
                .findByEmployeeIdAndAttendanceDate(me.getId(), today)
                .map(AttendanceRecord::getStatus).orElse("not marked yet");

        List<LeaveRequest> myLeave = leaveRequestRepository.findAll().stream()
                .filter(l -> l.getEmployeeName() != null && l.getEmployeeName().equals(me.getFirstName() + " " + me.getLastName()))
                .toList();
        long pendingLeave = myLeave.stream().filter(l -> l.getStatus() == LeaveStatus.PENDING).count();

        String perf = performanceReviewRepository.findByEmployeeId(me.getId())
                .map(p -> "Score " + p.getScore() + "%, " + p.getTasksCompleted() + " tasks completed, "
                        + p.getGoalsCompleted() + "/" + p.getGoalsTotal() + " goals met")
                .orElse("No performance review on file yet");

        return """
                You are answering for employee: %s %s (%s)
                Department: %s | Designation: %s
                Today's attendance status: %s
                Pending leave requests: %d
                Performance: %s
                Note: You only have visibility into this employee's own data, not other employees.
                """.formatted(
                me.getFirstName(), me.getLastName(), me.getEmployeeCode(),
                me.getDepartment(), me.getDesignation(),
                todayStatus, pendingLeave, perf
        );
    }

    private String buildHrOrAdminContext(AppUser user) {
        List<Employee> employees = user.getCompanyId() == null
                ? employeeRepository.findAll()
                : employeeRepository.findByCompanyId(user.getCompanyId());

        List<Long> employeeIds = employees.stream().map(Employee::getId).toList();

        Map<String, Long> byDepartment = employees.stream()
                .collect(Collectors.groupingBy(e -> e.getDepartment() == null ? "Unassigned" : e.getDepartment(), Collectors.counting()));

        LocalDate today = LocalDate.now();
        List<AttendanceRecord> todaysAttendance = attendanceRecordRepository.findByAttendanceDate(today).stream()
                .filter(r -> employeeIds.contains(r.getEmployeeId()))
                .toList();
        long present = todaysAttendance.stream().filter(r -> "Present".equals(r.getStatus())).count();
        long absent = todaysAttendance.stream().filter(r -> "Absent".equals(r.getStatus())).count();
        long late = todaysAttendance.stream().filter(r -> "Late".equals(r.getStatus())).count();

        List<LeaveRequest> pendingLeave = leaveRequestRepository.findAll().stream()
                .filter(l -> l.getStatus() == LeaveStatus.PENDING)
                .toList();

        double avgPerformance = performanceReviewRepository.findAll().stream()
                .filter(p -> employeeIds.contains(p.getEmployeeId()))
                .mapToInt(PerformanceReview::getScore)
                .average().orElse(0);

        String deptSummary = byDepartment.entrySet().stream()
                .map(e -> e.getKey() + ": " + e.getValue())
                .collect(Collectors.joining(", "));

        return """
                Total employees: %d
                Employees by department: %s
                Today's attendance — Present: %d, Absent: %d, Late: %d (out of %d total employees)
                Pending leave requests (company-wide, not necessarily all from this scope): %d
                Average performance score across reviewed employees: %.1f%%
                """.formatted(
                employees.size(), deptSummary,
                present, absent, late, employees.size(),
                pendingLeave.size(), avgPerformance
        );
    }

    // ---- Anthropic API call ----

    private String callClaude(String systemPrompt, String userQuestion) {
        RestClient client = RestClient.create();

        Map<String, Object> body = Map.of(
                "model", model,
                "max_tokens", 400,
                "system", systemPrompt,
                "messages", List.of(Map.of("role", "user", "content", userQuestion))
        );

        try {
            String rawResponse = client.post()
                    .uri(baseUrl)
                    .header("x-api-key", apiKey)
                    .header("anthropic-version", "2023-06-01")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(rawResponse);
            JsonNode contentArray = root.path("content");
            if (contentArray.isArray() && !contentArray.isEmpty()) {
                return contentArray.get(0).path("text").asText("I couldn't generate an answer just now.");
            }
            return "I couldn't generate an answer just now.";
        } catch (Exception e) {
            return "The AI assistant is temporarily unavailable. (" + e.getMessage() + ")";
        }
    }
}