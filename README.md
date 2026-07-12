# MedClic — Doctor & Clinic Portal

A React web app for real-time clinic queue management. Doctors control their live patient queue, admins manage the clinic roster, and patients see their position and wait time update in real time — no phone calls, no guessing.

Built for small-to-medium clinics, with Firebase for real-time sync and a Gemini-powered AI clinical assistant.

## Features

- **Live queue system** — Real-time patient queue with position tracking and auto-updating ETAs via Firebase RTDB
- **Doctor dashboard** — Call next patient, complete visits, toggle availability, view weekly calendar schedule
- **Admin dashboard** — Manage doctors, view all appointments, book walk-ins, control clinic settings
- **Patient history** — Full medical records with diagnosis timeline, prescriptions, and uploaded reports
- **AI clinical assistant** — Gemini-powered chatbot that surfaces context-aware insights from patient data
- **Calendar view** — Week/Month/Day appointment calendar (React Big Calendar)
- **Role-based auth** — Separate Doctor and Admin login flows backed by Firebase Authentication
- **Email notifications** — Auto-sends login credentials to new doctors and admins via EmailJS
- **Profile photos** — Doctor photo upload via Supabase Storage
- **Clinic registration** — Multi-step form with GPS location detection (OpenStreetMap reverse-geocoding)
- **Responsive design** — Works across desktop, tablet, and mobile

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | React 19 + React Router DOM 7 |
| Styling | Styled Components 6 + Material UI 6 |
| Database | Firebase Firestore (records) + Realtime Database (live queue) |
| Auth | Firebase Authentication (email/password) |
| Storage | Supabase Storage (doctor profile photos) |
| AI | Google Gemini (clinical assistant chatbot) |
| Email | EmailJS (credential delivery) |
| Calendar | React Big Calendar + date-fns |
| Deployment | Vercel |

## Getting Started

```bash
# Clone
git clone https://github.com/Nevil1234/doc-portal-app.git
cd doc-portal-app

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Fill in Firebase, Supabase, and Gemini keys (see below)

# Start the dev server
npm start
```

The app opens at [http://localhost:3000](http://localhost:3000).

### Seed test data

```bash
# Seed a test clinic with doctors and admins
node seed-test-clinic.js

# Seed dummy appointments and patient records
node seed-dummy-data.js
```

### Environment Variables

```env
# Firebase
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_DATABASE_URL=https://your_project-default-rtdb.firebaseio.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id

# Supabase
REACT_APP_SUPABASE_URL=https://your_project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google Gemini AI
REACT_APP_GEMINI_API_KEY=your_gemini_api_key
```

## Project Structure

```
src/
├── App.js                          # Root router (6 routes)
├── firebase.js                     # Firebase config (Firestore + Auth + RTDB)
├── supabase.js                     # Supabase client config
├── index.css                       # Global CSS design tokens (--mc-* variables)
├── components/
│   ├── AIChatbot.js                # Gemini-powered AI chat component
│   └── PatientInfoPage.js          # Patient info display component
├── pages/
│   ├── Home/
│   │   └── Home.js                 # Landing page with animated queue demo
│   ├── Login/
│   │   └── Login.js                # Role-based login (Doctor / Admin)
│   ├── ClinicRegistration/
│   │   └── ClinicRegistration.js   # Multi-step clinic + staff onboarding
│   ├── DoctorDashboard/
│   │   ├── DoctorDashboard.js      # Doctor workspace (queue, calendar, patients)
│   │   └── DoctorDashboard.css
│   ├── AdminDashboard/
│   │   ├── AdminDashboard.js       # Clinic admin panel (roster, bookings, settings)
│   │   └── AdminDashboard.css
│   └── PatientHistoryDashboard/
│       └── PatientHistoryDashboard.js  # Patient records + AI assistant
└── utils/
    └── helpers.js                  # Utilities (password generation, etc.)
```

## Firestore Data Model

**Firestore collections:**
- `clinics/` — name, email, phone, location, services, specialties, operatingHours, imageURL, rating
- `doctors/` — name, email, speciality, imageURL, clinicId, available, role
- `administrators/` — name, email, clinicId, clinicName, role

**Realtime Database:**
- `clinics/{clinicId}/appointments/{id}` — patientId, doctorId, dateTime, status, queueNumber, reasonForVisit, diagnosis, prescription

## How the Live Queue Works

1. Admin or doctor creates an appointment — stored in Firebase RTDB under `clinics/{clinicId}/appointments`
2. Queue numbers are calculated by sorting appointments by `dateTime`
3. Every connected client has an `onValue` listener — queue updates propagate instantly
4. Doctor marks a visit complete — next patient's queue number updates in real time
5. Estimated wait = `(queuePosition - 1) × 15 minutes`

## User Roles

| Role | Access | Route |
|------|--------|-------|
| Doctor | Own queue, calendar, patient history, profile | `/doctor-dashboard` |
| Clinic Admin | All doctors, all appointments, clinic settings | `/admin-dashboard` |

## Design System

| Token | Value | Usage |
|-------|-------|-------|
| `--mc-teal` | `#0B4F4A` | Primary brand |
| `--mc-coral` | `#E8663D` | Accent / CTA |
| `--mc-paper` | `#F4F7F6` | Page background |
| `--mc-display` | Bricolage Grotesque | Headings |
| `--mc-body` | Inter | Body text |
| `--mc-mono` | JetBrains Mono | Numbers, code |

## Screenshots

| Home | Home Hero | Login |
|------|-----------|-------|
| ![Home](./photos/01-home.png) | ![Hero](./photos/02-home-hero.png) | ![Login](./photos/03-login.png) |

| Registration | Registration (Filled) | Doctor Dashboard |
|--------------|----------------------|------------------|
| ![Registration](./photos/04-registration.png) | ![Filled](./photos/05-registration-filled.png) | ![Dashboard](./photos/06-doctor-dashboard.png) |

| Appointments | Patients | Doctor Profile |
|-------------|----------|----------------|
| ![Appointments](./photos/07-doctor-appointments.png) | ![Patients](./photos/08-doctor-patients.png) | ![Profile](./photos/09-doctor-profile.png) |

## Related

This portal shares a Firebase backend with the MedClic patient mobile app. Appointments booked from the patient app appear live in the doctor and admin dashboards.

## License

MIT
