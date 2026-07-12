const { initializeApp } = require("firebase/app");
const { getFirestore, collection, getDocs, query, where } = require("firebase/firestore");
const cfg = { apiKey:"AIzaSyBocRDPleTH-NjkyK3mEWE0Xh2e-KHx4Lg", authDomain:"medclic-6d6fd.firebaseapp.com", projectId:"medclic-6d6fd", storageBucket:"medclic-6d6fd.firebasestorage.app", messagingSenderId:"108354845582", appId:"1:108354845582:web:0ad7919a5ae4bf2739c2df" };
const db = getFirestore(initializeApp(cfg));
(async () => {
  const snap = await getDocs(query(collection(db, "doctors"), where("email","==","test.doctor@skylineclinic.com")));
  snap.forEach(d => console.log("clinicId:", d.data().clinicId, "| uid:", d.data().uid));
  process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
