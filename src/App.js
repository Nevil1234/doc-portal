import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { SpeedInsights } from "@vercel/speed-insights/react"
import Home from "./pages/Home/Home";
import Login from "./pages/Login/Login";
import Signup from "./pages/Signup/Signup";
import DoctorDashboard from "./pages/DoctorDashboard/DoctorDashboard";
import ClinicRegistration from "./pages/ClinicRegistration/ClinicRegistration"; // Import ClinicRegistration
import AdminDashboard from "./pages/AdminDashboard/AdminDashboard";
import PatientHistoryDashboard from "./pages/PatientHistoryDashboard/PatientHistoryDashboard";
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/clinic-registration" element={<ClinicRegistration />} /> {/* Add ClinicRegistration route */}
        <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/patient/:patientId" element={<PatientHistoryDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;