// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage"; // Add this line

const firebaseConfig = {
    apiKey: "AIzaSyBocRDPleTH-NjkyK3mEWE0Xh2e-KHx4Lg",
    authDomain: "medclic-6d6fd.firebaseapp.com",
    projectId: "medclic-6d6fd",
    storageBucket: "medclic-6d6fd.firebasestorage.app",
    messagingSenderId: "108354845582",
    appId: "1:108354845582:web:0ad7919a5ae4bf2739c2df",
    measurementId: "G-0BC2F8HDRK",
  };

    
// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app); // Firestore database
const auth = getAuth(app);    // Firebase Authentication
export const storage = getStorage(app); // Add this line

export { db, auth };