<div align="center">

# 🏥 MedClic — Real-Time Clinic Queue Management System

**A modern doctor appointment portal that replaces the crowded waiting room with a live, real-time patient queue.**

[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-11.4-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Storage-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![MUI](https://img.shields.io/badge/MUI-6.4-007FFF?logo=mui&logoColor=white)](https://mui.com/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Application Pages](#-application-pages)
  - [Home / Landing Page](#1-home--landing-page)
  - [Login Portal](#2-login-portal)
  - [Clinic Registration](#3-clinic-registration)
  - [Doctor Dashboard](#4-doctor-dashboard)
  - [Admin Dashboard](#5-admin-dashboard)
  - [Patient History Dashboard](#6-patient-history-dashboard)
- [How It Works](#-how-it-works)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [User Roles](#-user-roles)
- [Contact & Support](#-contact--support)

---

## 🌟 Overview

**MedClic** is a full-stack clinic management web application that digitizes the traditional waiting room experience. Instead of patients crowding a reception area and constantly asking "how long more?", MedClic provides a **live, auto-updating queue** visible to everyone.

Clinics register once. Doctors log in and control their queue. Patients see their position and estimated wait time in real time — no phone calls, no guessing.

> Built for small-to-medium clinics across India, with a focus on simplicity, speed, and real-time reliability.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔴 **Live Queue System** | Real-time patient queue with position tracking and auto-updating ETAs |
| 👨‍⚕️ **Doctor Dashboard** | Call next patient, complete visits, manage availability, view schedule via calendar |
| 🏥 **Admin Dashboard** | Manage doctors, view all appointments, book new appointments, control clinic settings |
| 📋 **Patient History** | Full medical records, prescriptions, diagnostic reports, visit history |
| 🤖 **AI Clinical Assistant** | Gemini-powered chatbot that surfaces context-aware insights from patient data |
| 📅 **Calendar View** | Week/Month/Day calendar for appointment management (React Big Calendar) |
| 🔒 **Role-Based Auth** | Separate Doctor and Admin login flows backed by Firebase Authentication |
| 📧 **Email Notifications** | Auto-sends login credentials to new doctors and admins via EmailJS |
| 🖼️ **Profile Photos** | Doctor photo upload via Supabase Storage |
| 📍 **Location Detection** | Auto-detect clinic location using browser Geolocation + OpenStreetMap reverse-geocoding |
| 📱 **Responsive Design** | Fully responsive across desktop, tablet, and mobile |

---

## 🛠 Tech Stack

### Frontend
- **React 19** — UI library
- **React Router DOM 7** — Client-side routing
- **Styled Components 6** — Component-level CSS-in-JS
- **Material UI (MUI) 6** — Modal, Switch, Button components
- **React Icons** — Icon library (FontAwesome, Feather)
- **React Big Calendar** — Appointment calendar view
- **React Toastify** — Toast notifications
- **date-fns** — Date formatting and manipulation

### Backend & Services
- **Firebase Firestore** — Primary database for clinics, doctors, admins, patient records
- **Firebase Realtime Database** — Live queue position storage (real-time sync)
- **Firebase Authentication** — Email/password auth for doctors and admins
- **Supabase Storage** — Doctor profile photo uploads
- **Google Gemini AI** — AI clinical assistant chatbot
- **EmailJS** — Transactional email (credential delivery to new staff)

### Deployment
- **Vercel** — Frontend deployment with speed insights

---

## 📱 Application Pages

### 1. Home / Landing Page

The public-facing marketing page. Showcases MedClic's value proposition with a live animated queue ticket in the hero, a 3-step "How it works" section, feature cards, trust statistics, and testimonials.

**Route:** `/`

![MedClic Home — Hero Section](./screenshots/01_home_hero.png)
*Hero section with live animated queue ticket, showing real-time position (#2) and estimated wait (~21 min)*

![MedClic Home — How It Works](./screenshots/02_home_how_it_works.png)
*Three-step walkthrough: Pick a doctor → Join the queue → Arrive on time*

![MedClic Home — Features](./screenshots/03_home_features.png)
*Feature cards: Live Queue & ETA, Doctor Dashboard, Patient History, AI Clinical Assistant — alongside Trust stats (30% shorter wait, 15min per patient, 0 "how long more?" calls)*

![MedClic Home — Testimonials & CTA](./screenshots/05_home_testimonials_cta.png)
*Doctor testimonials and a dark call-to-action banner to register a clinic*

![MedClic Home — Footer](./screenshots/06_home_footer.png)
*Footer with product links, contact information, and copyright*

---

### 2. Login Portal

The secure staff login page. Features a split-card layout — a branded left panel with a live mini queue widget, and a right-side form where staff select their clinic, enter credentials, and choose their role (Doctor or Clinic Admin).

**Route:** `/login`

![MedClic Login Page](./screenshots/07_login_page.png)
*Split-layout login: Left panel features live queue stats (#14 now serving, ~15m avg. wait). Right side has clinic selector dropdown, email + password fields, and role cards (Doctor / Clinic Admin)*

**Key behaviors:**
- Clinics are dynamically loaded from Firestore into the dropdown
- Role selection (Doctor / Admin) determines which Firestore collection is queried
- On success, redirects to `/doctor-dashboard` or `/admin-dashboard`
- Error messages shown inline for invalid credentials

---

### 3. Clinic Registration

A multi-section registration form for new clinics. Covers clinic details, doctor onboarding, and admin setup — all in one flow. On submit, Firebase accounts are auto-created for each doctor and admin, and their login credentials are emailed via EmailJS.

**Routes:** `/signup` or `/clinic-registration`

![Clinic Registration — Details Section](./screenshots/08_registration_clinic_details.png)
*Section 01/03: Clinic details — name, email, phone, image URL, location (GPS-detected), operating hours, services (tag pills), specialties (tag pills), and summary*

![Clinic Registration — Doctors Section](./screenshots/09_registration_doctors_section.png)
*Section 02/03: Add doctors with name, email, specialization, and profile photo upload. Multiple doctors can be added dynamically*

![Clinic Registration — Admins & Submit](./screenshots/10_registration_admins_submit.png)
*Section 03/03: Add administrators with name and email. Terms of Service checkbox and coral submit button. Credentials are emailed to all staff on registration*

**Dummy data used:**
- **Clinic Name:** Sunrise Medical Center
- **Email:** hello@sunrisemedical.com
- **Phone:** +91 98765 43210
- **Hours:** Mon–Sat, 9 AM – 6 PM
- **Services:** General Consultation, Vaccination, Emergency Care
- **Specialties:** Family Medicine, Cardiology
- **Doctor:** Dr. Priya Sharma — priya.sharma@sunrisemedical.com
- **Admin:** Rahul Gupta — rahul.gupta@sunrisemedical.com

---

### 4. Doctor Dashboard

The primary workspace for doctors. Protected by Firebase Auth — requires a valid doctor account linked to a clinic.

**Route:** `/doctor-dashboard`

![Doctor Dashboard](./screenshots/11_doctor_dashboard.png)
*Doctor Dashboard showing daily appointment metrics, active availability toggle (Available/Not Available), a list of appointments, and the weekly calendar schedule*

**Dashboard capabilities:**
- **Overview Cards** — Real-time metrics tracking Today's Appointments, Pending Appointments, and Completed Visits
- **Queue Controls** — Live availability switch to toggle doctor status and manage waitlist positions
- **Weekly Schedule** — Interactive calendar schedule displaying sorted appointments and status badges (Pending, Completed, Cancelled)
- **Navigation Menu** — Sidebar menu for quick access to Dashboard, Appointments list, Patients record directory, and Profile settings

---

### 5. Admin Dashboard

The clinic management hub for administrators. Provides full oversight of clinic status and operations.

**Route:** `/admin-dashboard`

![Admin Dashboard](./screenshots/12_admin_dashboard.png)
*Admin Dashboard displaying clinic status, operating contact details, staff/patient metrics, and the list of recent bookings*

**Dashboard capabilities:**
- **Overview Metrics** — Live counters tracking Total Doctors, Today's Appointments, Pending Appointments, and Completed Appointments
- **Clinic Status Control** — Active status toggle switch (Open/Closed) and clinic contact details
- **Recent Bookings** — Live list of upcoming patients with their scheduled times, appointment type, queue number, and wait duration indicator
- **Operations Sidebar** — Fast navigation links for managing Doctors roster, Appointments history, Clinic Settings, and account Sign Out

---

### 6. Patient History Dashboard

A dedicated medical record directory for patients. Designed for doctors to document clinical consultations, review historic diagnostics, and consult the AI assistant.

**Route:** `/patient/:patientId`

![Patient History Dashboard](./screenshots/13_patient_history_dashboard.png)
*Patient Profile displaying demographic details, consultation input area, past diagnosis timeline, and tabs for Medical History, Documents, and AI chatbot*

**Patient History capabilities:**
- **Patient Profile Card** — Basic demographics including Name, mobile number, email, age, and gender
- **Consultation Workspace** — Input forms for logging Clinical Findings & Diagnosis and Prescription & Advice
- **Diagnosis History** — Auto-updating timeline of past interim diagnosis notes with date-time logs
- **Unified Tabs** — Tabbed navigation to toggle between active Consultation, Medical History records, uploaded Documents/Reports, and the interactive AI Assistant chatbot

---

## 🔄 How It Works

```
Clinic Registration
        │
        ▼
  Firestore: clinics/{clinicId}
  Firebase Auth: doctor & admin accounts created
  EmailJS: credentials emailed to each staff member
        │
        ▼
Doctor/Admin logs in at /login
        │
        ├──► Doctor → /doctor-dashboard
        │         │
        │         └──► Toggles availability ON
        │              Patients join the live queue
        │              Doctor calls #next, marks complete
        │              Queue recalculates for all remaining patients
        │
        └──► Admin → /admin-dashboard
                  │
                  └──► Books appointments for walk-ins
                       Assigns queue numbers
                       Manages doctor roster
                       Updates clinic settings
```

### Real-Time Queue Flow

1. Admin or doctor creates an appointment → stored in **Firebase Realtime Database** under `clinics/{clinicId}/appointments`
2. Queue numbers are calculated based on appointment `dateTime` order
3. Every connected client has an `onValue` listener — queue updates propagate **instantly** to all sessions
4. When a doctor marks a visit **complete**, the next patient's queue number updates in real time
5. Estimated wait time = `(queuePosition - 1) × 15 minutes`

---

## 📁 Project Structure

```
doc-portal-app/
├── public/                      # Static assets
├── src/
│   ├── App.js                   # Root router (6 routes)
│   ├── firebase.js              # Firebase app + Firestore + Auth + RTDB config
│   ├── supabase.js              # Supabase client config
│   ├── index.css                # Global CSS design tokens (--mc-* variables)
│   ├── components/
│   │   ├── AIChatbot.js         # Gemini-powered AI chat component
│   │   └── PatientInfoPage.js   # Patient info display component
│   ├── pages/
│   │   ├── Home/
│   │   │   └── Home.js          # Landing page (inline CSS, no external stylesheet)
│   │   ├── Login/
│   │   │   └── Login.js         # Role-based login form (Styled Components)
│   │   ├── ClinicRegistration/
│   │   │   └── ClinicRegistration.js   # Multi-section registration form
│   │   ├── DoctorDashboard/
│   │   │   ├── DoctorDashboard.js      # Full doctor workspace (~3200 lines)
│   │   │   └── DoctorDashboard.css     # Dashboard-specific styles
│   │   ├── AdminDashboard/
│   │   │   ├── AdminDashboard.js       # Clinic admin control panel (~2200 lines)
│   │   │   └── AdminDashboard.css      # Admin-specific styles
│   │   └── PatientHistoryDashboard/
│   │       └── PatientHistoryDashboard.js  # Patient records + AI chatbot (~2500 lines)
│   └── utils/
│       └── helpers.js           # Utility functions (e.g. generatePassword)
├── functions/                   # Firebase Cloud Functions (if any)
├── seed-dummy-data.js           # Script to seed Firestore with test data
├── seed-test-clinic.js          # Script to seed a test clinic
├── take-screenshots.js          # Puppeteer screenshot capture script
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- A Firebase project (Firestore, Realtime Database, Authentication enabled)
- A Supabase project (with a `doctors` storage bucket)
- An EmailJS account

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/doc-portal-app.git
cd doc-portal-app

# Install dependencies
npm install

# Set up environment variables (see below)
cp .env.example .env

# Start the development server
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000).

### Seeding Test Data

```bash
# Seed a test clinic with sample doctors and admins
node seed-test-clinic.js

# Seed dummy appointments and patient data
node seed-dummy-data.js
```

---

## 🔑 Environment Variables

Create a `.env` file in the root directory with the following values:

```env
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_DATABASE_URL=https://your_project-default-rtdb.firebaseio.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id

# Supabase Configuration
REACT_APP_SUPABASE_URL=https://your_project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google Gemini AI
REACT_APP_GEMINI_API_KEY=your_gemini_api_key
```

> ⚠️ **Never commit `.env` to version control.** The `.gitignore` already excludes it.

---

## 👥 User Roles

| Role | Access | Login Path |
|---|---|---|
| **Doctor** | Own patient queue, calendar, patient history | `/login` → Doctor role |
| **Clinic Admin** | All doctors, all appointments, clinic settings | `/login` → Clinic admin role |

### Authentication Flow

1. Staff select their **clinic** from a dropdown (populated from Firestore)
2. Enter **email** and **password** (received by email on registration)
3. Select **role** (Doctor or Clinic Admin)
4. System validates credentials against the corresponding Firestore collection (`doctors` or `administrators`)
5. Verifies the user's `clinicId` matches the selected clinic
6. Redirects to the appropriate dashboard

---

## 🗄️ Firestore Data Model

```
firestore/
├── clinics/{clinicId}
│   ├── name, email, phone, location, services[], specialties[]
│   ├── operatingHours, imageURL, rating, reviews[]
│   └── createdAt
├── doctors/{uid}
│   ├── name, email, speciality, imageURL
│   ├── clinicId, clinicName, role
│   ├── available (bool), password (hashed)
│   └── createdAt
├── administrators/{uid}
│   ├── name, email, clinicId, clinicName
│   └── role, createdAt
└── [patient records stored per clinic]

realtime_database/
└── clinics/{clinicId}/appointments/{appointmentId}
    ├── patientId, patientName, patientEmail, patientPhone
    ├── doctorId, clinicId, clinicName
    ├── dateTime (timestamp), status (pending|completed|cancelled)
    ├── reasonForVisit, queueNumber, estimatedWaitTime
    └── diagnosis, prescription, createdAt
```

---

## 📊 Design System

MedClic uses a consistent CSS custom properties design token system defined in `index.css`:

| Token | Value | Usage |
|---|---|---|
| `--mc-teal` | `#0B4F4A` | Primary brand color |
| `--mc-teal-700` | `#147067` | Hover / secondary teal |
| `--mc-coral` | `#E8663D` | Accent / CTA color |
| `--mc-paper` | `#F4F7F6` | Page background |
| `--mc-white` | `#FFFFFF` | Card background |
| `--mc-ink` | `#12211F` | Primary text |
| `--mc-mint` | `#E3EFEB` | Light teal fill |
| `--mc-display` | Bricolage Grotesque | Heading font |
| `--mc-body` | Inter | Body font |
| `--mc-mono` | JetBrains Mono | Numbers, code |

---

## 📞 Contact & Support

| Channel | Details |
|---|---|
| **Email** | support@medclic.com |
| **Phone** | +91 12345-45678 |
| **Address** | Vallabh Vidyanagar, Anand, Gujarat — 388120 |

---

## 📄 License

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) for details.

---

<div align="center">

**© 2025 MedClic. All rights reserved.**

*Real-time clinic queues, since 2020.*

</div>
