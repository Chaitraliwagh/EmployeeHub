# Nimbus HR — Employee Management System

A modern, dynamic HR management console built on top of a Spring Boot +
MySQL Employee Management API. Originally scaffolded from a basic CRUD
tutorial, rebuilt into a full HR product shell: dashboard analytics,
department/attendance/leave/performance views, notifications, global
search, and dark mode — while keeping the stack simple (React, Vite,
plain JavaScript, Bootstrap-friendly CSS, Axios).

## Tech stack

- **React 19** + **Vite** — no TypeScript, no Tailwind
- **React Router** for routing
- **Axios** for API calls
- **Chart.js** / **react-chartjs-2** for dashboard analytics
- **Framer Motion** for subtle, professional animations
- **react-toastify** for notifications
- **react-icons** for iconography
- Backend: **Spring Boot** + **MySQL** (separate repo/project)

## Getting started

```bash
npm install
npm run dev
```

The app expects a Spring Boot backend running at `http://localhost:8080`
with the employee endpoints described below. Without a backend running,
most pages will still render — sections with no live data show a
friendly error/empty state rather than crashing.

```bash
npm run build     # production build
npm run lint       # ESLint
```

## What's real vs. demo data

This project is upfront about what's actually wired to a database versus
what's illustrative UI. Every demo-data section is labeled **"Demo data"**
directly in the interface — nothing pretends to be persisted when it isn't.

| Feature | Status |
|---|---|
| Employee list, add, edit, delete, search, filter, sort, pagination | **Real** — Spring Boot + MySQL |
| Dashboard charts (growth, department distribution, status) | **Real** — derived live from employee data |
| CSV export (Employee / Department / Salary reports) | **Real** — generated client-side from live data |
| Departments (CRUD) | Frontend-only, stored in `localStorage` |
| Leave Management | Frontend-only, stored in `localStorage`, demo seed data |
| Notifications | Frontend-only, stored in `localStorage`, demo seed data |
| Attendance | Demo data (deterministic per-employee, not persisted) |
| Performance | Demo data (deterministic per-employee, not persisted) |

See [`BACKEND_CHANGES.md`](./BACKEND_CHANGES.md) for exactly what
entities, endpoints, and database changes would make each of these real.

## Project structure

```
src/
  components/     Reusable UI (common/, layout/, dashboard/, departments/, employee/)
  pages/          Route-level pages
  services/       All API/localStorage calls — never called directly from UI components
  hooks/          Theme context, chart color resolution, escape-key handling
  data/           Isolated, clearly-labeled demo data
  utils/          Formatting, CSV export, dashboard stat derivation
  constants/      Shared option lists (departments, statuses)
  theme/          Design tokens (light + dark mode CSS variables)
```

## Features

- Collapsible sidebar with mobile drawer, active-route highlighting
- Light/dark mode with `localStorage` persistence
- Global search across employees and app sections
- Notification center with unread count, mark-as-read, clear
- Dashboard: stat cards, growth/department/status charts, quick actions,
  recent employees, upcoming events, recent activity
- Employee directory: search, filter, sort, pagination, bulk select/delete,
  CSV export, per-row view/edit/delete
- Employee profile page with personal/job info, performance, activity
  timeline, and a documents section (UI only, no upload yet)
- Departments, Attendance, Leave Management, Performance, Reports pages
- Loading, error, and empty states throughout
- Responsive down to mobile, with a11y-labeled controls throughout
