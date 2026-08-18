package net.employee.employee_management_system.controller;

import lombok.AllArgsConstructor;
import net.employee.employee_management_system.dto.AiAskRequest;
import net.employee.employee_management_system.dto.AiAskResponse;
import net.employee.employee_management_system.service.AiAssistantService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@CrossOrigin("*")
@RestController
@AllArgsConstructor
@RequestMapping("/api/ai")
public class AiAssistantController {

    private final AiAssistantService aiAssistantService;

    @PostMapping("/ask")
    public ResponseEntity<AiAskResponse> ask(@RequestBody AiAskRequest request, Authentication authentication) {
        String answer = aiAssistantService.ask(request.getQuestion(), authentication.getName());
        return ResponseEntity.ok(new AiAskResponse(answer));
    }
}