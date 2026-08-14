package net.employee.employee_management_system.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "app_users")
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String password; // BCrypt-hashed, never plain text

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    // Links an EMPLOYEE-role login to their employee record, so
    // "my leave", "my attendance" etc. know whose data to show.
    // Null for ADMIN/HR accounts.
    @Column(name = "employee_id")
    private Long employeeId;

    // Null is reserved for the single platform administrator. Every HR and
    // employee account created during company onboarding will be linked here.
    @Column(name = "company_id")
    private Long companyId;
}
