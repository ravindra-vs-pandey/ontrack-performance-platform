# OnTrack — Performance Management Portal

OnTrack is a role-based performance management system developed for Hackathon Atom Quest 2026. It enables organizations to streamline goal setting, tracking, and evaluation across Employees, Managers, and Admins through a structured and modern platform.

---

## Overview

OnTrack provides a centralized system where employees can define goals, managers can review and guide progress, and admins can monitor organizational performance. The platform is designed to simulate a real-world enterprise application with scalable architecture and clean UI.

---

## Key Features

### Role-Based Access System
- Three roles: Employee, Manager, Admin
- Secure authentication using Supabase
- Role-based routing and dashboards

---

### Employee Module
- Create and manage up to 8 goals
- Assign weightage (total must equal 100%)
- Quarterly check-ins with progress tracking
- Performance dashboard with charts and insights
- Yellow-themed UI

---

### Manager Module
- Review and approve or reject employee goals
- Monitor team performance
- Add comments during check-ins
- Team analytics and comparison
- Orange-themed interface

---

### Admin Module
- Manage users and assign roles
- Configure performance cycles
- Monitor organization-wide data
- Access advanced analytics
- White and black UI with highlight effects

---

## UI and Design

- Modern dashboard layout
- Role-based color themes:
  - Employee: Yellow
  - Manager: Orange
  - Admin: White and Black
- Card-based UI with shadows and smooth transitions
- Responsive and clean design

---

## Data Visualization

- Line charts for progress tracking
- Bar charts for comparisons
- Donut charts for completion percentage

---

## Core Business Logic

- Maximum 8 goals per employee
- Total weightage must equal 100%
- Minimum 10% per goal
- Goals are locked after submission
- Quarterly check-in system enforced
- Role-based permissions

---

## Tech Stack

**Frontend:**
- React (Vite)
- Tailwind CSS

**Backend:**
- Supabase (Authentication + Database)

---
