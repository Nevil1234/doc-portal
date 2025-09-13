import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../../firebase";
import emailjs from "emailjs-com";
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  getDocs,
  query,
  where,
  addDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { getDatabase, ref, onValue, get, update as dbUpdate } from "firebase/database";
import { onAuthStateChanged, createUserWithEmailAndPassword } from "firebase/auth";

// Initialize database reference to be used throughout the file
import { styled, createGlobalStyle } from "styled-components";

// Initialize database reference
import {
  FaSignOutAlt,
  FaUser,
  FaCalendarAlt,
  FaChartLine,
  FaStethoscope,
  FaTimesCircle,
  FaCheckCircle,
  FaClock,
  FaPhone,
  FaHospital,
  FaUserMd,
} from "react-icons/fa";
import { Modal, Button } from "@mui/material";
import Switch from '@mui/material/Switch';
import { createTheme, ThemeProvider } from "@mui/material/styles";
import format from "date-fns/format";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { generatePassword } from "../../utils/helpers"; // Import generatePassword

// Initialize EmailJS
emailjs.init("4jbwcnyLtvdC7_OMP");
const database = getDatabase();

// Helper function to safely format dates
const safeFormatDate = (dateValue, formatString) => {
  try {
    // Handle if dateValue is a string
    const dateObj = dateValue instanceof Date ? dateValue : new Date(dateValue);
    
    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      return "Invalid date";
    }
    
    return format(dateObj, formatString);
  } catch (error) {
    console.error("Date formatting error:", error);
    return "Invalid date";
  }
};

// Helper function to estimate the actual appointment time based on queue position
const calculateEstimatedAppointmentTime = (scheduledDateTime, queuePosition) => {
  if (!scheduledDateTime || !(scheduledDateTime instanceof Date) || isNaN(scheduledDateTime.getTime())) {
    return null;
  }
  
  // Each appointment is estimated to take 15 minutes
  // If queue position is 1, no delay
  // If queue position is > 1, add delay based on position
  const delayMinutes = (queuePosition - 1) * 15;
  
  if (delayMinutes <= 0) {
    return scheduledDateTime; // No delay
  }
  
  // Create a new date to avoid modifying the original
  const estimatedTime = new Date(scheduledDateTime);
  estimatedTime.setMinutes(estimatedTime.getMinutes() + delayMinutes);
  
  return estimatedTime;
};

// Helper function to calculate queue number for a new appointment
const calculateQueueNumber = async (clinicId, doctorId, appointmentDateTime) => {
  try {
    // Get queue positions directly from realtime database
    const clinicAppointmentsRef = ref(database, `clinics/${clinicId}/appointments`);
    const appointmentsSnapshot = await get(clinicAppointmentsRef);
    
    if (!appointmentsSnapshot.exists()) return 1;

    // Get all pending appointments for this doctor and sort them by dateTime
    const doctorPendingAppointments = [];
    
    appointmentsSnapshot.forEach(childSnapshot => {
      const appointment = childSnapshot.val();
      
      if (appointment && 
          appointment.status === "pending" && 
          appointment.doctorId === doctorId) {
        
        // Handle various date formats consistently
        let appointmentDate;
        try {
          if (appointment.dateTime) {
            appointmentDate = typeof appointment.dateTime === 'number' 
              ? new Date(appointment.dateTime)
              : new Date(appointment.dateTime);
            
            // Validate the date
            if (isNaN(appointmentDate.getTime())) {
              appointmentDate = new Date(0);
            }
          } else {
            appointmentDate = new Date(0);
          }
        } catch (error) {
          console.error("Error parsing date:", error);
          appointmentDate = new Date(0);
        }
        
        doctorPendingAppointments.push({
          ...appointment,
          id: childSnapshot.key,
          dateTime: appointmentDate,
          createdAt: appointment.createdAt || Date.now()
        });
      }
    });
    
    // Sort by appointment date first, then by creation time
    doctorPendingAppointments.sort((a, b) => {
      const timeA = a.dateTime.getTime();
      const timeB = b.dateTime.getTime();
      
      if (timeA !== timeB) return timeA - timeB;
      return (a.createdAt || 0) - (b.createdAt || 0);
    });
    
    // Find insert position for new appointment
    let insertPosition = 0;
    while (insertPosition < doctorPendingAppointments.length && 
           doctorPendingAppointments[insertPosition].dateTime < appointmentDateTime) {
      insertPosition++;
    }
    
    // Update queue numbers for affected appointments
    const updates = {};
    for (let i = insertPosition; i < doctorPendingAppointments.length; i++) {
      const appointment = doctorPendingAppointments[i];
      const newQueueNum = i + 2; // +2 because we're inserting a new one
      const estimatedWaitMinutes = (newQueueNum - 1) * 15;
      const updatedEstimatedWaitTime = estimatedWaitMinutes > 0 
        ? `${Math.floor(estimatedWaitMinutes / 60)}h ${estimatedWaitMinutes % 60}m`
        : 'No wait';
      
      updates[`${appointment.id}/queueNumber`] = newQueueNum;
      updates[`${appointment.id}/estimatedWaitTime`] = updatedEstimatedWaitTime;
    }
    
    // Apply updates if any
    if (Object.keys(updates).length > 0) {
      await dbUpdate(clinicAppointmentsRef, updates);
    }
    
    return insertPosition + 1; // Return the calculated queue position
  } catch (error) {
    console.error("Error calculating queue number:", error);
    return 1; // Fallback to first position in queue
  }
};

// Design Constants
const PrimaryColor = "#2563eb";
const SecondaryColor = "#3b82f6";
const AccentColor = "#10b981";
const WarningColor = "#ef4444";

// Styled Components (reused from doctor dashboard with additions)
const GlobalStyle = createGlobalStyle`
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  }
  body {
    background: #f8fafc;
    color: #1e293b;
  }
`;

const DashboardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding: 1rem 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
`;

const ClinicStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  background: ${({ isOpen }) => (isOpen ? "#f0fdf4" : "#fef2f2")};
  border: 1px solid ${({ isOpen }) => (isOpen ? "#86efac" : "#fca5a5")};
  
  span {
    color: ${({ isOpen }) => (isOpen ? "#16a34a" : "#dc2626")};
    font-weight: 600;
  }
`;

const DashboardContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background: #f8fafc;
`;

const Sidebar = styled.div`
  width: 280px;
  background: #ffffff;
  padding: 2rem 1.5rem;
  border-right: 1px solid #e2e8f0;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.05);
`;

const MainContent = styled.div`
  flex: 1;
  padding: 2rem;
  background: #f8fafc;
`;

const NavItem = styled.div`
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  margin: 0.25rem 0;
  border-radius: 8px;
  cursor: pointer;
  background: ${({ active }) => (active ? "#f1f5ff" : "transparent")};
  color: ${({ active }) => (active ? PrimaryColor : "#64748b")};
  transition: all 0.2s ease;

  &:hover {
    background: #f8fafc;
  }

  svg {
    width: 20px;
    height: 20px;
    margin-right: 1rem;
    color: ${({ active }) => (active ? PrimaryColor : "#94a3b8")};
  }
`;

const ProfileHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
`;

const ProfileImage = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  margin-right: 1.5rem;
  background: #f1f5ff;
  overflow: hidden;
  position: relative;
  cursor: pointer;
  transition: transform 0.2s ease;

  &:hover {
    transform: scale(1.05);
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .upload-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.2s ease;

    &:hover {
      opacity: 1;
    }
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }

  h3 {
    font-size: 0.95rem;
    color: #64748b;
    margin-bottom: 0.5rem;
  }

  p {
    font-size: 1.5rem;
    font-weight: 600;
    color: #1e293b;
  }
`;

const AppointmentList = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
`;

const AppointmentItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
  transition: background 0.2s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: #f8fafc;
  }
`;

const StatusBadge = styled.span`
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
  background: ${({ status }) =>
    status === "confirmed"
      ? "#e8f5e9"
      : status === "pending"
      ? "#fff3e0"
      : "#ffebee"};
  color: ${({ status }) =>
    status === "confirmed"
      ? "#2e7d32"
      : status === "pending"
      ? "#ef6c00"
      : "#c62828"};
`;

const ModernButton = styled.button`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  background: ${PrimaryColor};
  color: white;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;

  &:hover {
    background: ${SecondaryColor};
    transform: translateY(-1px);
  }

  &:disabled {
    background: #94a3b8;
    cursor: not-allowed;
  }
`;

const PatientMeta = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
  font-size: 0.9rem;
  color: #64748b;

  span {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
`;

const PatientAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #f1f5ff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  svg {
    color: ${PrimaryColor};
  }
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;

  label {
    display: block;
    margin-bottom: 0.5rem;
    color: #475569;
    font-weight: 500;
  }

  input,
  textarea,
  select {
    width: 100%;
    padding: 0.875rem;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 1rem;
    transition: border-color 0.2s ease;

    &:focus {
      outline: none;
      border-color: ${PrimaryColor};
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }
  }

  textarea {
    min-height: 120px;
    resize: vertical;
  }
`;

const DoctorCard = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  margin-bottom: 1.5rem;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 1.5rem;

  &:hover {
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  }
`;

const DoctorAvatar = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #f1f5ff;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  svg {
    color: ${PrimaryColor};
    font-size: 2rem;
  }
`;

const DoctorInfo = styled.div`
  flex: 1;

  h3 {
    margin-bottom: 0.5rem;
    color: #1e293b;
  }

  p {
    color: #64748b;
    margin-bottom: 0.5rem;
  }
`;

const DoctorStats = styled.div`
  display: flex;
  gap: 1.5rem;

  div {
    text-align: center;

    h4 {
      color: #64748b;
      font-size: 0.9rem;
      margin-bottom: 0.25rem;
    }

    p {
      font-weight: 600;
      color: #1e293b;
    }
  }
`;

const LoadingSpinner = () => (
  <div className="loading-container">
    <div className="spinner" />
    <p>Loading admin dashboard...</p>
    <style>{`
      .loading-container {
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100vh;
        flex-direction: column;
        background: #f8fafc;
      }
      .spinner {
        width: 50px;
        height: 50px;
        border: 5px solid #e2e8f0;
        border-top-color: ${PrimaryColor};
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-bottom: 1rem;
      }
      @keyframes spin { to { transform: rotate(360deg); } }
    `}</style>
  </div>
);

const ErrorScreen = ({ message = "Admin Profile Not Found", onReturn }) => (
  <div className="error-container">
    <FaTimesCircle className="error-icon" />
    <h2>{message}</h2>
    <p>Please ensure you're logged in correctly.</p>
    <ModernButton onClick={onReturn}>
      <FaSignOutAlt /> Return to Login
    </ModernButton>
    <style>{`
      .error-container {
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100vh;
        flex-direction: column;
        padding: 2rem;
        text-align: center;
      }
      .error-icon {
        font-size: 3rem;
        color: #ef4444;
        margin-bottom: 1rem;
      }
    `}</style>
  </div>
);

const FeedbackMessage = styled.div`
  margin-top: 1rem;
  padding: 0.75rem 1.25rem;
  border-radius: 8px;
  font-weight: 500;
  font-size: 1rem;
  background: ${({ type }) => type === "success" ? "#dcfce7" : "#fee2e2"};
  color: ${({ type }) => type === "success" ? "#16a34a" : "#dc2626"};
  border: 1px solid ${({ type }) => type === "success" ? "#86efac" : "#fca5a5"};
  transition: all 0.2s;
`;

const AdminDashboard = () => {
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [clinicData, setClinicData] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showAddDoctorModal, setShowAddDoctorModal] = useState(false);
  const [newDoctor, setNewDoctor] = useState({
    name: "",
    email: "",
    speciality: "",
    phone: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [appointmentFilter, setAppointmentFilter] = useState("pending");
  const [searchTerm, setSearchTerm] = useState("");// Add search term state
  const [editableClinicDetails, setEditableClinicDetails] = useState(null); // Added for clinic settings
  const [feedback, setFeedback] = useState({ message: "", type: "" }); // For inline feedback
  const [showNewAppointmentModal, setShowNewAppointmentModal] = useState(false);
  const [newAppointment, setNewAppointment] = useState({
    patientName: "",
    patientEmail: "",
    patientPhone: "",
    symptoms: "",
    doctorId: "",
    date: "",
    time: ""
  });
  const navigate = useNavigate();
  const database = getDatabase();

  useEffect(() => {
    let unsubscribeAppointmentsListener = null;

    const setupData = async (user) => {
      try {
        // Get admin data
        const adminDoc = await getDoc(doc(db, "administrators", user.uid));
        if (!adminDoc.exists()) {
          throw new Error("Admin profile not found");
        }

        const adminData = adminDoc.data();
        setCurrentAdmin(adminData);

        // Get clinic data
        const clinicDoc = await getDoc(doc(db, "clinics", adminData.clinicId));
        if (!clinicDoc.exists()) {
          throw new Error("Clinic not found");
        }

        const fetchedClinicInfo = clinicDoc.data();
        setClinicData({ 
          id: adminData.clinicId, 
          ...fetchedClinicInfo 
        });

        // Get doctors for this clinic
        const doctorsQuerySnap = await getDocs(
          query(collection(db, "doctors"), where("clinicId", "==", adminData.clinicId))
        );
        const doctorsData = doctorsQuerySnap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setDoctors(doctorsData);

        // Setup realtime listener for appointments
        const appointmentsRef = ref(
          database,
          `clinics/${adminData.clinicId}/appointments`
        );

        unsubscribeAppointmentsListener = onValue(
          appointmentsRef,
          async (snapshot) => {
            if (!snapshot.exists()) {
              setAppointments([]);
              return;
            }            // Clear any duplicate tracking
            const processedAppointments = new Map();
            const apps = [];
            
            snapshot.forEach((child) => {
              const id = child.key;
              
              // Skip if we've already processed this appointment (prevents duplicates)
              if (processedAppointments.has(id)) {
                return;
              }
              
              const rawApp = child.val(); // Raw data from RTDB
              
              // Skip undefined or malformed appointments
              if (!rawApp || typeof rawApp !== 'object') {
                return;
              }
              
              // Mark this appointment as processed to prevent duplicates
              processedAppointments.set(id, true);
              
              // Parse the dateTime from timestamp
              let parsedDateTime = null;
              try {
                // Look for dateTime in various formats
                const timestamp = rawApp.dateTime || rawApp.appointmentDate || rawApp.date;
                if (timestamp) {
                  // Handle both numeric timestamps and string dates
                  parsedDateTime = typeof timestamp === 'number' 
                    ? new Date(timestamp)
                    : new Date(timestamp);
                    
                  // Validate the date
                  if (isNaN(parsedDateTime.getTime())) {
                    console.warn(`Invalid date for appointment ${id}:`, timestamp);
                    parsedDateTime = null;
                  }
                }
                
                // Ensure consistency with PatientHistoryDashboard and DoctorDashboard
                // If both queueNumber and estimatedWaitTime are missing, try to calculate them
                if (rawApp.status === 'pending' && 
                    rawApp.doctorId && 
                    (typeof rawApp.queueNumber !== 'number' || !rawApp.estimatedWaitTime) &&
                    parsedDateTime) {
                  
                  // We'll keep the default to avoid uncoordinated queue updates
                  // The full queue update will happen via updateQueuePositions() separately
                  console.log(`Appointment ${id} missing queue data - will be updated by queue refresh`);
                }
              } catch (error) {
                console.error(`Error parsing date for appointment ${id}:`, error);
              }
              
                // Create a clean appointment object with all required fields
              const cleanAppointment = {
                // Base ID and clinic information
                id,
                clinicId: rawApp.clinicId || adminData.clinicId,
                clinicName: rawApp.clinicName || fetchedClinicInfo?.name || "Unknown Clinic",
                
                // Patient information
                patientId: rawApp.patientId,
                patientName: rawApp.patientName || "Walk-in Patient",
                patientEmail: rawApp.patientEmail,
                patientPhone: rawApp.patientPhone,
                
                // Doctor information
                doctorId: rawApp.doctorId,
                
                // Appointment core data
                dateTime: parsedDateTime,
                status: rawApp.status || "pending",
                reasonForVisit: rawApp.reasonForVisit || rawApp.symptoms || "",
                
                // Queue information - ensuring numeric queue numbers
                queueNumber: typeof rawApp.queueNumber === 'number' ? 
                  rawApp.queueNumber : 
                  (rawApp.queueNumber ? parseInt(rawApp.queueNumber, 10) || null : null),
                estimatedWaitTime: rawApp.estimatedWaitTime || "Unknown",
                
                // Timestamps - consistent date handling
                createdAt: rawApp.createdAt ? new Date(rawApp.createdAt) : null,
                lastUpdated: rawApp.lastUpdated ? new Date(rawApp.lastUpdated) : null,
                completedAt: rawApp.completedAt ? new Date(rawApp.completedAt) : null,
                
                // Add any remaining fields from the raw data
                ...rawApp
              };
              
              apps.push(cleanAppointment);
            });

            const appointmentsWithPatientData = await Promise.all(
              apps.map(async (app) => {
                if (!app.patientId) return app;
                try {
                  const patientSnap = await getDoc(doc(db, "users", app.patientId));
                  return {
                    ...app,
                    patientData: patientSnap.exists() ? patientSnap.data() : null,
                  };
                } catch (fetchError) {
                  console.error("Error fetching patient:", fetchError);
                  return app;
                }
              })
            );

            const appointmentsWithDetails = appointmentsWithPatientData.map(app => {
              const doctorDetails = doctorsData.find(d => d.id === app.doctorId);
              return {
                ...app,
                doctorData: doctorDetails || null,
              };
            });

            setAppointments(appointmentsWithDetails);
          },
          (dbError) => {
            console.error("Database error:", dbError);
            setError("Failed to load appointments: " + dbError.message);
          }
        );

        setLoading(false);
      } catch (err) {
        console.error("Error fetching initial admin data:", err);
        setError(err.message);
        setLoading(false);
      }
    };

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setupData(user);
      } else {
        setCurrentAdmin(null);
        setClinicData(null);
        setDoctors([]);
        setAppointments([]);
        setLoading(false);
        navigate("/login");
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeAppointmentsListener) {
        unsubscribeAppointmentsListener();
      }
    };
  }, [navigate, database]);

  useEffect(() => {
    if (clinicData) {
      setEditableClinicDetails({
        phoneNumber: typeof clinicData.phoneNumber === "string" ? clinicData.phoneNumber : "",
        operatingHours: typeof clinicData.operatingHours === "string" ? clinicData.operatingHours : "Everyday 9AM - 6PM",
        isOpen: typeof clinicData.isOpen === 'boolean' ? clinicData.isOpen : true,
      });
    } else {
      setEditableClinicDetails(null);
    }
  }, [clinicData]);

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      // In a real app, you would:
      // 1. Create auth account for doctor
      // 2. Add doctor to Firestore
      // 3. Send invitation email
      
      // For demo, we'll just add to Firestore
      const doctorRef = await addDoc(collection(db, "doctors"), {
        ...newDoctor,
        clinicId: currentAdmin.clinicId,
        createdAt: new Date(),
        available: true,
      });

      setDoctors([...doctors, { id: doctorRef.id, ...newDoctor }]);
      setShowAddDoctorModal(false);
      setNewDoctor({
        name: "",
        email: "",
        speciality: "",
        phone: "",
      });
      setFeedback({ message: "Doctor added successfully!", type: "success" });
    } catch (error) {
      console.error("Error adding doctor:", error);
      setFeedback({ message: "Failed to add doctor: " + error.message, type: "error" });
    }
  };
  // Helper function to update queue positions
  const updateQueuePositions = async (clinicId, doctorId) => {
    try {
      console.log("Updating queue positions for doctor", doctorId);
      
      // Get all pending appointments for the doctor
      const appointmentsRef = ref(database, `clinics/${clinicId}/appointments`);
      const snapshot = await get(appointmentsRef);
      
      if (!snapshot.exists()) {
        console.log("No appointments found to update queue");
        return;
      }
      
      // Filter to only get pending appointments for this doctor
      const pendingAppointments = [];
      snapshot.forEach((child) => {
        const app = child.val();
        if (app.status === "pending" && app.doctorId === doctorId) {
          pendingAppointments.push({
            id: child.key,
            ...app,
            dateTime: app.dateTime ? new Date(app.dateTime) : null
          });
        }
      });
        // Ensure all date objects are properly converted for comparison
      const normalizedPendingAppointments = pendingAppointments.map(app => {
        // Convert dateTime to Date if it's a timestamp or string date
        if (app.dateTime && !(app.dateTime instanceof Date)) {
          app.dateTime = new Date(app.dateTime);
        }
        return app;
      });
      
      // Sort by appointment date (soonest first), then by creation time
      normalizedPendingAppointments.sort((a, b) => {
        const dateA = a.dateTime instanceof Date && !isNaN(a.dateTime.getTime()) ? a.dateTime : null;
        const dateB = b.dateTime instanceof Date && !isNaN(b.dateTime.getTime()) ? b.dateTime : null;
        
        // If both dates are valid, compare them
        if (dateA && dateB) {
          if (dateA.getTime() === dateB.getTime()) {
            // If dates are equal, sort by createdAt time
            return (a.createdAt || 0) - (b.createdAt || 0);
          }
          return dateA - dateB; // Sort by date
        } 
        // Handle cases with one or both dates missing
        else if (dateA) {
          return -1; // A has date, B doesn't, so A comes first
        } else if (dateB) {
          return 1;  // B has date, A doesn't, so B comes first
        }
        // Neither has a date, sort by creation time
        return (a.createdAt || 0) - (b.createdAt || 0);
      });
      
      // Update queue numbers and estimated wait times
      const updates = {};
      normalizedPendingAppointments.forEach((appointment, index) => {
        const queueNumber = index + 1;
        const estimatedWaitMinutes = (queueNumber - 1) * 15;
        const estimatedWaitTime = estimatedWaitMinutes > 0 
          ? `${Math.floor(estimatedWaitMinutes / 60)}h ${estimatedWaitMinutes % 60}m`
          : 'No wait';
        
        updates[`${appointment.id}/queueNumber`] = queueNumber;
        updates[`${appointment.id}/estimatedWaitTime`] = estimatedWaitTime;
      });
      
      // Apply updates if we have any
      if (Object.keys(updates).length > 0) {
        await dbUpdate(appointmentsRef, updates);
        console.log(`Updated ${Object.keys(updates).length} appointments' queue positions`);
      }
    } catch (error) {
      console.error("Error updating queue positions:", error);
    }
  };

  const handleAppointmentUpdate = async (
    appointmentId,
    newStatus,
    reason = ""
  ) => {
    try {
      const appointment = appointments.find((a) => a.id === appointmentId);
      if (!appointment?.clinicId) return;

      const updates = {
        status: newStatus,
        updatedAt: Date.now(),
        ...(newStatus === "cancelled" && { cancellationReason: reason }),
      };

      // Update Realtime DB
      await dbUpdate(
        ref(
          database,
          `clinics/${appointment.clinicId}/appointments/${appointmentId}`
        ),
        updates
      );
      
      // If appointment status changes to completed or cancelled,
      // we should update the queue numbers of remaining pending appointments
      if (newStatus === "completed" || newStatus === "cancelled") {
        await updateQueuePositions(appointment.clinicId, appointment.doctorId);
      }

      // Update Firestore if appointment exists there
      if (appointment.patientId) {
        try {
          const appointmentRef = doc(db, "appointments", appointmentId);
          const appointmentDoc = await getDoc(appointmentRef);

          if (appointmentDoc.exists()) {
            await updateDoc(appointmentRef, {
              status: newStatus,
              updatedAt: new Date(),
              ...(newStatus === "cancelled" && { cancellationReason: reason }),
            });
          }
        } catch (firestoreError) {
          console.error("Error updating Firestore:", firestoreError);
        }
      }

      // Update state
      if (newStatus === "cancelled") {
        setAppointments((prev) => prev.filter((a) => a.id !== appointmentId));
        setFeedback({ message: "Appointment cancelled successfully", type: "success" });
      } else {
        setAppointments((prev) =>
          prev.map((a) => (a.id === appointmentId ? { ...a, ...updates } : a))
        );
        setFeedback({ message: "Appointment status updated", type: "success" });
      }
    } catch (error) {
      console.error("Update error:", error);
      setFeedback({ message: "Failed to update appointment: " + error.message, type: "error" });
    }
  };
  const filterAppointments = () => {
    let filtered = appointments;
    
    // Filter by doctor if selected
    if (selectedDoctor) {
      filtered = filtered.filter(a => a.doctorId === selectedDoctor.id);
    }
    
    // Filter by search term for patient name
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(a => {
        const patientName = (a.patientData?.name || a.patientName || '').toLowerCase();
        return patientName.includes(term);
      });
    }
    
    // Filter by status based on selected tab
    switch (appointmentFilter) {
      case "pending":
        return filtered.filter(a => a.status === "pending" || a.status === "ongoing");
      case "completed":
        return filtered.filter(a => a.status === "completed");
      case "cancelled":
        return filtered.filter(a => a.status === "cancelled");
      default:
        return filtered;
    }
  };

  const handleClinicInputChange = (e) => {
    const { name, value } = e.target;
    setEditableClinicDetails(prev => ({ 
      ...prev, 
      [name]: value 
    }));
    setFeedback({ message: "", type: "" }); // Clear feedback on input change
  };

  const handleClinicOpenToggle = () => {
    setEditableClinicDetails(prev => ({ ...prev, isOpen: !prev.isOpen }));
    setFeedback({ message: "", type: "" }); // Clear feedback on toggle
  };

  const handleSaveClinicSettings = async () => {
    if (!clinicData || !clinicData.id || !editableClinicDetails) {
      setFeedback({ message: "Clinic data not loaded correctly. Cannot save.", type: "error" });
      return;
    }
    try {
      const clinicDocRef = doc(db, "clinics", clinicData.id);
      await updateDoc(clinicDocRef, {
        phoneNumber: editableClinicDetails.phoneNumber,
        operatingHours: editableClinicDetails.operatingHours,
        isOpen: editableClinicDetails.isOpen,
        updatedAt: serverTimestamp(), // Use serverTimestamp for consistency
      });
      // Update main clinicData state to reflect saved changes immediately
      setClinicData(prev => ({
        ...prev,
        phoneNumber: editableClinicDetails.phoneNumber,
        operatingHours: editableClinicDetails.operatingHours,
        isOpen: editableClinicDetails.isOpen,
      }));
      setFeedback({ message: "Clinic settings updated!", type: "success" });
    } catch (error) {
      console.error("Error updating clinic settings:", error);
      setFeedback({ message: "Failed to update clinic settings. Please try again.", type: "error" });
    }
  };

  const handleSignOut = async () => {
    try {
      await auth.signOut();
      navigate("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };  const handleCreateAppointment = async (e) => {
    e.preventDefault();

    // Add check for loading state
    if (loading) return;
    
    // Validate required fields and admin state
    if (!auth.currentUser) {
      setFeedback({
        message: "Your login session has expired. Please log in again.",
        type: "error"
      });
      navigate("/login");
      return;
    }

    if (!currentAdmin || !clinicData) {      setFeedback({
        message: "Admin data not loaded. Please wait...",
        type: "error"
      });
      return;
    }
    
    const requiredFields = ['patientName', 'patientEmail', 'doctorId', 'date', 'time'];
    const missingFields = requiredFields.filter(field => !newAppointment[field]);
    if (missingFields.length > 0) {
      setFeedback({
        message: `Please fill in all required fields: ${missingFields.join(', ')}`,
        type: "error"
      });
      return;
    }

    setLoading(true);
    
    try {
      // Ensure we have the admin info and clinic info
      if (!currentAdmin || !clinicData) {
        throw new Error("Missing admin or clinic information");
      }

      // Check for existing patient
      const q = query(
        collection(db, 'users'),
        where('email', '==', newAppointment.patientEmail)
      );
      const userSnapshot = await getDocs(q);
      
      // Handle user account
      let userId;
      let isNewUser = false;
      let password = '';

      if (userSnapshot.empty) {
        // Create new patient account
        isNewUser = true;
        password = generatePassword();
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          newAppointment.patientEmail,
          password
        );
        userId = userCredential.user.uid;
        
        // Create patient profile
        await setDoc(doc(db, 'users', userId), {
          name: newAppointment.patientName,
          email: newAppointment.patientEmail,
          phone: newAppointment.patientPhone,
          clinicId: currentAdmin.clinicId,
          role: 'patient',
          createdAt: serverTimestamp()
        });
      } else {
        // Use existing user ID
        userId = userSnapshot.docs[0].id;
      }

      // Create appointment with consistent date handling
      const appointmentDateTime = new Date(`${newAppointment.date}T${newAppointment.time}`);
      
      // Calculate queue position and wait time
      const queueNumber = await calculateQueueNumber(currentAdmin.clinicId, newAppointment.doctorId, appointmentDateTime);
      const estimatedWaitMinutes = (queueNumber - 1) * 15;
      const estimatedWaitTime = estimatedWaitMinutes > 0 
        ? `${Math.floor(estimatedWaitMinutes / 60)}h ${estimatedWaitMinutes % 60}m`
        : 'No wait';

      // Create appointment data with explicit data types
      const appointmentData = {
        patientId: userId,
        patientName: newAppointment.patientName,
        patientEmail: newAppointment.patientEmail,
        patientPhone: newAppointment.patientPhone,
        doctorId: newAppointment.doctorId,
        clinicId: currentAdmin.clinicId,
        clinicName: clinicData.name,
        reasonForVisit: newAppointment.symptoms,
        dateTime: appointmentDateTime,
        status: 'pending',
        queueNumber,
        estimatedWaitTime,
        createdAt: serverTimestamp(),
        lastUpdated: serverTimestamp()
      };
      
      // Save in Firestore
      const appointmentRef = await addDoc(collection(db, 'appointments'), appointmentData);

      // Save in Realtime Database for real-time updates
      const rtdbRef = ref(database, `clinics/${currentAdmin.clinicId}/appointments/${appointmentRef.id}`);
      
      // Convert Date objects to timestamps for RTDB
      const rtdbAppointmentData = {
        ...appointmentData,
        dateTime: appointmentDateTime.getTime(),
        createdAt: Date.now(),
        lastUpdated: Date.now(),
        id: appointmentRef.id,
      };

      await dbUpdate(rtdbRef, rtdbAppointmentData);

      // Send confirmation emails
      try {
        const selectedDoctor = doctors.find(d => d.id === newAppointment.doctorId);
        const emailTemplate = {
          to_email: newAppointment.patientEmail,
          user_name: newAppointment.patientName,
          clinic_name: clinicData.name,
          appointment_date: appointmentDateTime.toLocaleDateString(),
          appointment_time: appointmentDateTime.toLocaleTimeString(),
          queue_number: queueNumber,
          estimated_wait: estimatedWaitTime,
          doctor_name: selectedDoctor?.name || "Not specified",
          doctor_speciality: selectedDoctor?.speciality || "General",
          reason: newAppointment.symptoms,
          login_url: window.location.origin + "/login",
          clinic_phone: clinicData.phoneNumber || "Not specified",
          clinic_address: clinicData.address || "Not specified"
        };

        if (isNewUser) {
          await emailjs.send("service_b0xxvz7", "template_91nqzay", {
            ...emailTemplate,
            role: "patient",
            email: newAppointment.patientEmail,
            password
          });
        } else {
          await emailjs.send("service_b0xxvz7", "template_91nqzay", emailTemplate);
        }
      } catch (emailError) {
        console.error("Error sending email confirmation:", emailError);
        // Don't throw - email failure shouldn't block appointment creation
      }

      // Clean up form state
      setShowNewAppointmentModal(false);
      setNewAppointment({
        patientName: "",
        patientEmail: "",
        patientPhone: "",
        symptoms: "",
        doctorId: "",
        date: "",
        time: ""
      });

      // Show success message
      setFeedback({
        message: isNewUser 
          ? `Appointment booked for ${newAppointment.patientName}. Login credentials sent.`
          : `Appointment booked for ${newAppointment.patientName}`, 
        type: "success"
      });

    } catch (error) {
      console.error("Error creating appointment:", error);
      setFeedback({
        message: `Failed to create appointment: ${error.message}`,
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  // if (error || !currentAdmin)
  //   return <ErrorScreen message={error} onReturn={() => navigate("/login")} />;

  return (
    <>
      <GlobalStyle />
      <DashboardContainer>
        <Sidebar>
          <ProfileHeader>
            <ProfileImage>
              <img
                src={currentAdmin?.imageURL || "https://via.placeholder.com/80"}
                alt="Profile"
              />
            </ProfileImage>
            <div>
              <h3>{currentAdmin?.name}</h3>
              <p style={{ color: "#64748b" }}>Clinic Administrator</p>
            </div>
          </ProfileHeader>
          <NavItem
            active={activeTab === "dashboard"}
            onClick={() => setActiveTab("dashboard")}
          >
            <FaChartLine /> Dashboard
          </NavItem>
          <NavItem
            active={activeTab === "doctors"}
            onClick={() => setActiveTab("doctors")}
          >
            <FaUserMd /> Doctors
          </NavItem>
          <NavItem
            active={activeTab === "appointments"}
            onClick={() => setActiveTab("appointments")}
          >
            <FaCalendarAlt /> Appointments
          </NavItem>
          <NavItem
            active={activeTab === "clinic"}
            onClick={() => setActiveTab("clinic")}
          >
            <FaHospital /> Clinic Settings
          </NavItem>
          <NavItem onClick={handleSignOut}>
            <FaSignOutAlt /> Sign Out
          </NavItem>
        </Sidebar>

        <MainContent>
          <DashboardHeader>
            <h1 style={{ margin: 0 }}>
              {activeTab === "dashboard" ? "Dashboard Overview" : 
               activeTab === "doctors" ? "Doctor Management" :
               activeTab === "appointments" ? "Appointments" : 
               "Clinic Settings"}
            </h1>
            
            {clinicData && editableClinicDetails && (
              <div style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
                <ClinicStatus isOpen={editableClinicDetails.isOpen}>
                  <span>{editableClinicDetails.isOpen ? "OPEN" : "CLOSED"}</span>
                  <Switch
                    checked={editableClinicDetails.isOpen}
                    onChange={handleClinicOpenToggle}
                    color="primary"
                    sx={{
                      '& .MuiSwitch-thumb': {
                        backgroundColor: editableClinicDetails.isOpen ? "#16a34a" : "#dc2626"
                      },
                      '& .MuiSwitch-track': {
                        backgroundColor: editableClinicDetails.isOpen ? "#86efac" : "#fca5a5"
                      }
                    }}
                  />
                </ClinicStatus>
                
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <FaPhone style={{ color: PrimaryColor }} />
                  <span style={{ fontWeight: 500 }}>
                    {clinicData.phoneNumber || "No contact number"}
                  </span>
                </div>
              </div>
            )}
          </DashboardHeader>

          {activeTab === "dashboard" && (
            <div>
              {/* Dashboard title removed as it's now in DashboardHeader */}
              <StatsGrid>
                <StatCard>
                  <h3>Total Doctors</h3>
                  <p>{doctors.length}</p>
                </StatCard>
                <StatCard>
                  <h3>Today's Appointments</h3>
                  <p>                    {
                      appointments.filter(
                        (a) => {
                          // Safely check if date is for today
                          if (!a.dateTime || !(a.dateTime instanceof Date) || isNaN(a.dateTime.getTime())) {
                            return false;
                          }
                          return a.dateTime.toDateString() === new Date().toDateString();
                        }
                      ).length
                    }
                  </p>
                </StatCard>
                <StatCard>
                  <h3>Pending Appointments</h3>
                  <p>
                    {appointments.filter((a) => a.status === "pending").length}
                  </p>
                </StatCard>
                <StatCard>
                  <h3>Completed Appointments</h3>
                  <p>
                    {
                      appointments.filter((a) => a.status === "completed")
                        .length
                    }
                  </p>
                </StatCard>
              </StatsGrid>

              <div style={{ marginTop: "2rem" }}>
                <h2 style={{ marginBottom: "1rem" }}>Recent Appointments</h2>
                <AppointmentList>
                  {appointments.sort((a, b) => {
                      // Safely sort dates
                      const isValidDateA = a.dateTime instanceof Date && !isNaN(a.dateTime.getTime());
                      const isValidDateB = b.dateTime instanceof Date && !isNaN(b.dateTime.getTime());

                      // Check for completedAt timestamps for completed appointments
                      const completedAtA = a.status === "completed" && a.completedAt ? new Date(a.completedAt) : null;
                      const completedAtB = b.status === "completed" && b.completedAt ? new Date(b.completedAt) : null;
                      
                      // If both have valid dates, compare them
                      if (isValidDateA && isValidDateB) {
                        return b.dateTime - a.dateTime; // Normal comparison
                      } 
                      // If A has completedAt and B has dateTime
                      else if (completedAtA && isValidDateB) {
                        return completedAtA - b.dateTime;
                      } 
                      // If B has completedAt and A has dateTime
                      else if (isValidDateA && completedAtB) {
                        return a.dateTime - completedAtB;
                      }
                      // If both have completedAt
                      else if (completedAtA && completedAtB) {
                        return completedAtB - completedAtA; // Most recent completed first
                      }
                      // Handle cases where only one is valid
                      else if (isValidDateA || completedAtA) {
                        return -1; // A is valid, B is invalid, A comes first
                      } else if (isValidDateB || completedAtB) {
                        return 1;  // B is valid, A is invalid, B comes first
                      } else {
                        return 0;  // Both invalid, leave order unchanged
                      }
                    })
                    .slice(0, 5)
                    .map((appointment) => (
                      <AppointmentItem key={appointment.id}>
                        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                          <PatientAvatar>
                            {appointment.patientData?.photoURL ? (
                              <img
                                src={appointment.patientData.photoURL}
                                alt={appointment.patientData.name}
                              />
                            ) : (
                              <FaUser />
                            )}
                          </PatientAvatar>
                          <div>
                            <h4>
                              {appointment.patientData?.name ||
                                appointment.patientName ||
                                "Unknown Patient"}
                            </h4>
                            <p style={{ margin: "0.25rem 0", color: "#64748b" }}>
                              <FaClock style={{ marginRight: "4px" }} />
                              {safeFormatDate(appointment.dateTime, "EEEE, MMM d • h:mm a")}
                            </p>                            <PatientMeta>
                              {appointment.doctorId && (
                                <span>
                                  <FaUserMd />
                                  {doctors.find(d => d.id === appointment.doctorId)?.name || "Unknown Doctor"}
                                </span>
                              )}
                              {appointment.reasonForVisit && (
                                <span>
                                  <FaStethoscope />
                                  {appointment.reasonForVisit}
                                </span>
                              )}                              {appointment.status === "pending" && (
                                <span style={{ color: "#3b82f6" }}>
                                  <FaCalendarAlt />
                                  Queue #{appointment.queueNumber || 'N/A'} • Wait: {appointment.estimatedWaitTime || 'Unknown'}
                                </span>
                              )}
                            </PatientMeta>
                          </div>
                        </div>
                        <StatusBadge status={appointment.status}>
                          {appointment.status}
                        </StatusBadge>
                      </AppointmentItem>
                    ))}
                </AppointmentList>
              </div>
            </div>
          )}

          {activeTab === "doctors" && (            <div>
              {/* Doctors title removed as it's now in DashboardHeader */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
                {/* This div can be removed or repurposed if the title is solely in DashboardHeader */}
              </div>              {doctors.length === 0 ? (
                <div style={{ textAlign: "center", padding: "3rem", color: "#64748b" }}>
                  <p>No doctors found in your clinic.</p>
                </div>
              ) : (
                doctors.map((doctor) => (
                  <DoctorCard key={doctor.id}>
                    <DoctorAvatar>
                      {doctor.imageURL ? (
                        <img src={doctor.imageURL} alt={doctor.name} />
                      ) : (
                        <FaUserMd />
                      )}
                    </DoctorAvatar>                    <DoctorInfo>
                      <h3>{doctor.name}</h3>
                      <p>{doctor.speciality}</p>
                      <div style={{ display: "flex", alignItems: "center", marginTop: "0.5rem" }}>
                        <span style={{ 
                          display: "inline-block",
                          width: "12px", 
                          height: "12px", 
                          borderRadius: "50%", 
                          background: doctor.available ? "#10b981" : "#ef4444",
                          marginRight: "8px"
                        }}></span>
                        <span style={{ color: doctor.available ? "#10b981" : "#ef4444" }}>
                          {doctor.available ? "Available" : "Not Available"}
                        </span>
                        <button 
                          onClick={async (e) => {
                            e.stopPropagation();
                            try {
                              await updateDoc(doc(db, "doctors", doctor.id), {
                                available: !doctor.available,
                                updatedAt: new Date(),
                              });
                              setDoctors(prev => 
                                prev.map(d => d.id === doctor.id ? {...d, available: !doctor.available} : d)
                              );
                              setFeedback({ message: `Doctor status updated to ${!doctor.available ? "Available" : "Not Available"}`, type: "success" });
                            } catch (error) {
                              console.error("Failed to update doctor status:", error);
                              setFeedback({ message: "Failed to update doctor status", type: "error" });
                            }
                          }}
                          style={{
                            marginLeft: "1rem",
                            padding: "0.25rem 0.75rem",
                            background: "white",
                            border: `1px solid ${doctor.available ? "#ef4444" : "#10b981"}`,
                            borderRadius: "4px",
                            color: doctor.available ? "#ef4444" : "#10b981",
                            cursor: "pointer",
                            fontSize: "0.8rem",
                            fontWeight: "500",
                          }}
                        >
                          {doctor.available ? "Set Unavailable" : "Set Available"}
                        </button>
                      </div>
                    </DoctorInfo>
                    <DoctorStats>
                      <div>
                        <h4>Today</h4>
                        <p>
                          {                            appointments.filter(
                              (a) =>                              a.doctorId === doctor.id &&
                                a.dateTime instanceof Date &&
                                !isNaN(a.dateTime.getTime()) &&
                                a.dateTime.toDateString() === new Date().toDateString()
                            ).length
                          }
                        </p>
                      </div>
                      <div>
                        <h4>Pending</h4>
                        <p>
                          {
                            appointments.filter(
                              (a) =>
                                a.doctorId === doctor.id &&
                                a.status === "pending"
                            ).length
                          }
                        </p>
                      </div>
                      <div>
                        <h4>Completed</h4>
                        <p>
                          {
                            appointments.filter(
                              (a) =>
                                a.doctorId === doctor.id &&
                                a.status === "completed"
                            ).length
                          }
                        </p>
                      </div>
                    </DoctorStats>
                  </DoctorCard>
                ))
              )}
            </div>
          )}

          {activeTab === "appointments" && (
            <div>              
              {/* Appointments title removed as it's now in DashboardHeader */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                {/* This div can be removed or repurposed if the title is solely in DashboardHeader */}
                <div style={{ display: "flex", gap: "1rem" }}>
                  <select
                    value={selectedDoctor?.id || ""}
                    onChange={(e) => setSelectedDoctor(doctors.find(d => d.id === e.target.value) || null)}
                    style={{
                      padding: "0.5rem 1rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  >
                    <option value="">All Doctors</option>
                    {doctors.map(doctor => (
                      <option key={doctor.id} value={doctor.id}>
                        {doctor.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Search by patient name"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      padding: "0.5rem 1rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>
                <ModernButton
                  onClick={() => setShowNewAppointmentModal(true)}
                  style={{
                    background: PrimaryColor,
                    marginLeft: "1rem"
                  }}
                >
                  <FaCalendarAlt style={{ marginRight: "0.5rem" }} />
                  Add New Appointment
                </ModernButton>
              </div>

              {/* Appointment Tabs */}
              <div style={{ marginBottom: "1rem" }}>
                <div style={{ display: "flex", gap: "0.5rem", borderBottom: "1px solid #e2e8f0", paddingBottom: "0.5rem" }}>
                  <Button
                    onClick={() => setAppointmentFilter("pending")}
                    variant={appointmentFilter === "pending" ? "contained" : "outlined"}
                    style={{
                      backgroundColor: appointmentFilter === "pending" ? PrimaryColor : "transparent",
                      color: appointmentFilter === "pending" ? "white" : PrimaryColor,
                      fontWeight: "500"
                    }}
                  >
                    Pending ({appointments.filter(a => a.status === "pending").length})
                  </Button>
                  <Button
                    onClick={() => setAppointmentFilter("cancelled")}
                    variant={appointmentFilter === "cancelled" ? "contained" : "outlined"}
                    style={{
                      backgroundColor: appointmentFilter === "cancelled" ? WarningColor : "transparent",
                      color: appointmentFilter === "cancelled" ? "white" : WarningColor,
                      borderColor: WarningColor,
                      fontWeight: "500"
                    }}
                  >
                    Cancelled ({appointments.filter(a => a.status === "cancelled").length})
                  </Button>
                  <Button
                    onClick={() => setAppointmentFilter("completed")}
                    variant={appointmentFilter === "completed" ? "contained" : "outlined"}
                    style={{
                      backgroundColor: appointmentFilter === "completed" ? AccentColor : "transparent",
                      color: appointmentFilter === "completed" ? "white" : AccentColor,
                      borderColor: AccentColor,
                      fontWeight: "500"
                    }}
                  >
                    Completed ({appointments.filter(a => a.status === "completed").length})
                  </Button>
                </div>
              </div>              <AppointmentList>
                {filterAppointments().length === 0 ? (
                  <div style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>
                    No {appointmentFilter === "pending" ? "pending" : 
                        appointmentFilter === "completed" ? "completed" : 
                        appointmentFilter === "cancelled" ? "cancelled" : ""} appointments found.
                    {searchTerm && " (Search: \"" + searchTerm + "\")"}
                    {selectedDoctor && " (Doctor: " + selectedDoctor.name + ")"}
                  </div>                ) : (
                  filterAppointments()
                    .sort((a, b) => {
                      // Sort based on the active tab and date
                      if (appointmentFilter === "completed") {
                        // Sort completed by completion date (newest first)
                        const completedAtA = a.completedAt ? new Date(a.completedAt).getTime() : 0;
                        const completedAtB = b.completedAt ? new Date(b.completedAt).getTime() : 0;
                        return completedAtB - completedAtA;
                      } else if (appointmentFilter === "cancelled") {
                        // Sort cancelled by cancellation date (newest first)
                        // Assuming 'updatedAt' is set when an appointment is cancelled.
                        // If not, another field like 'cancelledAt' would be better.
                        const updatedAtA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
                        const updatedAtB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0; // Corrected: b.updatedAt
                        return updatedAtB - updatedAtA;                      } else {
                        // For pending, sort by upcoming appointment date (soonest first)
                        const isValidDateA = a.dateTime instanceof Date && !isNaN(a.dateTime.getTime());
                        const isValidDateB = b.dateTime instanceof Date && !isNaN(b.dateTime.getTime());
                        
                        if (isValidDateA && isValidDateB) {
                          return a.dateTime - b.dateTime; // Soonest first
                        } else if (isValidDateA) {
                          return -1; // A is valid, B is invalid, A comes first
                        } else if (isValidDateB) {
                          return 1;  // B is valid, A is invalid, B comes first
                        } else {
                          return 0;  // Both invalid, leave order unchanged
                        }
                      }
                    })
                    .map(appointment => (
                      <AppointmentItem key={appointment.id}>
                        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                          <PatientAvatar>
                            {appointment.patientData?.photoURL ? (
                              <img
                                src={appointment.patientData.photoURL}
                                alt={appointment.patientData.name}
                              />
                            ) : (
                              <FaUser />
                            )}
                          </PatientAvatar>
                          <div>
                            <h4>
                              {appointment.patientData?.name ||
                                appointment.patientName ||
                                "Walk-in Patient"}
                            </h4>
                            <p style={{ margin: "0.25rem 0", color: "#64748b" }}>
                              <FaClock style={{ marginRight: "4px" }} />
                              {safeFormatDate(appointment.dateTime, "EEEE, MMM d • h:mm a")}
                            </p>                            <PatientMeta>
                              {appointment.doctorId && (
                                <span>
                                  <FaUserMd />
                                  {doctors.find(d => d.id === appointment.doctorId)?.name || "Unknown Doctor"}
                                </span>
                              )}
                              {appointment.reasonForVisit && (
                                <span>
                                  <FaStethoscope />
                                  {appointment.reasonForVisit}
                                </span>
                              )}
                              {appointment.patientData?.phone && (
                                <span>
                                  <FaPhone />
                                  {appointment.patientData.phone}
                                </span>
                              )}                              {appointment.status === "pending" && appointment.queueNumber && (
                                <span style={{ color: "#3b82f6" }}>
                                  <FaCalendarAlt />
                                  Queue #{appointment.queueNumber || 'N/A'} • Wait: {appointment.estimatedWaitTime || 'Unknown'}
                                </span>
                              )}
                              {appointment.clinicName && appointment.clinicName !== clinicData.name && (
                                <span style={{ color: "#ef4444" }}>
                                  <FaHospital />
                                  {appointment.clinicName}
                                </span>
                              )}
                            </PatientMeta>
                            
                            {/* Show completed information */}
                            {appointmentFilter === "completed" && appointment.completedAt && (
                              <div style={{ marginTop: "0.5rem", fontSize: "0.9rem", color: "#10b981" }}>
                                <FaCheckCircle style={{ marginRight: "4px", verticalAlign: "middle" }} />
                                Completed on {safeFormatDate(new Date(appointment.completedAt), "MMM d, yyyy")}
                              </div>
                            )}
                            
                            {/* Show cancellation information */}
                            {appointmentFilter === "cancelled" && appointment.cancellationReason && (
                              <div style={{ marginTop: "0.5rem", fontSize: "0.9rem", color: "#ef4444" }}>
                                <FaTimesCircle style={{ marginRight: "4px", verticalAlign: "middle" }} />
                                Reason: {appointment.cancellationReason}
                              </div>
                            )}
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                          <StatusBadge status={appointment.status}>
                            {appointment.status}
                          </StatusBadge>
                          {appointment.status === "pending" && (
                            <ModernButton
                              onClick={() => handleAppointmentUpdate(appointment.id, "cancelled", "Admin cancelled")}
                              style={{
                                background: "transparent",
                                border: `1px solid ${WarningColor}`,
                                color: WarningColor,
                                padding: "0.5rem 1rem",
                              }}
                            >
                              <FaTimesCircle /> Cancel
                            </ModernButton>
                          )}
                        </div>
                      </AppointmentItem>
                    ))
                )}
              </AppointmentList>
            </div>
          )}

          {activeTab === "clinic" && clinicData && editableClinicDetails && (
            <div>
              {/* Clinic Settings title removed as it's now in DashboardHeader */}
              <div style={{ 
                background: "white", 
                padding: "2rem", 
                borderRadius: "12px",
                marginTop: "1.5rem", // This marginTop might need adjustment if the title was providing spacing
                boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
              }}>
                <FormGroup>
                  <label>Clinic Name</label>
                  <input type="text" value={clinicData.name || ""} readOnly 
                    style={{ 
                      padding: "0.875rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      width: "100%",
                      background: "#f8fafc", // Indicate read-only
                      cursor: "not-allowed"
                    }}
                  />
                </FormGroup>
                <FormGroup>
                  <label>Address</label>
                  <input type="text" value={clinicData.address || "Not specified"} readOnly 
                    style={{ 
                      padding: "0.875rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      width: "100%",
                      background: "#f8fafc", // Indicate read-only
                      cursor: "not-allowed"
                    }}
                  />
                </FormGroup>
                
                {/* Clinic Operational Status is now in DashboardHeader */}

                <FormGroup>
                  <label htmlFor="clinicPhoneNumber">Contact Number</label>
                  <input
                    id="clinicPhoneNumber"
                    type="tel"
                    name="phoneNumber" // Changed from phone
                    value={editableClinicDetails.phoneNumber}
                    onChange={handleClinicInputChange}
                    placeholder="Enter clinic contact number"
                    style={{ 
                      padding: "0.875rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      width: "100%"
                    }}
                  />
                </FormGroup>
                <FormGroup>
                  <label htmlFor="clinicOperatingHours">Operating Hours</label>
                  <input
                    id="clinicOperatingHours"
                    type="text"
                    name="operatingHours" // Changed from workingHours
                    value={editableClinicDetails.operatingHours}
                    onChange={handleClinicInputChange}
                    placeholder="e.g., Everyday 9AM - 6PM"
                    style={{ 
                      padding: "0.875rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      width: "100%"
                    }}
                  />
                </FormGroup>
                
                <ModernButton
                  style={{ 
                    marginTop: "2rem", 
                    backgroundColor: PrimaryColor,
                    color: "white",
                    padding: '0.75rem 1.5rem',
                    fontSize: '1rem',
                    fontWeight: '600'
                  }}
                  onClick={handleSaveClinicSettings}
                >
                  Save Changes
                </ModernButton>
                {feedback.message && (
                  <FeedbackMessage type={feedback.type}>
                    {feedback.message}
                  </FeedbackMessage>
                )}
              </div>
            </div>
          )}
          {activeTab === "clinic" && (!clinicData || !editableClinicDetails) && (
            <div>
              <h1>Clinic Settings</h1>
              <p>Loading clinic details or clinic not found...</p>
            </div>
          )}
        </MainContent>
      </DashboardContainer>

      {/* Add Doctor Modal */}
      <ThemeProvider theme={createTheme({ palette: { primary: { main: PrimaryColor } } })}>
        <Modal open={showAddDoctorModal} onClose={() => setShowAddDoctorModal(false)}>
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '500px',
            maxWidth: '90vw',
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '12px',
            outline: 'none'
          }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Add New Doctor</h2>
            <form onSubmit={handleAddDoctor}>
              <FormGroup>
                <label>Full Name</label>
                <input
                  type="text"
                  required
                  value={newDoctor.name}
                  onChange={(e) => setNewDoctor({...newDoctor, name: e.target.value})}
                />
              </FormGroup>
              <FormGroup>
                <label>Email</label>
                <input
                  type="email"
                  required
                  value={newDoctor.email}
                  onChange={(e) => setNewDoctor({...newDoctor, email: e.target.value})}
                />
              </FormGroup>
              <FormGroup>
                <label>Speciality</label>
                <input
                  type="text"
                  required
                  value={newDoctor.speciality}
                  onChange={(e) => setNewDoctor({...newDoctor, speciality: e.target.value})}
                />
              </FormGroup>
              <FormGroup>
                <label>Phone Number</label>
                <input
                  type="tel"
                  value={newDoctor.phone}
                  onChange={(e) => setNewDoctor({...newDoctor, phone: e.target.value})}
                />
              </FormGroup>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <Button
                  variant="outlined"
                  onClick={() => setShowAddDoctorModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  type="submit"
                >
                  Add Doctor
                </Button>
              </div>
            </form>
          </div>
        </Modal>
      </ThemeProvider>

      {/* Add Appointment Modal */}
      <ThemeProvider theme={createTheme({ palette: { primary: { main: PrimaryColor } } })}>
        <Modal 
          open={showNewAppointmentModal} 
          onClose={() => setShowNewAppointmentModal(false)}
        >
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '500px',
            maxWidth: '90vw',
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '12px',
            outline: 'none'
          }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Schedule New Appointment</h2>
            <form onSubmit={handleCreateAppointment}>
              <FormGroup>
                <label>Patient Name</label>
                <input
                  type="text"
                  required
                  value={newAppointment.patientName}
                  onChange={(e) => setNewAppointment(prev => ({
                    ...prev,
                    patientName: e.target.value
                  }))}
                />
              </FormGroup>
              <FormGroup>
                <label>Email</label>
                <input
                  type="email"
                  required
                  value={newAppointment.patientEmail}
                  onChange={(e) => setNewAppointment(prev => ({
                    ...prev,
                    patientEmail: e.target.value
                  }))}
                />
              </FormGroup>
              <FormGroup>
                <label>Phone Number</label>
                <input
                  type="tel"
                  required
                  value={newAppointment.patientPhone}
                  onChange={(e) => setNewAppointment(prev => ({
                    ...prev,
                    patientPhone: e.target.value
                  }))}
                />
              </FormGroup>
              <FormGroup>
                <label>Symptoms/Reason for Visit</label>
                <textarea
                  required
                  value={newAppointment.symptoms}
                  onChange={(e) => setNewAppointment(prev => ({
                    ...prev,
                    symptoms: e.target.value
                  }))}
                />
              </FormGroup>
              <FormGroup>
                <label>Select Doctor</label>
                <select
                  required
                  value={newAppointment.doctorId}
                  onChange={(e) => setNewAppointment(prev => ({
                    ...prev,
                    doctorId: e.target.value
                  }))}
                >
                  <option value="">Choose a doctor...</option>
                  {doctors.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.name} - {doctor.speciality}
                    </option>
                  ))}
                </select>
              </FormGroup>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <FormGroup style={{ flex: 1 }}>
                  <label>Date</label>
                  <input
                    type="date"
                    required
                    value={newAppointment.date}
                    onChange={(e) => setNewAppointment(prev => ({
                      ...prev,
                      date: e.target.value
                    }))}
                  />
                </FormGroup>
                <FormGroup style={{ flex: 1 }}>
                  <label>Time</label>
                  <input
                    type="time"
                    required
                    value={newAppointment.time}
                    onChange={(e) => setNewAppointment(prev => ({
                      ...prev,
                      time: e.target.value
                    }))}
                  />
                </FormGroup>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <Button
                  variant="outlined"
                  onClick={() => setShowNewAppointmentModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Creating..." : "Create Appointment"}
                </Button>
              </div>
            </form>
          </div>
        </Modal>
      </ThemeProvider>
    </>
  );
};

export default AdminDashboard;
