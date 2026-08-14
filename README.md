# Employee Management System

A modern full-stack **Employee Management System (EMS)** designed to manage employees, companies, attendance, leave requests, performance reviews, and role-based access.

The project is built with **Spring Boot** for the backend and **React + Vite** for the frontend, with JWT-based authentication and role-based authorization.

---

## 🚀 Features

### 🔐 Authentication & Authorization

* JWT-based authentication
* Secure login and registration
* Role-based access control
* Separate permissions for:

  * Admin
  * HR
  * Employee
* Protected API endpoints
* Automatic JWT handling on frontend requests

### 👨‍💼 Admin Module

Admin acts as the platform-level administrator.

* Manage companies
* View registered companies
* Approve/reject company status
* Manage system-level information
* Access overall employee/company data

### 🧑‍💼 HR Module

HR users manage employees belonging to their company.

* Employee management
* Add employees
* Update employee information
* Delete employees
* Employee profile management
* Employee avatar upload
* Company-based employee access
* Attendance management
* Leave request management
* Performance review management

### 👨‍💻 Employee Module

Employees have access to their own workspace.

* Personal employee profile
* Employee ID
* Company information
* Attendance summary
* Monthly attendance percentage
* Leave balance
* Leave request submission
* Leave request history
* Performance information
* Profile completion
* Employee-specific data access

### 🏢 Company Management

* Company registration/onboarding
* Unique company code
* Business email
* Company website
* Company status
* Company-specific employee management
* Company-based data separation

### 🕒 Attendance Management

* Mark attendance
* Daily attendance
* Weekly attendance summary
* Monthly attendance trends
* Employee-specific attendance summary

### 📝 Leave Management

Employees can:

* Submit leave requests
* Select leave type
* Select start/end dates
* Provide a reason
* View leave history
* Track request status

HR/Admin can:

* View leave requests
* Approve or reject requests
* Manage employee leave records

### 📊 Performance Management

* Employee performance reviews
* Performance scores
* HR/Admin performance management
* Employee performance overview

### 🎨 Modern Frontend

* Responsive React interface
* Dashboard-based navigation
* Reusable components
* Toast notifications
* Loading/error handling
* Modern cards and statistics
* Interactive workspace-style layouts

---

## 🏗️ System Architecture

```text
                    Employee Management System
                              │
             ┌────────────────┼────────────────┐
             │                │                │
           Admin             HR             Employee
             │                │                │
             │                │                │
       Company Mgmt      Employee Mgmt     My Profile
       System Mgmt       Attendance        Attendance
       HR Management     Leave Mgmt        Leave
                         Performance       Performance
                         Reports           Company Info
```

---

## 🔑 Role-Based Access

| Feature                | Admin |    HR   |     Employee    |
| ---------------------- | :---: | :-----: | :-------------: |
| System Management      |   ✅   |    ❌    |        ❌        |
| Company Management     |   ✅   | Limited |        ❌        |
| Employee Management    |   ✅   |    ✅    |        ❌        |
| View All Employees     |   ✅   |    ✅    |        ❌        |
| View Own Profile       |   ✅   |    ✅    |        ✅        |
| Attendance Management  |   ✅   |    ✅    |     Limited     |
| Own Attendance         |   ❌   |    ❌    |        ✅        |
| Leave Management       |   ✅   |    ✅    |   Own Requests  |
| Performance Management |   ✅   |    ✅    | Own Performance |
| Employee Deletion      |   ✅   |    ❌    |        ❌        |

---

## 🛠️ Technology Stack

### Frontend

* React
* Vite
* JavaScript
* Axios
* React Icons
* React Toastify
* CSS

### Backend

* Java
* Spring Boot
* Spring Security
* Spring Data JPA
* Hibernate
* JWT Authentication
* REST APIs
* Lombok

### Database

* MySQL
* MySQL Workbench
* JPA / Hibernate ORM

### Development Tools

* IntelliJ IDEA
* Visual Studio Code
* Postman
* Git & GitHub

---

## 📁 Project Structure

```text
employee-management-system/
│
├── ems-backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── net/
│   │       │       └── employee/
│   │       │           └── employee_management_system/
│   │       │               ├── config/
│   │       │               ├── controller/
│   │       │               ├── dto/
│   │       │               ├── entity/
│   │       │               ├── repository/
│   │       │               ├── security/
│   │       │               └── service/
│   │       └── resources/
│   │
│   └── pom.xml
│
├── ems-frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── services/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 🔒 Security

The backend uses **Spring Security + JWT**.

The authentication flow is:

```text
User Login
     ↓
Spring Boot Authentication
     ↓
JWT Token Generated
     ↓
Frontend Stores Authentication Data
     ↓
JWT Added to API Requests
     ↓
JwtAuthFilter
     ↓
Role-Based Authorization
     ↓
Protected API
```

---

## 🔄 Employee Onboarding Flow

```text
HR creates employee
        ↓
Employee record created
        ↓
Employee ID assigned
        ↓
Employee account linked
        ↓
Employee logs in
        ↓
Employee accesses personal workspace
```

---

## 🌐 Important API Endpoints

### Authentication

```text
POST /api/auth/login
POST /api/auth/register
```

### Employees

```text
GET    /api/employees
POST   /api/employees
GET    /api/employees/me
GET    /api/employees/{id}
PUT    /api/employees/{id}
DELETE /api/employees/{id}
```

### Attendance

```text
GET  /api/attendance
POST /api/attendance
GET  /api/attendance/weekly-summary
GET  /api/attendance/monthly-trend
GET  /api/attendance/me
```

### Leave

```text
POST  /api/leave-requests
GET   /api/leave-requests
GET   /api/leave-requests/mine
PATCH /api/leave-requests/{id}
```

### Companies

```text
GET   /api/companies
POST  /api/companies
GET   /api/companies/me
PATCH /api/companies/{id}/status
```

### Performance

```text
GET /api/performance
PUT /api/performance/{employeeId}
```

---

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/employee-management-system.git

cd employee-management-system
```

---

### 2. Configure MySQL Database

* Open **MySQL Workbench**
* Create a database:

```sql
CREATE DATABASE employee_management_system;
```

* Update Spring Boot configuration:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/employee_management_system
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
```

---

### 3. Run the Backend

```bash
cd ems-backend
mvn spring-boot:run
```

Backend will run on:

```text
http://localhost:8080
```

---

### 4. Run the Frontend

```bash
cd ems-frontend
npm install
npm run dev
```

Frontend:

```text
http://localhost:5173
```

---

## 🔧 Environment Configuration

Frontend `.env`:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

---

## 🧪 Testing

Recommended tools:

* Postman
* MySQL Workbench (for DB verification)
* Browser DevTools

---

## 📌 Future Improvements

The project can be extended with:

* 🤖 AI-powered HR Assistant
* 🤖 AI Employee Assistant
* AI-generated HR insights
* Email-based employee invitations
* Automatic employee ID generation
* Advanced attendance analytics
* Payroll management
* Recruitment management
* Notifications
* Company announcements
* Employee task management
* Advanced reports
* PDF report generation
* Excel export
* Real-time notifications
* Audit logs
* Multi-company SaaS architecture
* Cloud deployment

---

## 🎯 Project Objective

The main objective of this project is to build a **secure, scalable and user-friendly employee management platform** that demonstrates real-world software engineering concepts.

It focuses on:

* Full-stack development
* REST API development
* Authentication
* Authorization
* Role-based access
* Database relationships
* Company-based data isolation
* Frontend/backend integration
* Secure employee data management
* Dashboard-driven user experience

---

## 👩‍💻 Author

**Chaitrali Wagh**

Computer Engineering Student

---

## ⭐ Future Vision

The long-term goal is to evolve this project from a basic Employee Management System into a **complete HR Management SaaS platform** supporting multiple companies, HR teams, and employees with intelligent automation and AI-powered features.

If you find this project useful, consider giving it a ⭐ on GitHub.
