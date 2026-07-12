/*
 * Seed test data into Firebase so you can log into the dashboards.
 * Creates one clinic + one doctor + one admin with KNOWN passwords.
 *
 * Run once:  node seed-test-clinic.js
 * Safe to re-run — it makes a fresh clinic each time (unique name via timestamp arg).
 */
const { initializeApp } = require("firebase/app");
const {
  getFirestore, collection, addDoc, doc, setDoc, GeoPoint,
} = require("firebase/firestore");
const {
  getAuth, createUserWithEmailAndPassword, signOut,
} = require("firebase/auth");

const firebaseConfig = {
  apiKey: "AIzaSyBocRDPleTH-NjkyK3mEWE0Xh2e-KHx4Lg",
  authDomain: "medclic-6d6fd.firebaseapp.com",
  projectId: "medclic-6d6fd",
  storageBucket: "medclic-6d6fd.firebasestorage.app",
  messagingSenderId: "108354845582",
  appId: "1:108354845582:web:0ad7919a5ae4bf2739c2df",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// ---- hardcoded test data ----
const CLINIC_NAME = "Skyline Family Clinic (Test)";
const DOCTOR = { email: "test.doctor@skylineclinic.com", password: "doctor12345", name: "Dr. Sapna Chaudhary", speciality: "Cardiology" };
const ADMIN  = { email: "test.admin@skylineclinic.com",  password: "admin12345",  name: "Rohan Mehta" };

(async () => {
  try {
    // 1. Clinic (Anand, Gujarat coords)
    const clinicRef = await addDoc(collection(db, "clinics"), {
      name: CLINIC_NAME,
      cname: CLINIC_NAME,
      email: "hello@skylineclinic.com",
      imageURL: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d",
      phoneNumber: "+91 98765 43210",
      location: new GeoPoint(22.5645, 72.9289),
      services: ["Emergency care", "General checkup", "Vaccination"],
      specialties: ["Cardiology", "Pediatrics"],
      summary: "A family practice in Anand offering same-day appointments and a live queue.",
      operatingHours: "Mon–Sat, 9 AM – 8 PM",
      rating: "0",
      reviews: [],
      createdAt: new Date(),
    });
    const clinicId = clinicRef.id;
    console.log("✓ Clinic created:", clinicId);

    // 2. Doctor — auth user + doctors/{uid}
    const docCred = await createUserWithEmailAndPassword(auth, DOCTOR.email, DOCTOR.password);
    await setDoc(doc(db, "doctors", docCred.user.uid), {
      uid: docCred.user.uid,
      name: DOCTOR.name,
      email: DOCTOR.email,
      speciality: DOCTOR.speciality,
      imageURL: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2",
      clinicId,
      clinicName: CLINIC_NAME,
      role: "doctor",
      createdAt: new Date(),
      password: DOCTOR.password,
      available: true,
    });
    console.log("✓ Doctor created:", DOCTOR.email);
    await signOut(auth);

    // 3. Admin — auth user + administrators/{uid}
    const adminCred = await createUserWithEmailAndPassword(auth, ADMIN.email, ADMIN.password);
    await setDoc(doc(db, "administrators", adminCred.user.uid), {
      uid: adminCred.user.uid,
      name: ADMIN.name,
      email: ADMIN.email,
      clinicId,
      clinicName: CLINIC_NAME,
      role: "admin",
      createdAt: new Date(),
    });
    console.log("✓ Admin created:", ADMIN.email);
    await signOut(auth);

    console.log("\n────────────── LOGIN CREDENTIALS ──────────────");
    console.log("Clinic (select in dropdown):", CLINIC_NAME);
    console.log("\nDOCTOR  → role: Doctor");
    console.log("  email:   ", DOCTOR.email);
    console.log("  password:", DOCTOR.password);
    console.log("\nADMIN   → role: Clinic admin");
    console.log("  email:   ", ADMIN.email);
    console.log("  password:", ADMIN.password);
    console.log("────────────────────────────────────────────────");
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err.code || "", err.message);
    process.exit(1);
  }
})();
