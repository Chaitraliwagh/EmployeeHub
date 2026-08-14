package net.employee.employee_management_system.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "emloyees")
public class Employee {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "first_name")
        private String firstName;
        @Column(name = "last_name")
        private String lastName;
        @Column(name = "email_id", nullable = false, unique = true)
        private  String email;

        // ---- New fields added for the enhanced HR UI ----
        @Column(name = "department")
        private String department;

        @Column(name = "designation")
        private String designation;

        @Column(name = "phone_number")
        private String phoneNumber;

        @Column(name = "salary")
        private Double salary;

        @Column(name = "joining_date")
        private LocalDate joiningDate;

        @Enumerated(EnumType.STRING)
        @Column(name = "status")
        private EmployeeStatus status = EmployeeStatus.ACTIVE;

        // Optional: powers the dashboard's Male/Female split. Nullable so
        // existing rows without a gender don't break anything.
        // Optional: powers the dashboard's Male/Female split. Nullable so
        // existing rows without a gender don't break anything.
        @Enumerated(EnumType.STRING)
        @Column(name = "gender")
        private Gender gender;

        @Column(name = "address", length = 500)
        private String address;

        @Column(name = "date_of_birth")
        private LocalDate dateOfBirth;

        @Column(name = "manager_name")
        private String managerName;

        @Column(name = "profile_image_url")
        private String profileImageUrl;

        @Column(name = "company_id")
        private Long companyId;

        @Column(name = "employee_code", unique = true)
        private String employeeCode;
}