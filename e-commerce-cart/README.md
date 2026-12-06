# UniFlow — University Management System

A full-stack web application for managing university operations including students, teachers, courses, grades, attendance, financial records, assignments, and teacher evaluations.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Features by Role](#features-by-role)
- [Database Design](#database-design)
- [Installation & Setup](#installation--setup)
- [Default Login Credentials](#default-login-credentials)
- [Project Structure](#project-structure)
- [API Endpoints Summary](#api-endpoints-summary)
- [Key Design Decisions](#key-design-decisions)

---

## Project Overview

**UniFlow** is a university management system designed to streamline academic operations. It supports three user roles — **Admin**, **Teacher**, and **Student** — each with a dedicated dashboard and role-specific features.

The system handles the full academic lifecycle of a student: registration, enrollment in semester-specific courses, attendance tracking, graded assessments, fee payment, teacher evaluation, and progress reporting across years and semesters.

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18 (Vite), plain CSS-in-JS    |
| Backend     | Node.js, Express 5                  |
| Database    | MongoDB Atlas (via Mongoose ODM)    |
| Auth        | Session-based (localStorage)        |
| File Upload | Base64 encoding (in-browser)        |
| Printing    | Browser `window.print()` API        |

---

## System Architecture

```
┌─────────────────────────────────────┐
│           React Frontend            │
│  (Admin / Teacher / Student UI)     │
│         Vite Dev Server :5173       │
└────────────────┬────────────────────┘
                 │ HTTP (Axios)
                 ▼
┌─────────────────────────────────────┐
│         Express REST API            │
│         Node.js  :5000              │
└────────────────┬────────────────────┘
                 │ Mongoose ODM
                 ▼
┌─────────────────────────────────────┐
│         MongoDB Atlas               │
│         (Cloud Database)            │
└─────────────────────────────────────┘
```

---

## Features by Role

### 🔐 Authentication
- Login for Admin, Teacher, and Student
- Student self-registration (can be enabled/disabled by Admin)
- Role-based routing after login

---

### 👤 Admin Dashboard

| Section            | Features |
|--------------------|----------|
| Dashboard          | Stats overview: departments, students, teachers, courses, pending fees. Bar charts by department, section, gender, year, semester, payment status. |
| Departments        | Add / delete departments with name and code |
| Manage Students    | Add students with full details (ID, roll, section, year, semester, dept, gender). **Edit** existing students to promote them to next year/semester. Student table grouped by department and section. |
| Teacher Management | Add teachers with custom Teacher ID number, department, email, contact |
| Course Management  | Add courses with Year and Semester fields so students only see courses for their current level |
| Grade Reports      | All grades grouped by department, shows Mid/Final/Assignment/Quiz/Total/Grade per semester. **Printable**. |
| Financial Records  | Add fee records in **ETB**, mark as paid, view receipts uploaded by students |
| Payment Status     | Separate view of paid vs unpaid students |
| Notice Board       | Post announcements to All / Students / Teachers |
| User Profiles      | Printable **ID Cards** for all students and teachers |
| Student Reports    | View and manage issue reports submitted by students |
| Evaluations        | View all teacher evaluations submitted by students, grouped by teacher with average star ratings |
| System Settings    | Toggle ON/OFF: Course Enrollment, Assignment Submission, Attendance Marking, Grade Submission, Student Registration, Teacher Evaluation |

---

### 👨‍🏫 Teacher Dashboard

| Section    | Features |
|------------|----------|
| Dashboard  | Stats: courses assigned, today's attendance %, assignment submission % |
| Students   | View enrolled students per course, grouped by section |
| My Courses | View all assigned courses |
| Assignments | Create assignments with file attachment (PDF, DOCX, etc.), view student submissions with downloadable files, **delete** assignments |
| Grades     | Enter grades per student with: **Mid, Final, Assignment, Quiz, Total, Grade, Remarks**. Year/Semester automatically pulled from the course. |
| Attendance | Mark attendance (present/absent/late) per student per date. View summary with percentages. |
| Notices    | View university announcements |
| Profile    | View profile with photo upload |

---

### 🎓 Student Dashboard

| Section             | Features |
|---------------------|----------|
| Dashboard           | Attendance %, enrolled courses, grades count, pending fees overview |
| My Courses          | View enrolled courses. Browse and enroll in **year/semester-matched** available courses. Drop courses. |
| Assignments         | View assignments with teacher-attached files (downloadable). Attach and submit own file. |
| My Grades           | Grades **grouped by Year and Semester** separately. Columns: Mid, Final, Assignment, Quiz, Total, Grade, Remarks. **Printable**. |
| Attendance          | Per-course attendance percentages |
| Notice Board        | University announcements |
| My Fees             | View fee records in **ETB**, upload payment receipt image, view payment confirmation messages, print receipt |
| Teacher Evaluation  | Rate enrolled teachers (1–5 stars) on: Teaching Quality, Communication, Punctuality, Course Content, Overall. One evaluation per teacher per course. Opens only when Admin enables it. |
| Report Issue        | Submit issue reports to admin (category, subject, message) |
| Profile             | View profile info with photo upload |

---

## Database Design

### Collections (MongoDB)

| Collection       | Key Fields |
|------------------|------------|
| `departments`    | name, code |
| `users`          | username, password, role (admin/teacher/student), department_id, roll_number, section, gender, year_of_study, semester, student_id_no, teacher_id_no |
| `courses`        | course_name, course_code, credits, department_id, teacher_id, section, year_of_study, semester |
| `enrollments`    | student_id, course_id |
| `attendance`     | student_id, course_id, date, status (present/absent/late) |
| `grades`         | student_id, course_id, year_of_study, semester, mid, final, assignment, quiz, total, grade, remarks |
| `assignments`    | title, description, course_id, teacher_id, due_date, file_data, file_name |
| `submissions`    | assignment_id, student_id, file_data, file_name, submitted_at |
| `announcements`  | title, content, audience (all/student/teacher), posted_by |
| `financial_records` | student_id, amount, type, status, receipt_image, payment_message, semester, year_of_study |
| `system_settings` | setting_key, setting_value, label, description |
| `student_reports` | student_id, category, subject, message, status |
| `evaluations`    | student_id, teacher_id, course_id, teaching_quality, communication, punctuality, course_content, overall, comments |

### Grade Separation by Semester
Grades are stored with `year_of_study` and `semester` fields. The unique index is on `(student_id, course_id, year_of_study, semester)` — ensuring Year 1/Sem 1 grades are stored separately from Year 1/Sem 2 grades and never overwritten.

### Course-to-Student Matching
Available courses shown to a student are filtered by the student's current `year_of_study` and `semester`, ensuring students only enroll in courses that match their academic level.

---

## Installation & Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)

### 1. Clone the project
```bash
git clone <your-repo-url>
cd e-commerce-cart
```

### 2. Setup the server
```bash
cd server
npm install
```

Create `server/.env`:
```
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/uniflow_db?retryWrites=true&w=majority
PORT=5000
```

### 3. Seed the database
```bash
npm run seed
```

### 4. Start the server
```bash
npm run dev
```

### 5. Setup the frontend
```bash
cd ..
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`
Backend runs on `http://localhost:5000`

---

## Default Login Credentials

| Role    | Username | Password |
|---------|----------|----------|
| Admin   | admin    | 123      |
| Teacher | teacher  | 123      |
| Student | student  | 123      |

---

## Project Structure

```
e-commerce-cart/
├── src/
│   ├── pages/
│   │   ├── Login.jsx              # Login + self-registration
│   │   ├── AdminDashboard.jsx     # Full admin panel
│   │   ├── TeacherDashboard.jsx   # Teacher panel
│   │   └── StudentDashboard.jsx   # Student panel
│   ├── components/
│   │   └── Navbar.jsx             # Top navigation bar
│   ├── services/
│   │   └── api.js                 # Axios instance
│   ├── App.jsx                    # Routes
│   └── main.jsx                   # Entry point
├── server/
│   ├── index.js                   # Express server + all API routes + Mongoose schemas
│   ├── seed.js                    # Database seeder (migrates initial data)
│   ├── .env                       # MongoDB URI + PORT
│   └── package.json
├── database/
│   └── uniflow_db.sql             # Original MySQL schema (reference only)
└── README.md
```

---

## API Endpoints Summary

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/login` | Login for all roles |
| POST | `/student/register` | Student self-registration |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST/DELETE | `/departments` | Manage departments |
| GET | `/admin/stats` | Dashboard statistics |
| GET/POST/DELETE/PUT | `/admin/students/:id` | Manage + edit students |
| GET/POST/DELETE | `/admin/teachers` | Manage teachers |
| GET/POST/DELETE | `/admin/courses` | Manage courses |
| GET | `/admin/grades` | All grades (dept-sorted) |
| GET/POST/PUT | `/admin/financial` | Financial records |
| GET | `/admin/payment-status` | Paid/unpaid lists |
| GET/POST/DELETE | `/notices` | Announcements |
| GET/PUT | `/admin/settings/:key` | System settings |
| GET/PUT/DELETE | `/admin/reports/:id` | Student reports |
| GET | `/admin/evaluations` | Teacher evaluations |

### Teacher
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/teacher/courses/:id` | Assigned courses |
| GET | `/teacher/students/:courseId` | Enrolled students |
| POST | `/teacher/attendance` | Mark attendance |
| GET | `/teacher/attendance-summary/:courseId` | Attendance summary |
| GET/POST | `/teacher/grades/:courseId` | View/save grades |
| GET/POST/DELETE | `/teacher/assignments/:courseId` | Manage assignments |
| GET | `/assignments/:id/submissions` | View submissions |
| GET | `/submissions/:id/file` | Download submission file |

### Student
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/student/available-courses/:id` | Year/sem filtered courses |
| GET | `/student/enrolled-courses/:id` | Enrolled courses |
| POST/DELETE | `/student/enroll` `/student/unenroll` | Enrollment |
| GET | `/student/performance/:id` | Grades by semester |
| GET | `/student/attendance/:id` | Attendance records |
| GET | `/student/assignments/:id` | Assignments |
| POST | `/student/submit-assignment` | Submit with file |
| GET | `/student/financial/:id` | Fee records |
| PUT | `/student/financial/:id/receipt` | Upload receipt |
| POST | `/student/report` | Submit issue report |
| GET | `/student/evaluation-teachers/:id` | Teachers to evaluate |
| POST | `/student/evaluation` | Submit evaluation |

---

## Key Design Decisions

1. **MongoDB over MySQL** — Migrated from MySQL to MongoDB Atlas for flexible schema evolution as academic requirements grow.

2. **Semester-isolated grades** — Grades use a composite unique key `(student_id, course_id, year_of_study, semester)` so each semester's grades are stored independently.

3. **Year/Semester course filtering** — Students only see courses matching their current academic level, preventing wrong-semester enrollment.

4. **Base64 file storage** — Assignment files and payment receipts are stored as base64 strings in MongoDB. Files are excluded from list queries and fetched on-demand to avoid memory issues on Atlas M0 free tier.

5. **Admin-controlled feature toggles** — System Settings allow the admin to open/close: enrollment, assignment submission, attendance marking, grade submission, student registration, and teacher evaluation — without code changes.

6. **Printable ID cards** — Admin can print university ID cards for both students and teachers directly from the User Profiles tab.

7. **Printable grade reports** — Both students and admin can print grade reports. Student reports are grouped by year/semester; admin reports are grouped by department.

8. **Teacher evaluation system** — Students evaluate teachers after completing a semester. Each evaluation is per-course, one-time only, and only available when admin enables it.
