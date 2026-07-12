/*
 * Seed sensible dummy data for the test clinic so the dashboards look alive.
 * Creates patients (users) + a realistic spread of appointments.
 * Run: node seed-dummy-data.js
 */
const { initializeApp } = require("firebase/app");
const {
  getFirestore, collection, doc, setDoc, addDoc, Timestamp, GeoPoint,
} = require("firebase/firestore");

const firebaseConfig = {
  apiKey: "AIzaSyBocRDPleTH-NjkyK3mEWE0Xh2e-KHx4Lg",
  authDomain: "medclic-6d6fd.firebaseapp.com",
  projectId: "medclic-6d6fd",
  storageBucket: "medclic-6d6fd.firebasestorage.app",
  messagingSenderId: "108354845582",
  appId: "1:108354845582:web:0ad7919a5ae4bf2739c2df",
};
const db = getFirestore(initializeApp(firebaseConfig));

const CLINIC_ID = "hTTJfnfndX5PuHPpEZEq";
const CLINIC_NAME = "Skyline Family Clinic (Test)";
const DOCTOR_UID = "CxkwCKXTYhQ7PnRD5o12X0YqArY2";

// pass a base date without Date.now dependency issues
const now = new Date();
const at = (dayOffset, hour, min = 0) => {
  const d = new Date(now);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, min, 0, 0);
  return d;
};

const patients = [
  { id: "pt_arjun_shah",   name: "Arjun Shah",     email: "arjun.shah@example.com",   phone: "+91 98250 11223", photoURL: "https://i.pravatar.cc/150?img=12", gender: "Male",   age: 34 },
  { id: "pt_meera_iyer",   name: "Meera Iyer",     email: "meera.iyer@example.com",   phone: "+91 98795 44556", photoURL: "https://i.pravatar.cc/150?img=45", gender: "Female", age: 29 },
  { id: "pt_rahul_verma",  name: "Rahul Verma",    email: "rahul.verma@example.com",  phone: "+91 90999 77881", photoURL: "https://i.pravatar.cc/150?img=33", gender: "Male",   age: 51 },
  { id: "pt_fatima_khan",  name: "Fatima Khan",    email: "fatima.khan@example.com",  phone: "+91 93107 22334", photoURL: "https://i.pravatar.cc/150?img=47", gender: "Female", age: 42 },
  { id: "pt_dev_patel",    name: "Dev Patel",      email: "dev.patel@example.com",    phone: "+91 99251 66778", photoURL: "https://i.pravatar.cc/150?img=15", gender: "Male",   age: 26 },
  { id: "pt_neha_reddy",   name: "Neha Reddy",     email: "neha.reddy@example.com",   phone: "+91 91088 33445", photoURL: "https://i.pravatar.cc/150?img=48", gender: "Female", age: 38 },
];

// status: pending (upcoming/today), completed (past, with notes), cancelled
const appointments = [
  // TODAY — pending, form the live queue
  { patient: "pt_arjun_shah",  when: at(0, 9, 30),  status: "pending", reason: "Chest tightness during exercise", queueNumber: 1, estimatedWaitTime: "0m" },
  { patient: "pt_meera_iyer",  when: at(0, 10, 0),  status: "pending", reason: "Follow-up on blood pressure",     queueNumber: 2, estimatedWaitTime: "15m" },
  { patient: "pt_dev_patel",   when: at(0, 10, 30), status: "pending", reason: "Palpitations, occasional",        queueNumber: 3, estimatedWaitTime: "30m" },
  // THIS WEEK — upcoming pending
  { patient: "pt_fatima_khan", when: at(1, 11, 0),  status: "pending", reason: "Routine cardiac check-up" },
  { patient: "pt_neha_reddy",  when: at(2, 15, 30), status: "pending", reason: "High cholesterol review" },
  { patient: "pt_rahul_verma", when: at(3, 12, 0),  status: "pending", reason: "Post-angioplasty follow-up" },
  // PAST — completed, with diagnosis + prescription
  { patient: "pt_rahul_verma", when: at(-7, 10, 0),  status: "completed", reason: "Shortness of breath",       diagnosis: "Stable angina",              prescription: "Metoprolol 25mg once daily; review in 2 weeks." },
  { patient: "pt_meera_iyer",  when: at(-5, 14, 0),  status: "completed", reason: "Elevated blood pressure",   diagnosis: "Stage 1 hypertension",       prescription: "Amlodipine 5mg once daily; reduce salt intake." },
  { patient: "pt_arjun_shah",  when: at(-3, 9, 0),   status: "completed", reason: "Annual heart screening",    diagnosis: "Normal ECG, no concerns",    prescription: "No medication. Maintain regular exercise." },
  { patient: "pt_fatima_khan", when: at(-10, 16, 0), status: "completed", reason: "Dizziness and fatigue",     diagnosis: "Mild anaemia",               prescription: "Iron supplements; recheck CBC in 4 weeks." },
  // CANCELLED
  { patient: "pt_dev_patel",   when: at(-2, 13, 0),  status: "cancelled", reason: "Rescheduled by patient" },
];

(async () => {
  try {
    // 1. Patients as users/{id} with clinicId so they show in the clinic
    for (const p of patients) {
      await setDoc(doc(db, "users", p.id), {
        name: p.name,
        email: p.email,
        phone: p.phone,
        photoURL: p.photoURL,
        gender: p.gender,
        age: p.age,
        clinicId: CLINIC_ID,
        clinicName: CLINIC_NAME,
        createdAt: new Date(),
      });
    }
    console.log(`✓ Seeded ${patients.length} patients`);

    // 2. Appointments
    let n = 0;
    for (const a of appointments) {
      const p = patients.find((x) => x.id === a.patient);
      await addDoc(collection(db, "appointments"), {
        clinicId: CLINIC_ID,
        clinicName: CLINIC_NAME,
        doctorId: DOCTOR_UID,
        patientId: a.patient,
        patientName: p.name,
        patientEmail: p.email,
        patientPhone: p.phone,
        appointmentDate: Timestamp.fromDate(a.when),
        status: a.status,
        reasonForVisit: a.reason,
        ...(a.queueNumber ? { queueNumber: a.queueNumber } : {}),
        ...(a.estimatedWaitTime ? { estimatedWaitTime: a.estimatedWaitTime } : {}),
        ...(a.diagnosis ? { diagnosis: a.diagnosis } : {}),
        ...(a.prescription ? { prescription: a.prescription } : {}),
        createdAt: new Date(),
      });
      n++;
    }
    console.log(`✓ Seeded ${n} appointments (today/upcoming/completed/cancelled)`);
    console.log("\nDone. Reload the doctor dashboard to see live data.");
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err.code || "", err.message);
    process.exit(1);
  }
})();
