package net.employee.employee_management_system.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "companies")
public class Company {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String name;
    @Column(nullable = false, unique = true) private String code;
    @Column(name = "business_email", nullable = false, unique = true) private String businessEmail;
    @Column(name = "website") private String website;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private CompanyStatus status = CompanyStatus.PENDING;
}
