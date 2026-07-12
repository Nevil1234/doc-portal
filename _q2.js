const { initializeApp } = require("firebase/app");
const { getFirestore, collection, getDocs, query, where } = require("firebase/firestore");
const cfg = { apiKey:"AIzaSyBocRDPleTH-NjkyK3mEWE0Xh2e-KHx4Lg", authDomain:"medclic-6d6fd.firebaseapp.com", projectId:"medclic-6d6fd", storageBucket:"medclic-6d6fd.firebasestorage.app", messagingSenderId:"108354845582", appId:"1:108354845582:web:0ad7919a5ae4bf2739c2df" };
const db = getFirestore(initializeApp(cfg));
(async () => {
  const CID = "hTTJfnfndX5PuHPpEZEq";
  const appts = await getDocs(query(collection(db,"appointments"), where("clinicId","==",CID)));
  const users = await getDocs(query(collection(db,"users"), where("clinicId","==",CID)));
  console.log("appointments:", appts.size, "| seeded patients(users):", users.size);
  process.exit(0);
})().catch(e=>{console.error(e.message);process.exit(1);});
