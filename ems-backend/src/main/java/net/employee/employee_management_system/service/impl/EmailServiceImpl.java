package net.employee.employee_management_system.service.impl;

import lombok.RequiredArgsConstructor;
import net.employee.employee_management_system.service.EmailService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    @Value("${resend.api.key}")
    private String apiKey;

    @Value("${resend.from.email}")
    private String fromEmail;

    @Override
    public boolean sendInviteEmail(String toEmail, String employeeName, String activationLink) {
        if (toEmail == null || toEmail.isBlank()) return false;

        String html = """
                <div style="font-family: sans-serif; max-width: 480px; margin: auto;">
                  <h2>Welcome to Nimbus HR, %s</h2>
                  <p>HR has created your employee account. Click below to set your password and sign in.</p>
                  <p><a href="%s" style="background:#4f46e5;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;">Activate your account</a></p>
                  <p style="color:#888;font-size:0.85rem;">This link expires in 7 days. If you weren't expecting this, you can ignore this email.</p>
                </div>
                """.formatted(employeeName, activationLink);

        Map<String, Object> body = Map.of(
                "from", fromEmail,
                "to", List.of(toEmail),
                "subject", "Your Nimbus HR account is ready",
                "html", html
        );

        try {
            RestClient.create()
                    .post()
                    .uri("https://api.resend.com/emails")
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .toBodilessEntity();
            return true;
        } catch (Exception e) {
            System.err.println("Failed to send invite email to " + toEmail + ": " + e.getMessage());
            return false;
        }
    }
}