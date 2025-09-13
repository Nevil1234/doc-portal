import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom"; // Add useLocation import
import { auth, db } from "../../firebase";
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  setDoc, // Added setDoc import
  onSnapshot, // Added onSnapshot import
  getDocs, // Added getDocs import
  addDoc, // Added addDoc import
} from "firebase/firestore";
import {
  getDatabase,
  ref,
  update as dbUpdate,
  get,
} from "firebase/database";
import { supabase } from "../../supabase";
import styled, { createGlobalStyle } from "styled-components";
import format from "date-fns/format";
import startOfWeek from "date-fns/startOfWeek";
import { isToday } from "date-fns";
import { eachDayOfInterval, endOfWeek, isSameDay } from "date-fns";
import "react-big-calendar/lib/css/react-big-calendar.css";
import {
  FaSignOutAlt,
  FaUser,
  FaCalendarAlt,
  FaUsers,
  FaChartLine,
  FaStethoscope,
  FaTimesCircle,
  FaCheckCircle,
  FaClock,
  FaPhone,
  FaEnvelope,
  FaToggleOn,
  FaToggleOff,
  FaListOl,
} from "react-icons/fa";
import { Modal, TextField, Button, Switch } from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
// import { DnDCalendar, withDragAndDrop } from 'react-big-calendar';
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css';

// Calendar Localization - using format, parse, startOfWeek, getDay
const locales = { "en-US": require("date-fns/locale/en-US") };

// Design Constants
const PrimaryColor = "#2563eb";
const SecondaryColor = "#3b82f6";
const AccentColor = "#10b981";
const WarningColor = "#ef4444";

// Styled Components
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

// Add modal styles
const modalTheme = createTheme({
  palette: {
    primary: {
      main: PrimaryColor,
    },
  },
});

const ModalContent = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 400px;
  background: white;
  padding: 2rem;
  border-radius: 8px;
  outline: none;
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

const AvailabilityBadge = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: -1rem;
  margin-bottom: 1rem;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
  background: ${({ available }) => available ? "#dcfce7" : "#fee2e2"};
  color: ${({ available }) => available ? "#16a34a" : "#dc2626"};
  border: 1px solid ${({ available }) => available ? "#86efac" : "#fca5a5"};
  transition: all 0.2s ease;
`;

const ToggleSwitch = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  background: #f8fafc;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  border: 1px solid #e2e8f0;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${PrimaryColor};
    box-shadow: 0 0 0 1px ${PrimaryColor}20;
  }

  .toggle-label {
    flex: 1;
    font-weight: 500;
  }
  
  .toggle-description {
    font-size: 0.85rem;
    color: #64748b;
    margin-top: 0.25rem;
  }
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

const CalendarWrapper = styled.div`
  .rbc-header {
    padding: 1rem 0;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
    color: #64748b;
    font-weight: 600;
  }

  .rbc-event {
    background: ${PrimaryColor};
    border-radius: 8px;
    border: none;
    padding: 4px 8px;
    transition: transform 0.15s ease-in-out;
    
    &:hover {
      transform: translateY(-1px);
    }
  }

  .rbc-today {
    background-color: #f0f9ff;
  }
  
  .rbc-toolbar {
    padding: 0.5rem;
    margin-bottom: 1rem;
  }
  
  /* Week view specific styling */
  .rbc-time-view {
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  }
  
  .rbc-time-header {
    border-bottom: 1px solid #e2e8f0;
    background: #f8fafc;
  }
  
  .rbc-time-header-content {
    border-left: 1px solid #e2e8f0;
  }
  
  .rbc-time-content {
    border-top: 1px solid #e2e8f0;
  }
  
  .rbc-timeslot-group {
    border-bottom: 1px solid #e2e8f0;
    min-height: 60px;
  }
  
  .rbc-time-slot {
    color: #64748b;
    font-size: 0.85rem;
  }
  
  .rbc-day-slot .rbc-events-container {
    margin-right: 0;
  }
  
  /* Pending appointments specific styling */
  .rbc-event.pending-appointment {
    background: #dbeafe;
    border-left: 4px solid #3b82f6;
    color: #1e40af;
  }
  
  /* Time column styling */
  .rbc-time-gutter {
    background: #f8fafc;
    font-weight: 500;
  }
  
  /* Custom handling for event duration */
  .short-appointment {
    min-height: 30px;
  }
  
  .medium-appointment {
    min-height: 45px;
  }
  
  .long-appointment {
    min-height: 60px;
  }
  
  .rbc-current-time-indicator {
    background-color: #ef4444;
    height: 2px;
  }
  
  /* Adjust week view to be more compact */
  .rbc-time-view .rbc-time-header-gutter {
    background: #f8fafc;
  }
  
  /* Day headers in week view */
  .rbc-time-header-content .rbc-header {
    font-weight: 500;
    border-bottom: none;
  }
  
  /* Today highlight in week view */
  .rbc-time-header-content .rbc-header.rbc-today {
    background: #dbeafe;
    color: #1e40af;
  }
  
  /* Gradient background for time slots to show working hours better */
  .rbc-timeslot-group:nth-child(n+9):nth-child(-n+17) {
    background: linear-gradient(to right, #f0f9ff, #ffffff);
  }
  
  /* Empty slots hover effect to encourage appointment creation */
  .rbc-day-slot .rbc-time-slot:hover {
    background-color: rgba(219, 234, 254, 0.3);
    cursor: pointer;
  }
`;

const CustomCalendarToolbar = (toolbar) => {
  const goToBack = () => {
    toolbar.onNavigate('PREV');
  };

  const goToNext = () => {
    toolbar.onNavigate('NEXT');
  };

  const goToCurrent = () => {
    toolbar.onNavigate('TODAY');
  };

  const getViewTitle = () => {
    const date = toolbar.date;
    const year = date.getFullYear();
    const month = date.toLocaleString('default', { month: 'long' });
    
    if (toolbar.view === 'month') {
      return `${month} ${year}`;
    } else if (toolbar.view === 'week') {
      const start = new Date(date);
      start.setDate(start.getDate() - start.getDay());
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      
      const startMonth = start.toLocaleString('default', { month: 'short' });
      const endMonth = end.toLocaleString('default', { month: 'short' });
      const startYear = start.getFullYear();
      const endYear = end.getFullYear();
      
      if (startMonth === endMonth && startYear === endYear) {
        return `${startMonth} ${start.getDate()} - ${end.getDate()}, ${year}`;
      } else if (startYear === endYear) {
        return `${startMonth} ${start.getDate()} - ${endMonth} ${end.getDate()}, ${year}`;
      }
      return `${startMonth} ${start.getDate()}, ${startYear} - ${endMonth} ${end.getDate()}, ${endYear}`;
    } else if (toolbar.view === 'day') {
      return format(date, 'EEEE, MMMM d, yyyy');
    }
  };
  
  // Helper to determine if a date is today
  const isToday = (someDate) => {
    const today = new Date();
    return someDate.getDate() === today.getDate() &&
      someDate.getMonth() === today.getMonth() &&
      someDate.getFullYear() === today.getFullYear();
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      marginBottom: '1rem',
      background: 'white',
      padding: '0.75rem 1rem',
      borderRadius: '8px',
      border: '1px solid #e2e8f0',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <button 
          onClick={goToCurrent}
          style={{
            background: isToday(toolbar.date) ? '#dbeafe' : '#f1f5f9',
            border: 'none',
            borderRadius: '6px',
            padding: '0.5rem 0.75rem',
            fontWeight: '500',
            marginRight: '0.5rem',
            cursor: 'pointer',
            color: isToday(toolbar.date) ? '#2563eb' : '#475569',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease'
          }}
        >
          <span style={{ marginRight: '4px', fontSize: '0.75rem' }}>📅</span>
          Today
        </button>
        <div style={{
          display: 'flex',
          border: '1px solid #e2e8f0',
          borderRadius: '6px',
          overflow: 'hidden'
        }}>
          <button 
            onClick={goToBack}
            style={{
              background: 'white',
              border: 'none',
              padding: '0.4rem 0.6rem',
              cursor: 'pointer',
              borderRight: '1px solid #e2e8f0',
              color: '#475569',
              fontSize: '0.9rem',
              transition: 'all 0.2s ease'
            }}
          >
            ←
          </button>
          <button 
            onClick={goToNext}
            style={{
              background: 'white',
              border: 'none',
              padding: '0.4rem 0.6rem',
              cursor: 'pointer',
              color: '#475569',
              fontSize: '0.9rem',
              transition: 'all 0.2s ease'
            }}
          >
            →
          </button>
        </div>
      </div>
      
      <div style={{ 
        fontWeight: '600', 
        fontSize: '1.1rem',
        color: '#1e293b',
        textAlign: 'center',
        minWidth: '200px'
      }}>
        {getViewTitle()}
      </div>
      
      <div style={{
        display: 'flex',
        border: '1px solid #e2e8f0',
        borderRadius: '6px',
        overflow: 'hidden'
      }}>
        <button
          onClick={() => toolbar.onView('month')}
          style={{
            background: toolbar.view === 'month' ? '#e2e8f0' : 'white',
            border: 'none',
            padding: '0.4rem 0.75rem',
            cursor: 'pointer',
            color: toolbar.view === 'month' ? '#1e293b' : '#475569',
            fontWeight: toolbar.view === 'month' ? '500' : '400',
            fontSize: '0.9rem',
            transition: 'all 0.2s ease'
          }}
        >
          Month
        </button>
        <button
          onClick={() => toolbar.onView('week')}
          style={{
            background: toolbar.view === 'week' ? '#e2e8f0' : 'white',
            border: 'none',
            borderLeft: '1px solid #e2e8f0',
            borderRight: '1px solid #e2e8f0',
            padding: '0.4rem 0.75rem',
            cursor: 'pointer',
            color: toolbar.view === 'week' ? '#1e293b' : '#475569',
            fontWeight: toolbar.view === 'week' ? '500' : '400',
            fontSize: '0.9rem',
            transition: 'all 0.2s ease'
          }}
        >
          Week
        </button>
        <button
          onClick={() => toolbar.onView('day')}
          style={{
            background: toolbar.view === 'day' ? '#e2e8f0' : 'white',
            border: 'none',
            padding: '0.4rem 0.75rem',
            cursor: 'pointer',
            color: toolbar.view === 'day' ? '#1e293b' : '#475569',
            fontWeight: toolbar.view === 'day' ? '500' : '400',
            fontSize: '0.9rem',
            transition: 'all 0.2s ease'
          }}
        >
          Day
        </button>
      </div>
    </div>
  );
};

const CustomEvent = ({ event }) => {
  const appointment = event.resource;
  const status = appointment?.status || "pending";
  
  // Choose colors based on appointment status
  const getStatusColor = (status) => {
    switch(status) {
      case "completed":
        return { bg: "#10b981", color: "white", border: "#047857", icon: "✓" };
      case "cancelled":
        return { bg: "#fee2e2", color: "#dc2626", border: "#ef4444", icon: "✕" };
      case "pending":
        return { bg: "#3b82f6", color: "white", border: "#2563eb", icon: "●" };
      default:
        return { bg: "#64748b", color: "white", border: "#475569", icon: "•" };
    }
  };
  
  // Get appointment type indicator
  const getAppointmentTypeIcon = (reasonForVisit) => {
    const reason = reasonForVisit?.toLowerCase() || "";
    if (reason.includes("follow")) return "🔄"; // Follow-up
    if (reason.includes("check") || reason.includes("regular")) return "🔍"; // Check-up
    if (reason.includes("consult")) return "💬"; // Consultation
    if (reason.includes("vaccin") || reason.includes("shot")) return "💉"; // Vaccination
    if (reason.includes("test") || reason.includes("lab")) return "🧪"; // Test/Lab
    if (reason.includes("surgery") || reason.includes("procedure")) return "🔪"; // Surgery/Procedure
    if (reason.includes("emergency")) return "🚨"; // Emergency
    if (reason.includes("therapy") || reason.includes("mental")) return "🧠"; // Therapy
    if (reason.includes("dental") || reason.includes("tooth")) return "🦷"; // Dental
    if (reason.includes("prenatal") || reason.includes("pregnancy")) return "👶"; // Prenatal
    return "📋"; // Default
  };
  
  const { bg, color, border, icon } = getStatusColor(status);
  
  // Get short reason for visit (if available)
  const reasonForVisit = appointment.reasonForVisit || "Consultation";
  const shortReason = reasonForVisit.length > 18 
    ? reasonForVisit.substring(0, 15) + '...' 
    : reasonForVisit;
  
  // Get appointment type icon
  const typeIcon = getAppointmentTypeIcon(reasonForVisit);
  
  // Patient details for hover tooltip
  const patientPhone = appointment.patientData?.phone || "No phone";
  const patientEmail = appointment.patientData?.email || "No email";
  
  // Check if the appointment has diagnosis or prescription
  const hasMedicalNotes = appointment.diagnosis || appointment.prescription;
  
  return (
    <div
      style={{
        padding: "0.5rem",
        height: "100%",
        background: bg,
        color: color,
        borderRadius: "6px",
        fontSize: "0.9rem",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxShadow: `0 2px 4px rgba(0,0,0,0.1), inset 0 0 0 1px ${border}`,
        transition: "transform 0.15s ease-in-out, box-shadow 0.15s ease-in-out",
        cursor: "pointer",
        position: "relative"
      }}
      className="calendar-event"
      title={`Patient: ${appointment.patientData?.name || appointment.patientName || "Unknown"}
Reason: ${reasonForVisit}
Time: ${format(event.start, "h:mm a")}
Status: ${status}
Contact: ${patientPhone}
Email: ${patientEmail}
${appointment.diagnosis ? 'Diagnosis: ' + appointment.diagnosis : ''}
${appointment.prescription ? 'Prescription: ' + appointment.prescription : ''}`}
    >
      {/* Medical notes indicator */}
      {hasMedicalNotes && (
        <div style={{ 
          position: "absolute", 
          top: "0.25rem", 
          right: "0.25rem", 
          width: "0.5rem", 
          height: "0.5rem", 
          borderRadius: "50%", 
          background: status === "cancelled" ? "#dc2626" : "#ffffff",
        }} />
      )}
      
      <div style={{ fontWeight: 600, marginBottom: "0.25rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ 
          textOverflow: "ellipsis", 
          overflow: "hidden", 
          whiteSpace: "nowrap", 
          maxWidth: "calc(100% - 20px)" 
        }}>
          {appointment.patientData?.name || appointment.patientName || "Unknown"}
        </div>
        <span style={{ fontSize: "0.7rem", fontWeight: "bold" }}>{icon}</span>
      </div>
      
      <div style={{ fontSize: "0.75rem", marginBottom: "0.25rem", opacity: 0.9, display: "flex", alignItems: "center", gap: "4px" }}>
        <span style={{ fontSize: "0.85rem" }}>{typeIcon}</span>
        <span title={reasonForVisit}>{shortReason}</span>
      </div>
      
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.75rem", marginTop: "auto" }}>
        <span>{format(event.start, "h:mm a")}</span>
        <span style={{ 
          background: "rgba(255,255,255,0.3)", 
          padding: "0.1rem 0.35rem", 
          borderRadius: "4px",
          fontSize: "0.7rem",
          textTransform: "capitalize",
          fontWeight: "500",
          letterSpacing: "0.02em"
        }}>
          {status}
        </span>
      </div>
    </div>
  );
};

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
  textarea {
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

// New component for appointment items to reuse across the dashboard
// Update the AppointmentItemCard component to display diagnosis and prescription
const AppointmentItemCard = ({
  appointment,
  onClickItem,
  onCancel,
  onComplete,
}) => {
  const isCompleted = appointment.status === "completed";
  const isValidDate =
    appointment.dateTime instanceof Date &&
    !isNaN(appointment.dateTime.getTime());

  return (
    <AppointmentItem
      onClick={(e) => onClickItem(appointment, e)}
      style={{
        background: isCompleted ? "#f0fdf4" : "white",
        cursor: "pointer",
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <PatientAvatar>
            {appointment.patientData?.photoURL ? (
              <img
                src={appointment.patientData.photoURL}
                alt={appointment.patientData?.name || appointment.patientName || "Patient"}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://via.placeholder.com/40";
                }}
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
            <p style={{ margin: "0.25rem 0", color: "#64748b", display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <FaClock
                style={{ marginRight: "4px", verticalAlign: "middle" }}
              />
              {isValidDate
                ? format(appointment.dateTime, "EEEE, MMM d • h:mm a")
                : "Date/Time N/A"}
              {appointment.queueNumber && appointment.status === "pending" && (
                <span style={{ 
                  background: "#dbeafe", 
                  color: "#1e40af",
                  padding: "0.15rem 0.5rem",
                  borderRadius: "4px",
                  fontSize: "0.85rem",
                  fontWeight: "500",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px"
                }}>
                  <FaListOl style={{ fontSize: "0.8rem" }} />
                  Queue #{appointment.queueNumber}
                </span>
              )}
            </p>
            <PatientMeta>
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
              )}
              {appointment.estimatedWaitTime && appointment.status === "pending" && (
                <span style={{ color: appointment.queueNumber > 1 ? "#ea580c" : "#16a34a" }}>
                  <FaClock />
                  Est. Wait: {appointment.estimatedWaitTime}
                </span>
              )}
            </PatientMeta>

            {/* Add diagnosis and prescription display */}
            {appointment.diagnosis && (
              <div style={{ marginTop: "0.5rem", fontSize: "0.9rem" }}>
                <strong>Diagnosis:</strong> {appointment.diagnosis}
              </div>
            )}
            {appointment.prescription && (
              <div style={{ marginTop: "0.25rem", fontSize: "0.9rem" }}>
                <strong>Prescription:</strong> {appointment.prescription}
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <StatusBadge status={appointment.status}>
          {appointment.status}
        </StatusBadge>

        {/* Action buttons based on appointment status */}
        {appointment.status === "pending" && (
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <ModernButton
              onClick={(e) => onCancel(appointment.id, e)}
              style={{
                background: "transparent",
                border: `1px solid ${WarningColor}`,
                color: WarningColor,
                padding: "0.5rem 1rem",
              }}
            >
              <FaTimesCircle /> Cancel
            </ModernButton>
          </div>
        )}

        {isCompleted && (
          <div
            style={{
              color: "#16a34a",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <FaCheckCircle /> Completed
          </div>
        )}

        {appointment.status === "pending" && (
          <ModernButton
            onClick={(e) => {
              e.stopPropagation();
              onComplete(appointment.id);
            }}
            style={{ padding: "0.5rem 1rem", background: AccentColor }}
          >
            <FaCheckCircle /> Complete
          </ModernButton>
        )}
      </div>
    </AppointmentItem>
  );
};

const WeekViewWrapper = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  margin-bottom: 2rem;
`;

const WeekNavigation = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const DaysContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1rem;
  overflow-x: auto;
  padding-bottom: 1rem;

  @media (max-width: 768px) {
    grid-template-columns: repeat(7, 280px);
  }
`;

const DayColumn = styled.div`
  background: #f8fafc;
  border-radius: 8px;
  padding: 1rem;
  min-height: 600px;
`;

const DayHeader = styled.div`
  text-align: center;
  padding: 0.5rem;
  margin-bottom: 1rem;
  border-bottom: 2px solid ${PrimaryColor};

  > div:first-child {
    font-weight: 600;
    color: #1e293b;
  }
  
  > div:last-child {
    font-size: 0.9rem;
    color: #64748b;
    margin-top: 0.25rem;
  }
`;

const AppointmentCard = styled.div`
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }
`;

const TimeBadge = styled.div`
  background: ${PrimaryColor}15;
  color: ${PrimaryColor};
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
`;

const WeekView = ({ appointments, currentDate, onDateChange }) => {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // Start week on Monday
  const weekDays = eachDayOfInterval({
    start: weekStart,
    end: endOfWeek(currentDate, { weekStartsOn: 1 })
  });

  const groupAppointmentsByDay = (apps) => {
    return apps.reduce((acc, app) => {
      const appDate = app.dateTime;
      if (!(appDate instanceof Date)) return acc;
      
      const dayKey = format(appDate, 'yyyy-MM-dd');
      if (!acc[dayKey]) acc[dayKey] = [];
      acc[dayKey].push(app);
      return acc;
    }, {});
  };

  const groupedApps = groupAppointmentsByDay(appointments);

  return (
    <WeekViewWrapper>
      <WeekNavigation>
        <ModernButton onClick={() => onDateChange(-7)}>
          ← Previous Week
        </ModernButton>
        <div style={{ textAlign: 'center' }}>
          <h3>{format(weekStart, 'MMM d')} - {format(weekDays[6], 'MMM d, yyyy')}</h3>
          <ModernButton 
            onClick={() => onDateChange(0)}
            style={{ padding: '0.5rem 1rem' }}
          >
            This Week
          </ModernButton>
        </div>
        <ModernButton onClick={() => onDateChange(7)}>
          Next Week →
        </ModernButton>
      </WeekNavigation>

      <DaysContainer>
        {weekDays.map(day => {
          const dayApps = groupedApps[format(day, 'yyyy-MM-dd')] || [];
          const sortedApps = dayApps.sort((a, b) => a.dateTime - b.dateTime);

          return (
            <DayColumn key={day.toISOString()}>
              <DayHeader>
                <div>{format(day, 'EEE')}</div>
                <div>{format(day, 'd MMM')}</div>
              </DayHeader>

              {sortedApps.map(app => (
                <AppointmentCard key={app.id}>
                  <TimeBadge>
                    <FaClock size={12} />
                    {format(app.dateTime, 'HH:mm')}
                  </TimeBadge>
                  <h4 style={{ marginBottom: '0.5rem' }}>
                    {app.patientData?.name || app.patientName}
                  </h4>
                  <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                    {app.reasonForVisit}
                  </p>
                  <StatusBadge status={app.status}>
                    {app.status}
                  </StatusBadge>
                </AppointmentCard>
              ))}

              {sortedApps.length === 0 && (
                <div style={{ 
                  textAlign: 'center', 
                  color: '#94a3b8',
                  padding: '1rem'
                }}>
                  No appointments
                </div>
              )}
            </DayColumn>
          );
        })}
      </DaysContainer>
    </WeekViewWrapper>
  );
};

const DoctorDashboard = () => {
  const location = useLocation(); // Add this higher up to ensure it's available
  const [currentDoctor, setCurrentDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState(
    location.state?.activeTab || "dashboard"
  ); // Use proper default
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [loading, setLoading] = useState(true); // Added loading state
  const [error, setError] = useState(null); // Added error state
  const [patientHistoryModalOpen, setPatientHistoryModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null); // Reinstated selectedPatient state
  const [appointmentFilter, setAppointmentFilter] = useState("active"); // Added filter state
  const [completeModalOpen, setCompleteModalOpen] = useState(false); // Add state for complete modal
  // Calendar filter states
  const [calendarStatusFilter, setCalendarStatusFilter] = useState("all"); // "all", "pending", "completed", "cancelled"
  const [calendarDateRange, setCalendarDateRange] = useState({
    start: null,
    end: null
  });
  // New appointment modal states
  const [newAppointmentModalOpen, setNewAppointmentModalOpen] = useState(false);
  const [newAppointmentSlot, setNewAppointmentSlot] = useState(null);
  const [newAppointmentForm, setNewAppointmentForm] = useState({
    patientId: "",
    patientName: "",
    patientEmail: "",
    patientPhone: "",
    reasonForVisit: "",
    notes: ""
  });
  const [availablePatients, setAvailablePatients] = useState([]);
  const [currentWeekDate, setCurrentWeekDate] = useState(new Date());
  const navigate = useNavigate();
  const database = getDatabase();

  // Check for navigation state changes and update tab when they occur
  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchDoctorData = async () => {
      const user = auth.currentUser;
      if (!user) {
        navigate("/login");
        setLoading(false); // Stop loading if no user
        return;
      }

      setLoading(true); // Start loading
      setError(null); // Reset error

      try {
        const docSnap = await getDoc(doc(db, "doctors", user.uid));
        if (!docSnap.exists()) {
          throw new Error("Doctor profile not found");
        }

        const doctorData = docSnap.data();
        setCurrentDoctor(doctorData);

        if (!doctorData.clinicId) {
          console.error("No clinic assigned to this doctor.");
          setError(
            "No clinic assigned to your account. Please contact support."
          );
          setLoading(false);
          return;
        }

        // Real-time listener for Firestore appointments
        const q = query(
          collection(db, "appointments"),
          where("clinicId", "==", doctorData.clinicId)
          // Optionally, add more filters like where("status", "!=", "cancelled")
          // or order by date: orderBy("dateTime", "desc")
        );

        const unsubscribe = onSnapshot(
          q,
          async (snapshot) => {
            const appsData = snapshot.docs.map((doc) => {
              const data = doc.data();
              let dt = null;
              const appointmentDateSource = data.appointmentDate;

              if (appointmentDateSource) {
                if (typeof appointmentDateSource.toDate === "function") {
                  // Firestore Timestamp
                  dt = appointmentDateSource.toDate();
                } else {
                  // Attempt to parse if it's a string/number
                  const tempDate = new Date(appointmentDateSource);
                  if (tempDate instanceof Date && !isNaN(tempDate.getTime())) {
                    dt = tempDate;
                  } else {
                    console.warn(
                      `Invalid date value for appointment ${doc.id}:`,
                      appointmentDateSource
                    );
                  }
                }
              } else {
                console.warn(
                  `Missing appointmentDate for appointment ${doc.id}`
                );
              }

              return {
                id: doc.id,
                ...data,
                dateTime: dt, // dt will be a valid Date object or null
              };
            });

            // Fetch patient data for each appointment
            const appointmentsWithPatientData = await Promise.all(
              appsData.map(async (app) => {
                if (app.patientId) {
                  try {
                    const patientSnap = await getDoc(
                      doc(db, "users", app.patientId)
                    );
                    if (patientSnap.exists()) {
                      return { ...app, patientData: patientSnap.data() };
                    }
                  } catch (patientError) {
                    console.error(
                      `Error fetching patient data for ${app.patientId}:`,
                      patientError
                    );
                  }
                }
                return { ...app, patientData: null }; // Ensure patientData is always present
              })
            );

            setAppointments(appointmentsWithPatientData);
            setLoading(false); // Stop loading after data is fetched
          },
          (err) => {
            console.error("Error listening to appointments:", err);
            setError("Failed to load appointments: " + err.message);
            setLoading(false);
          }
        );

        return () => unsubscribe(); // Cleanup listener on component unmount
      } catch (err) {
        console.error("Error fetching doctor data:", err);
        setError(err.message);
        setCurrentDoctor(null); // Clear doctor data on error
        setAppointments([]); // Clear appointments on error
        setLoading(false);
      }
    };

    const unsubscribePromise = fetchDoctorData();

    return () => {
      unsubscribePromise
        .then((unsubscribe) => {
          if (unsubscribe && typeof unsubscribe === "function") {
            unsubscribe();
          }
        })
        .catch((e) => console.error("Error unsubscribing:", e));
    };
  }, [navigate]); // Removed database from dependencies as it's not directly used in this new useEffect

  useEffect(() => {
    if (location.state?.appointmentId) {
      const appointmentId = location.state.appointmentId;

      // Auto-trigger the modal for completing the appointment
      setSelectedAppointmentId(appointmentId);
      setCancelModalOpen(false); // Ensure cancel modal is closed
      setCompleteModalOpen(true); // Open the complete modal
    }
  }, [location.state]);

  useEffect(() => {
    // Fetch all patients for the clinic for the new appointment modal
    const fetchPatients = async () => {
      if (!currentDoctor?.clinicId) return;
      try {
        const q = query(collection(db, 'users'), where('clinicId', '==', currentDoctor.clinicId));
        const snapshot = await getDocs(q);
        setAvailablePatients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        setAvailablePatients([]);
      }
    };
    fetchPatients();
  }, [currentDoctor]);

  // Modified handleAppointmentUpdate function
  const handleAppointmentUpdate = async (
    appointmentId,
    newStatus,
    reason = "",
    diagnosis = "",
    prescription = ""
  ) => {
    try {
      const appointment = appointments.find((a) => a.id === appointmentId);
      if (!appointment?.clinicId) return;

      // Get clinic details
      const clinicRef = ref(database, `clinics/${appointment.clinicId}`);
      const clinicSnapshot = await get(clinicRef);
      const clinicData = clinicSnapshot.val();

      const updates = {
        status: newStatus,
        updatedAt: Date.now(),
        ...(newStatus === "cancelled" && { cancellationReason: reason }),
        ...(newStatus === "completed" && {
          diagnosis,
          prescription,
          clinicName: clinicData?.name || "Unknown Clinic",
          completedAt: Date.now(),
        }),
      };

      // 1. Update Realtime Database
      await dbUpdate(
        ref(
          database,
          `clinics/${appointment.clinicId}/appointments/${appointmentId}`
        ),
        updates
      );

      // 2. Update Firestore with complete data
      if (appointment.patientId) {
        const firestoreData = {
          ...updates,
          clinicId: appointment.clinicId,
          patientId: appointment.patientId,
          patientName:
            appointment.patientName ||
            appointment.patientData?.name ||
            "Unknown Patient",
          appointmentDate: appointment.dateTime,
          reasonForVisit: appointment.reasonForVisit || "Consultation",
        };

        // Check if document exists and create or update accordingly
        const appointmentRef = doc(db, "appointments", appointmentId);
        if ((await getDoc(appointmentRef)).exists()) {
          await updateDoc(appointmentRef, firestoreData);
        } else {
          await setDoc(appointmentRef, firestoreData);
        }
      }

      // 3. Update state based on the new status
      if (newStatus === "cancelled") {
        // For cancelled appointments, remove them from the appointments list
        setAppointments((prev) => prev.filter((a) => a.id !== appointmentId));

        // Close modal and reset reason
        setCancelModalOpen(false);
        setCancelReason("");

        // Show confirmation to user
        alert("Appointment cancelled successfully");
      } else {
        // For other status updates, just update the appointment in the list
        setAppointments((prev) =>
          prev.map((a) => (a.id === appointmentId ? { ...a, ...updates } : a))
        );

        if (newStatus === "completed") {
          alert("Appointment marked as completed successfully");
        }
      }
    } catch (error) {
      console.error("Update error:", error);
      alert("Failed to update appointment: " + error.message);
    }
  };

  const handleCompleteAppointment = async (appointmentId) => {
    try {
      // Update Firestore
      const appointmentRef = doc(db, "appointments", appointmentId);
      await updateDoc(appointmentRef, {
        status: "completed",
        completedAt: new Date(),
        // Note: Diagnosis and prescription are not included here.
        // If they should be updated on "complete" from the main list,
        // this function would need to accept them as parameters or fetch them.
      });

      // Update Realtime Database
      const appointment = appointments.find((a) => a.id === appointmentId);
      if (appointment?.clinicId) {
        const rtdbRef = ref(
          database,
          `clinics/${appointment.clinicId}/appointments/${appointmentId}`
        );
        await dbUpdate(rtdbRef, {
          status: "completed",
          completedAt: Date.now(),
          // Similarly, diagnosis and prescription are not updated here in RTDB.
        });
      } else {
        console.warn(
          "Cannot update RTDB: Clinic ID not found for appointment",
          appointmentId
        );
      }

      // Optimistic UI update (or update based on successful DB operations)
      // The onSnapshot listener for Firestore should eventually update the UI,
      // but an immediate local update provides better UX.
      setAppointments((prev) =>
        prev.map((appt) =>
          appt.id === appointmentId
            ? { ...appt, status: "completed", completedAt: new Date() }
            : appt
        )
      );

      alert("Appointment marked as completed successfully");
    } catch (error) {
      console.error("Completion error:", error);
      alert("Failed to complete appointment: " + error.message);
    }
  };

  const handleCompleteModalConfirm = async () => {
    try {
      if (selectedAppointmentId) {
        await handleCompleteAppointment(selectedAppointmentId); // Call the complete handler
        setCompleteModalOpen(false); // Close the modal
      }
    } catch (error) {
      console.error("Error completing appointment:", error);
      alert("Failed to complete appointment: " + error.message);
    }
  };

  // New handler for opening cancel modal
  const handleOpenCancelModal = (appointmentId, e) => {
    e.stopPropagation();
    setSelectedAppointmentId(appointmentId);
    setCancelModalOpen(true);
  };

  const handleUpdateAvailability = async (availability) => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      await updateDoc(doc(db, "doctors", user.uid), {
        available: availability,
        updatedAt: new Date(),
      });
      setCurrentDoctor((prev) => ({ ...prev, available: availability }));
    } catch (error) {
      console.error("Error updating availability:", error);
    }
  };

  const handleSignOut = async () => {
    try {
      await auth.signOut();
      navigate("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  // Enhanced filter function
  // Replace the existing filterAppointments function with the cleaner version
  const filterAppointments = () => {
    return appointments
      .filter((a) => {
        if (appointmentFilter === "active") {
          return ["pending", "ongoing"].includes(a.status);
        }
        return a.status === appointmentFilter;
      })
      .sort((a, b) => {
        const dateA =
          a.dateTime instanceof Date && !isNaN(a.dateTime.getTime())
            ? a.dateTime.getTime()
            : 0;
        const dateB =
          b.dateTime instanceof Date && !isNaN(b.dateTime.getTime())
            ? b.dateTime.getTime()
            : 0;
        return dateB - dateA;
      });
  };

  // Add the new handleCompleteVisit function
  const handleCompleteVisit = async (appointmentId, e) => {
    if (e) e.stopPropagation(); // Ensure e is checked before calling stopPropagation

    if (!window.confirm("Complete this visit? This action cannot be undone."))
      return;

    try {
      // Update Firestore
      const appointmentRef = doc(db, "appointments", appointmentId);
      const appointmentDoc = await getDoc(appointmentRef);

      if (!appointmentDoc.exists()) throw new Error("Appointment not found");

      // const appointmentData = appointmentDoc.data(); // Removed unused variable

      // Update with current timestamp
      await updateDoc(appointmentRef, {
        status: "completed",
        completedAt: new Date(),
        lastUpdated: new Date(),
      });

      // Update Realtime Database
      const appointment = appointments.find((a) => a.id === appointmentId);
      if (appointment?.clinicId) {
        const clinicAppointmentRef = ref(
          database,
          `clinics/${appointment.clinicId}/appointments/${appointmentId}`
        );

        await dbUpdate(clinicAppointmentRef, {
          status: "completed",
          completedAt: Date.now(),
          lastUpdated: Date.now(),
        });
      }

      // Update local state
      setAppointments((prev) =>
        prev.map((appt) =>
          appt.id === appointmentId
            ? {
                ...appt,
                status: "completed",
                completedAt: new Date(),
              }
            : appt
        )
      );

      alert("Visit completed successfully!");
    } catch (error) {
      console.error("Completion error:", error);
      alert("Failed to complete visit: " + error.message);
    }
  };
  // The new WeeklyCalendarView component has built-in filtering

  const handleSelectSlot = (slotInfo) => {
    setNewAppointmentSlot(slotInfo);
    setNewAppointmentModalOpen(true);
    setNewAppointmentForm({
      patientId: '',
      patientName: '',
      patientEmail: '',
      patientPhone: '',
      reasonForVisit: '',
      notes: ''
    });
  };
  const handleCreateAppointment = async () => {
    if (!newAppointmentSlot) return;
    try {
      // Calculate queue position for the appointment
      const database = getDatabase();
      const appointmentDateTime = new Date(newAppointmentSlot.start);
      
      // Get current queue positions for this doctor
      let queueNumber = 1;
      try {
        // Try to get queue positions from realtime database
        const clinicAppointmentsRef = ref(database, `clinics/${currentDoctor.clinicId}/appointments`);
        const appointmentsSnapshot = await get(clinicAppointmentsRef);
        
        if (appointmentsSnapshot.exists()) {
          // Get all pending appointments for this doctor and sort them by dateTime
          const doctorPendingAppointments = [];
          
          appointmentsSnapshot.forEach(childSnapshot => {
            const appointment = childSnapshot.val();
            
            if (appointment && 
                appointment.status === "pending" && 
                appointment.doctorId === auth.currentUser.uid) {
              
              // Handle various date formats consistently
              let appointmentDate;
              try {
                if (appointment.dateTime) {
                  // If dateTime is a number (timestamp), convert to Date
                  if (typeof appointment.dateTime === 'number') {
                    appointmentDate = new Date(appointment.dateTime);
                  } 
                  // If it's already a Date object
                  else if (appointment.dateTime instanceof Date) {
                    appointmentDate = appointment.dateTime;
                  }
                  // If it's a string date format
                  else {
                    appointmentDate = new Date(appointment.dateTime);
                  }
                  
                  // Validate the date is not NaN
                  if (isNaN(appointmentDate.getTime())) {
                    console.warn(`Invalid date for appointment ${childSnapshot.key}:`, appointment.dateTime);
                    appointmentDate = new Date(0);
                  }
                } else {
                  appointmentDate = new Date(0); // Default to epoch if no date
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
          
          // Sort appointments by dateTime first, then createdAt
          doctorPendingAppointments.sort((a, b) => {
            const timeA = a.dateTime.getTime();
            const timeB = b.dateTime.getTime();
            
            if (timeA !== timeB) {
              return timeA - timeB; // Sort by appointment date/time
            }
            
            // If date/time is equal, sort by creation time
            return (a.createdAt || 0) - (b.createdAt || 0);
          });
          
          // Find where new appointment would be inserted in the sorted list
          let insertPosition = 0;
          
          while (insertPosition < doctorPendingAppointments.length && 
                 doctorPendingAppointments[insertPosition].dateTime < appointmentDateTime) {
            insertPosition++;
          }
          
          // Queue number is 1-based index of insert position plus 1
          queueNumber = insertPosition + 1;
        } else {
          // Fallback to querying Firestore
          const todayQuery = query(
            collection(db, 'appointments'),
            where('doctorId', '==', auth.currentUser.uid),
            where('status', '==', 'pending')
          );
          
          const todaySnapshot = await getDocs(todayQuery);
          queueNumber = todaySnapshot.size + 1;
        }
      } catch (error) {
        console.error("Error getting queue position:", error);
        // Fallback to simple query
        const queueQuery = query(
          collection(db, 'appointments'),
          where('doctorId', '==', auth.currentUser.uid),
          where('status', '==', 'pending')
        );
        const queueSnapshot = await getDocs(queueQuery);
        queueNumber = queueSnapshot.size + 1;
      }
      
      // Ensure queue number is at least 1
      queueNumber = Math.max(1, queueNumber);
      
      // Calculate estimated wait time (15 minutes per appointment ahead in queue)
      const estimatedWaitMinutes = (queueNumber - 1) * 15;
      const estimatedWaitTime = estimatedWaitMinutes > 0 
        ? `${Math.floor(estimatedWaitMinutes / 60)}h ${estimatedWaitMinutes % 60}m`
        : 'No wait';
      
      // Create consistent appointment data with all required fields
      const newApp = {
        clinicId: currentDoctor.clinicId,
        clinicName: currentDoctor.clinicName || "Unknown Clinic",
        doctorId: auth.currentUser.uid,
        patientId: newAppointmentForm.patientId,
        patientName: newAppointmentForm.patientName,
        patientEmail: newAppointmentForm.patientEmail || "",
        patientPhone: newAppointmentForm.patientPhone || "",
        dateTime: appointmentDateTime, // Will be stored as Firestore timestamp
        appointmentDate: appointmentDateTime, // For backward compatibility
        reasonForVisit: newAppointmentForm.reasonForVisit,
        notes: newAppointmentForm.notes,
        status: 'pending',
        queueNumber: queueNumber,  // Store as number for consistency
        estimatedWaitTime: estimatedWaitTime, // Store as string
        createdAt: new Date(),
        lastUpdated: new Date(),
      };
      
      // Save in Firestore
      const appointmentRef = await addDoc(collection(db, 'appointments'), newApp);
      
      // Save in Realtime Database for real-time updates
      const rtdbRef = ref(database, `clinics/${currentDoctor.clinicId}/appointments/${appointmentRef.id}`);
      
      // Convert all Date objects to timestamps for RTDB consistency
      const rtdbAppointmentData = {
        ...newApp,
        dateTime: appointmentDateTime.getTime(), // Store as timestamp in milliseconds
        createdAt: Date.now(),
        lastUpdated: Date.now(),
        id: appointmentRef.id // Include appointment ID for reference
      };
      
      // Remove any undefined or circular reference values
      Object.keys(rtdbAppointmentData).forEach(key => {
        if (rtdbAppointmentData[key] === undefined) {
          delete rtdbAppointmentData[key];
        }
        // Convert any remaining Date objects to timestamps
        if (rtdbAppointmentData[key] instanceof Date) {
          rtdbAppointmentData[key] = rtdbAppointmentData[key].getTime();
        }
      });
      
      await dbUpdate(rtdbRef, rtdbAppointmentData);
      
      setNewAppointmentModalOpen(false);
      alert('Appointment created and queue position assigned!');
    } catch (err) {
      console.error("Failed to create appointment:", err);
      alert('Failed to create appointment: ' + err.message);
    }
  };

  const handleWeekChange = (days) => {
    setCurrentWeekDate(prev => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() + days);
      return newDate;
    });
  };

  if (loading) return <LoadingSpinner />;
  if (error || !currentDoctor)
    return <ErrorScreen message={error} onReturn={() => navigate("/login")} />;

  return (
    <>
      <GlobalStyle />
      <DashboardContainer>
        <Sidebar>
          <ProfileHeader>
            <ProfileImage>
              <img
                src={
                  currentDoctor?.imageURL || "https://via.placeholder.com/80"
                }
                alt="Profile"
              />
              <div className="upload-overlay">
                <FaUser color="white" size={20} />
              </div>
            </ProfileImage>
            <div>
              <h3>{currentDoctor?.name}</h3>
              <p style={{ color: "#64748b" }}>{currentDoctor?.speciality}</p>
            </div>
          </ProfileHeader>
          
          {/* Availability Badge */}
          <AvailabilityBadge available={currentDoctor?.available}>
            {currentDoctor?.available ? (
              <>
                <FaToggleOn style={{ marginRight: "8px" }} /> Available
              </>
            ) : (
              <>
                <FaToggleOff style={{ marginRight: "8px" }} /> Not Available
              </>
            )}
          </AvailabilityBadge>
          
          <NavItem
            active={activeTab === "dashboard"}
            onClick={() => setActiveTab("dashboard")}
          >
            <FaChartLine /> Dashboard
          </NavItem>
          <NavItem
            active={activeTab === "appointments"}
            onClick={() => setActiveTab("appointments")}
          >
            <FaCalendarAlt /> Appointments
          </NavItem>
          <NavItem
            active={activeTab === "patients"}
            onClick={() => setActiveTab("patients")}
          >
            <FaUsers /> Patients
          </NavItem>
          <NavItem
            active={activeTab === "profile"}
            onClick={() => setActiveTab("profile")}
          >
            <FaUser /> Profile
          </NavItem>
          <NavItem onClick={handleSignOut}>
            <FaSignOutAlt /> Sign Out
          </NavItem>
        </Sidebar>

        <MainContent>
          {activeTab === "dashboard" && (
            <div>
              <h1>Dashboard</h1>
              <StatsGrid>
                <StatCard>
                  <h3>Today's Appointments</h3>
                  <p>
                    {
                      appointments.filter((a) => {
                        const isValidDate =
                          a.dateTime instanceof Date &&
                          !isNaN(a.dateTime.getTime());
                        return (
                          isValidDate &&
                          a.dateTime.toDateString() ===
                            new Date().toDateString()
                        );
                      }).length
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
              </StatsGrid>              <CalendarWrapper>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <h2 style={{ borderBottom: "none", margin: 0, padding: 0, display: "flex", alignItems: "center" }}>
                    <FaCalendarAlt style={{ marginRight: "0.5rem", color: PrimaryColor }} /> 
                    Weekly Appointment Schedule
                  </h2>
                  
                  <div className="calendar-legend" style={{ 
                    display: "flex", 
                    gap: "1rem", 
                    alignItems: "center",
                    background: "#f8fafc",
                    padding: "0.5rem 0.75rem",
                    borderRadius: "6px",
                    border: "1px solid #e2e8f0",
                    fontSize: "0.8rem"
                  }}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <div style={{ 
                        width: "12px", 
                        height: "12px", 
                        borderRadius: "3px", 
                        background: "#dbeafe", 
                        borderLeft: "3px solid #3b82f6",
                        marginRight: "0.25rem" 
                      }}></div>
                      Pending
                    </div>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <div style={{ width: "12px", height: "12px", borderRadius: "3px", background: "#10b981", marginRight: "0.25rem" }}></div>
                      Completed
                    </div>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <div style={{ width: "12px", height: "12px", borderRadius: "3px", background: "#fee2e2", marginRight: "0.25rem" }}></div>
                      Cancelled
                    </div>
                  </div>
                </div>
                  {/* Calendar Filters */}
                {/* <CalendarFilter 
                  statusFilter={calendarStatusFilter}
                  setStatusFilter={setCalendarStatusFilter}
                  dateRange={calendarDateRange}
                  setDateRange={setCalendarDateRange}
                /> */}
                <WeekView 
                  appointments={appointments.filter(app => {
                    const appDate = app.dateTime;
                    return appDate instanceof Date && !isNaN(appDate);
                  })}
                  currentDate={currentWeekDate}
                  onDateChange={handleWeekChange}
                />
                
                {/* Add a section for today's pending appointments at a glance */}
                <div style={{ 
                  marginTop: "2rem",
                  background: "white",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  padding: "1.5rem",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
                }}>
                  <h3 style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    marginBottom: "1rem", 
                    fontSize: "1.1rem",
                    color: "#1e293b"
                  }}>
                    <FaClock style={{ marginRight: "0.5rem", color: PrimaryColor }} />
                    Today's Pending Appointments
                  </h3>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {appointments
                      .filter(a => {
                        const isToday = a.dateTime && 
                          a.dateTime.toDateString() === new Date().toDateString();
                        return isToday && a.status === "pending";
                      })
                      .sort((a, b) => a.dateTime - b.dateTime)
                      .map(appointment => (
                        <div key={appointment.id} style={{
                          display: "flex",
                          alignItems: "center",
                          padding: "0.75rem",
                          background: "#f8fafc",
                          borderRadius: "6px",
                          borderLeft: "4px solid #3b82f6",
                          gap: "1rem"
                        }}>
                          <div style={{ 
                            background: "#dbeafe", 
                            padding: "0.5rem",
                            borderRadius: "6px",
                            fontWeight: "500",
                            color: "#1e40af",
                            minWidth: "60px",
                            textAlign: "center"
                          }}>
                            {format(appointment.dateTime, "h:mm a")}
                          </div>
                          
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: "500" }}>
                              {appointment.patientData?.name || appointment.patientName || "Unknown"}
                            </div>
                            <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                              {appointment.reasonForVisit || "Consultation"}
                            </div>
                          </div>
                          
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => {
                              if (appointment.patientData) {
                                setSelectedPatient({
                                  ...appointment.patientData,
                                  id: appointment.patientId,
                                  appointment: appointment,
                                });
                                setPatientHistoryModalOpen(true);
                              }
                            }}
                            style={{ 
                              borderColor: PrimaryColor,
                              color: PrimaryColor,
                              minWidth: "auto"
                            }}
                          >
                            View
                          </Button>
                        </div>
                      ))
                    }
                    
                    {appointments.filter(a => 
                      a.dateTime && 
                      a.dateTime.toDateString() === new Date().toDateString() && 
                      a.status === "pending"
                    ).length === 0 && (
                      <div style={{ 
                        padding: "1.5rem",
                        textAlign: "center",
                        color: "#64748b",
                        background: "#f8fafc",
                        borderRadius: "6px"
                      }}>
                        No pending appointments for today
                      </div>
                    )}
                  </div>
                </div>
              </CalendarWrapper>
            </div>
          )}

          {activeTab === "appointments" && (
            <AppointmentList>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1.5rem",
                }}
              >
                <h1>Appointments</h1>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={() => setAppointmentFilter("active")}
                    style={{
                      background:
                        appointmentFilter === "active"
                          ? "#EBF5FF"
                          : "transparent",
                      borderColor: PrimaryColor,
                    }}
                  >
                    Active
                  </Button>
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={() => setAppointmentFilter("cancelled")}
                    style={{
                      background:
                        appointmentFilter === "cancelled"
                          ? "#FEE2E2"
                          : "transparent",
                      borderColor: WarningColor,
                      color:
                        appointmentFilter === "cancelled"
                          ? WarningColor
                          : undefined,
                    }}
                  >
                    Cancelled
                  </Button>
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={() => setAppointmentFilter("completed")}
                    style={{
                      background:
                        appointmentFilter === "completed"
                          ? "#D1FAE5"
                          : "transparent",
                      borderColor: AccentColor,
                      color:
                        appointmentFilter === "completed"
                          ? AccentColor
                          : undefined,
                    }}
                  >
                    Completed
                  </Button>
                </div>
              </div>

              {/* Display appropriate appointments based on filter */}
              {filterAppointments().length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "2rem",
                    color: "#64748b",
                  }}
                >
                  No {appointmentFilter} appointments found.
                </div>
              ) : (
                filterAppointments().map((appointment) => (
                  <AppointmentItemCard
                    key={appointment.id}
                    appointment={appointment}                      onClickItem={(appointmentData, e) => {
                      e.stopPropagation();
                      if (appointmentData.patientId) {
                        // Enhanced navigation with queue and timing information
                        navigate(`/patient/${appointmentData.patientId}`, {
                          state: {
                            appointmentId: appointmentData.id,
                            patientData: {
                              name: appointmentData.patientName,
                              email: appointmentData.patientEmail,
                              phone: appointmentData.patientPhone,
                              queueNumber: appointmentData.queueNumber,
                              estimatedWaitTime: appointmentData.estimatedWaitTime,
                              appointmentDateTime: appointmentData.dateTime?.getTime(),
                            },
                            // Include important queue and timing information
                            queueNumber: appointmentData.queueNumber,
                            estimatedWaitTime: appointmentData.estimatedWaitTime,
                            appointmentDateTime: appointmentData.dateTime ? appointmentData.dateTime.getTime() : null,
                          }
                        });
                      } else {
                        alert("Patient ID not found for this appointment");
                      }
                    }}
                    onCancel={handleOpenCancelModal}
                    onComplete={
                      (id) => handleCompleteAppointment(id) // New call
                    }
                  />
                ))
              )}
            </AppointmentList>
          )}

          {activeTab === "patients" && (
            <PatientsSection appointments={appointments} />
          )}

          {activeTab === "profile" && (
            <ProfileSection
              doctor={currentDoctor}
              setCurrentDoctor={setCurrentDoctor}
            />
          )}

          {/* Cancel Modal */}
          <ThemeProvider
            theme={createTheme({
              palette: { primary: { main: PrimaryColor } },
            })}
          >
            <Modal
              open={cancelModalOpen}
              onClose={() => setCancelModalOpen(false)}
            >
              <ModalContent>
                <h3 style={{ marginBottom: "1rem" }}>Cancel Appointment</h3>
                <TextField
                  label="Reason for Cancellation"
                  multiline
                  rows={4}
                  fullWidth
                  variant="outlined"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  style={{ marginBottom: "1.5rem" }}
                />
                <div
                  style={{
                    display: "flex",
                    gap: "1rem",
                    justifyContent: "flex-end",
                  }}
                >
                  <Button
                    variant="outlined"
                    onClick={() => setCancelModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={() => {
                      if (cancelReason.trim()) {
                        handleAppointmentUpdate(
                          selectedAppointmentId,
                          "cancelled",
                          cancelReason
                        );
                      } else {
                        alert("Please provide a reason for cancellation");
                      }
                    }}
                  >
                    Confirm Cancellation
                  </Button>
                </div>
              </ModalContent>
            </Modal>
          </ThemeProvider>

          {/* Complete Modal */}
          <ThemeProvider theme={modalTheme}>
            <Modal
              open={completeModalOpen}
              onClose={() => setCompleteModalOpen(false)}
            >
              <ModalContent>
                <h3 style={{ marginBottom: "1rem" }}>Complete Appointment</h3>
                <p style={{ marginBottom: "1.5rem" }}>
                  Are you sure you want to complete this appointment?
                </p>
                <div
                  style={{
                    display: "flex",
                    gap: "1rem",
                    justifyContent: "flex-end",
                  }}
                >
                  <Button
                    variant="outlined"
                    onClick={() => setCompleteModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleCompleteModalConfirm}
                  >
                    Yes, Complete
                  </Button>
                </div>
              </ModalContent>
            </Modal>
          </ThemeProvider>

          {/* Patient History Modal */}
          <ThemeProvider
            theme={createTheme({
              palette: { primary: { main: PrimaryColor } },
            })}
          >
            <Modal
              open={patientHistoryModalOpen}
              onClose={() => setPatientHistoryModalOpen(false)}
            >
              <ModalContent
                style={{
                  width: "600px",
                  maxWidth: "90vw",
                  maxHeight: "80vh",
                  overflow: "auto",
                }}
              >
                {selectedPatient && (
                  <>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "1.5rem",
                      }}
                    >
                      <PatientAvatar
                        style={{
                          width: "60px",
                          height: "60px",
                          marginRight: "1rem",
                        }}
                      >
                        {selectedPatient.photoURL ? (
                          <img
                            src={selectedPatient.photoURL}
                            alt={selectedPatient.name}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://via.placeholder.com/60";
                            }}
                          />
                        ) : (
                          <FaUser size={24} />
                        )}
                      </PatientAvatar>
                      <div>
                        <h2 style={{ marginBottom: "0.25rem" }}>
                          {selectedPatient.name}
                        </h2>
                        <PatientMeta>
                          {selectedPatient.phone && (
                            <span>
                              <FaPhone /> {selectedPatient.phone}
                            </span>
                          )}
                          {selectedPatient.email && (
                            <span>
                              <FaEnvelope /> {selectedPatient.email}
                            </span>
                          )}
                          {selectedPatient.dateOfBirth && (
                            <span>
                              DOB:{" "}
                              {format(
                                new Date(selectedPatient.dateOfBirth),
                                "PP"
                              )}
                            </span>
                          )}
                        </PatientMeta>
                      </div>
                    </div>

                    <div style={{ marginBottom: "1.5rem" }}>
                      <h3
                        style={{
                          marginBottom: "0.75rem",
                          borderBottom: "1px solid #e2e8f0",
                          paddingBottom: "0.5rem",
                        }}
                      >
                        Current Visit Information
                      </h3>
                      <p>
                        <strong>Date:</strong>{" "}
                        {format(selectedPatient.appointment.dateTime, "PPP")}
                      </p>
                      <p>
                        <strong>Time:</strong>{" "}
                        {format(selectedPatient.appointment.dateTime, "p")}
                      </p>
                      <p>
                        <strong>Reason for Visit:</strong>{" "}
                        {selectedPatient.appointment.reasonForVisit}
                      </p>
                      <p>
                        <strong>Status:</strong>{" "}
                        {selectedPatient.appointment.status}
                      </p>
                    </div>

                    <div style={{ marginBottom: "1.5rem" }}>
                      <h3
                        style={{
                          marginBottom: "0.75rem",
                          borderBottom: "1px solid #e2e8f0",
                          paddingBottom: "0.5rem",
                        }}
                      >
                        Medical History
                      </h3>
                      {selectedPatient.medicalHistory ? (
                        <div>
                          <p>{selectedPatient.medicalHistory}</p>
                        </div>
                      ) : (
                        <p style={{ color: "#64748b" }}>
                          No medical history records available.
                        </p>
                      )}
                    </div>

                    <div style={{ marginBottom: "1.5rem" }}>
                      <h3
                        style={{
                          marginBottom: "0.75rem",
                          borderBottom: "1px solid #e2e8f0",
                          paddingBottom: "0.5rem",
                        }}
                      >
                        Previous Visits
                      </h3>
                      {appointments
                        .filter(
                          (a) =>
                            a.patientId === selectedPatient.id &&
                            a.id !== selectedPatient.appointment.id
                        )
                        .sort((a, b) => b.dateTime - a.dateTime)
                        .slice(0, 5)
                        .map((app) => (
                          <div
                            key={app.id}
                            style={{
                              padding: "0.75rem 0",
                              borderBottom: "1px solid #f1f5f9",
                            }}
                          >
                            <p style={{ fontWeight: 500 }}>
                              {format(app.dateTime, "PPP")} • {app.status}
                            </p>
                            <p style={{ color: "#64748b" }}>
                              <FaStethoscope size={12} /> {app.reasonForVisit}
                            </p>
                            {app.diagnosis && (
                              <p>
                                <strong>Diagnosis:</strong> {app.diagnosis}
                              </p>
                            )}
                            {app.prescription && (
                              <p>
                                <strong>Prescription:</strong>{" "}
                                {app.prescription}
                              </p>
                            )}
                          </div>
                        ))}
                      {appointments.filter(
                        (a) => a.patientId === selectedPatient.id
                      ).length <= 1 && (
                        <p style={{ color: "#64748b" }}>
                          No previous visit records found.
                        </p>
                      )}
                    </div>

                    {selectedPatient.appointment.status === "pending" ? (
                      <div
                        style={{
                          marginTop: "1.5rem",
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <FormGroup style={{ flex: 1, marginRight: "1rem" }}>
                          <label>Diagnosis</label>
                          <textarea
                            placeholder="Enter your diagnosis"
                            rows="3"
                            disabled={selectedPatient.appointment.status !== "pending"}
                            value={selectedPatient.appointment.diagnosis || ""}
                          />
                        </FormGroup>
                        <FormGroup style={{ flex: 1 }}>
                          <label>Prescription</label>
                          <textarea
                            placeholder="Enter prescription details"
                            rows="3"
                            disabled={selectedPatient.appointment.status !== "pending"}
                            value={selectedPatient.appointment.prescription || ""}
                          />
                        </FormGroup>
                      </div>
                    ) : (
                      <div
                        style={{
                          marginTop: "1.5rem",
                          display: "flex",
                          justifyContent: "space-between",
                          opacity: 0.7
                        }}
                      >
                        <FormGroup style={{ flex: 1, marginRight: "1rem" }}>
                          <label>Diagnosis</label>
                          <textarea
                            value={selectedPatient.appointment.diagnosis || "No diagnosis recorded"}
                            rows="3"
                            disabled
                            style={{
                              background: "#f1f5f9",
                              cursor: "not-allowed"
                            }}
                          />
                        </FormGroup>
                        <FormGroup style={{ flex: 1 }}>
                          <label>Prescription</label>
                          <textarea
                            value={selectedPatient.appointment.prescription || "No prescription recorded"}
                            rows="3"
                            disabled
                            style={{
                              background: "#f1f5f9",
                              cursor: "not-allowed"
                            }}
                          />
                        </FormGroup>
                      </div>
                    )}

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        marginTop: "1.5rem",
                        gap: "1rem",
                      }}
                    >
                      <Button
                        variant="outlined"
                        onClick={() => setPatientHistoryModalOpen(false)}
                      >
                        Close
                      </Button>
                      {selectedPatient.appointment.status === "pending" && (
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={() => {
                            // Save diagnosis and prescription logic would go here
                            handleCompleteAppointment(
                              selectedPatient.appointment.id
                            ); // New call
                            setPatientHistoryModalOpen(false);
                          }}
                        >
                          Complete Visit
                        </Button>
                      )}
                      {selectedPatient.appointment.status !== "pending" && (
                        <div style={{ 
                          color: selectedPatient.appointment.status === "completed" ? "#10b981" : "#ef4444",
                          padding: "0.5rem 1rem",
                          borderRadius: "4px",
                          background: selectedPatient.appointment.status === "completed" ? "#f0fdf4" : "#fef2f2",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          fontSize: "0.9rem"
                        }}>
                          {selectedPatient.appointment.status === "completed" ? (
                            <><FaCheckCircle /> Visit Completed</>
                          ) : (
                            <><FaTimesCircle /> Visit Cancelled</>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </ModalContent>
            </Modal>
          </ThemeProvider>

          {/* New Appointment Modal */}
          <ThemeProvider theme={modalTheme}>
            <Modal open={newAppointmentModalOpen} onClose={() => setNewAppointmentModalOpen(false)}>
              <ModalContent style={{ width: 420 }}>
                <h3 style={{ marginBottom: '1rem' }}>Add Appointment</h3>
                <FormGroup>
                  <label>Patient</label>
                  <select
                    value={newAppointmentForm.patientId}
                    onChange={e => {
                      const patient = availablePatients.find(p => p.id === e.target.value);
                      setNewAppointmentForm(f => ({
                        ...f,
                        patientId: patient?.id || '',
                        patientName: patient?.name || '',
                        patientEmail: patient?.email || '',
                        patientPhone: patient?.phone || ''
                      }));
                    }}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: 8, border: '1px solid #cbd5e1' }}
                  >
                    <option value="">Select patient...</option>
                    {availablePatients.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.email})</option>
                    ))}
                  </select>
                </FormGroup>
                <FormGroup>
                  <label>Reason for Visit</label>
                  <input
                    type="text"
                    value={newAppointmentForm.reasonForVisit}
                    onChange={e => setNewAppointmentForm(f => ({ ...f, reasonForVisit: e.target.value }))}
                  />
                </FormGroup>
                <FormGroup>
                  <label>Notes</label>
                  <textarea
                    value={newAppointmentForm.notes}
                    onChange={e => setNewAppointmentForm(f => ({ ...f, notes: e.target.value }))}
                  />
                </FormGroup>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                  <Button variant="outlined" onClick={() => setNewAppointmentModalOpen(false)}>Cancel</Button>
                  <Button variant="contained" color="primary" onClick={handleCreateAppointment}>Create</Button>
                </div>
              </ModalContent>
            </Modal>
          </ThemeProvider>
        </MainContent>
      </DashboardContainer>
    </>
  );
};

const LoadingSpinner = () => (
  <div className="loading-container">
    <div className="spinner" />
    <p>Loading doctor dashboard...</p>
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

const ErrorScreen = ({ message = "Doctor Profile Not Found", onReturn }) => (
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

// Update the ProfileSection component in DoctorDashboard.js
const ProfileSection = ({ doctor, setCurrentDoctor }) => {
  const [formData, setFormData] = useState({
    name: "",
    speciality: "",
    bio: "",
    imageURL: "",
    consultationFees: "",
  });
  const [uploading, setUploading] = useState(false);
  const [clinicSpecialties, setClinicSpecialties] = useState([]);
  const prevDoctorRef = React.useRef(); // Use React.useRef

  // This useEffect ensures formData is updated whenever doctor data changes,
  // but more carefully to avoid overwriting during typing.
  useEffect(() => {
    const prevDoctor = prevDoctorRef.current;
    // Only update formData if doctor exists and has actually changed meaningfully,
    // or if it's the initial population.
    if (doctor && (!prevDoctor || JSON.stringify(doctor) !== JSON.stringify(prevDoctor))) {
      setFormData({
        name: doctor.name || "",
        speciality: doctor.speciality || "",
        bio: doctor.bio || "",
        imageURL: doctor.imageURL || "",
        consultationFees:
          doctor.consultationFees !== undefined &&
          doctor.consultationFees !== null
            ? String(doctor.consultationFees)
            : "", // Ensure string for input
      });
    }
    // Update the ref to the current doctor object for the next render.
    prevDoctorRef.current = doctor;
  }, [doctor]);

  // Fetch clinic specialties when component mounts
  useEffect(() => {
    const fetchClinicSpecialties = async () => {
      try {
        if (doctor.clinicId) {
          const clinicDoc = await getDoc(doc(db, "clinics", doctor.clinicId));
          if (clinicDoc.exists()) {
            const clinicData = clinicDoc.data();
            setClinicSpecialties(clinicData.specialties || []);
          }
        }
      } catch (error) {
        console.error("Error fetching clinic specialties:", error);
      }
    };

    fetchClinicSpecialties();
  }, [doctor.clinicId]);

  const handleAvailabilityToggle = async (newAvailability) => {
    try {
      // Update Firestore
      await updateDoc(doc(db, "doctors", auth.currentUser.uid), {
        available: newAvailability,
        updatedAt: new Date(),
      });
      
      // Update the parent component state
      setCurrentDoctor((prev) => ({ ...prev, available: newAvailability }));
      
      // Show success message
      alert(`You are now ${newAvailability ? "available" : "not available"} for appointments.`);
    } catch (error) {
      console.error("Error updating availability:", error);
      alert("Failed to update availability status: " + error.message);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      if (file.size > 5 * 1024 * 1024) {
        throw new Error("File size must be less than 5MB");
      }

      const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
      if (!validTypes.includes(file.type)) {
        throw new Error("File must be JPEG, PNG, GIF, or WEBP");
      }

      setUploading(true);
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}_${Math.random()
        .toString(36)
        .substring(2, 9)}.${fileExt}`;
      const { data, error } = await supabase.storage
        .from("doctors")
        .upload(fileName, file);

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from("doctors")
        .getPublicUrl(data.path);

      setFormData((prev) => ({ ...prev, imageURL: urlData.publicUrl }));
      await updateDoc(doc(db, "doctors", auth.currentUser.uid), {
        imageURL: urlData.publicUrl,
        updatedAt: new Date(),
      });
      alert("Profile photo updated successfully");
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload image: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedData = {
        ...formData,
        speciality: formData.speciality || "General Practitioner",
        consultationFees: formData.consultationFees
          ? Number(formData.consultationFees)
          : 0,
        updatedAt: new Date(),
      };

      // Update Firestore
      await updateDoc(doc(db, "doctors", auth.currentUser.uid), updatedData);

      // Update the parent component state to ensure data is consistent
      // This line is critical for making sure doctor data stays updated
      // when switching tabs
      setCurrentDoctor({ ...doctor, ...updatedData });

      alert("Profile updated successfully");
    } catch (error) {
      console.error("Profile update error:", error);
      alert("Failed to update profile: " + error.message);
    }
  };

  return (
    <div style={{ maxWidth: "600px" }}>
      <h1 style={{ marginBottom: "2rem" }}>Profile Settings</h1>      {/* Availability toggle switch */}
      <ToggleSwitch>
        <div>
          <div className="toggle-label">Availability Status</div>
          <div className="toggle-description">
            Toggle your availability to let patients know when you're accepting appointments
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ color: doctor?.available ? "#16a34a" : "#dc2626", fontWeight: "500" }}>
            {doctor?.available ? "Available" : "Not Available"}
          </span>
          <Switch
            checked={doctor?.available || false}
            onChange={(e) => handleAvailabilityToggle(e.target.checked)}
            color="primary"
            sx={{
              '& .MuiSwitch-switchBase.Mui-checked': {
                color: "#16a34a",
              },
              '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                backgroundColor: "#86efac",
              },
              '& .MuiSwitch-switchBase': {
                color: "#dc2626",
              },
              '& .MuiSwitch-track': {
                backgroundColor: "#fca5a5",
              }
            }}
          />
        </div>
      </ToggleSwitch>

      <ProfileImage
        style={{ width: "120px", height: "120px", marginBottom: "2rem" }}
      >
        <img
          src={formData.imageURL || "https://via.placeholder.com/120"}
          alt="Profile"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://via.placeholder.com/120";
          }}
        />
        <div className="upload-overlay">            <label
            style={{
              cursor: "pointer",
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <input
              type="file"
              onChange={handleImageUpload}
              disabled={uploading}
              style={{ display: "none" }}
              accept="image/*"
            />
            {uploading ? (
              <span style={{ color: "white" }}>Uploading...</span>
            ) : (
              <FaUser color="white" size={24} />
            )}
          </label>
        </div>
      </ProfileImage>

      <form onSubmit={handleSubmit}>
        {/* Existing form fields */}
        <FormGroup>
          <label>Full Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </FormGroup>

        {/* // Update the specialization section in the ProfileSection component */}
        <FormGroup>
          <label>Specialization</label>
          <div style={{ position: "relative" }}>
            <input
              type="text"
              value={formData.speciality}
              onChange={(e) =>
                setFormData({ ...formData, speciality: e.target.value })
              }
              placeholder={
                clinicSpecialties.length > 0
                  ? `Clinic specialties: ${clinicSpecialties.join(", ")}`
                  : "Enter your medical specialization"
              }
              list="specialtiesList"
            />
            {clinicSpecialties.length > 0 && (
              <datalist id="specialtiesList">
                {clinicSpecialties.map((specialty, index) => (
                  <option key={index} value={specialty} />
                ))}
              </datalist>
            )}
          </div>

          {/* Display clinic specialties as clickable tags with direct input handling */}
          {clinicSpecialties.length > 0 && (
            <div style={{ marginTop: "0.75rem" }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                  marginTop: "0.5rem",
                }}
              ></div>
              <small
                style={{
                  color: "#64748b",
                  marginTop: "0.5rem",
                  display: "block",
                }}
              >
                Click on a specialty to select it, or enter your own
                specialization
              </small>
            </div>
          )}

          {formData.speciality && (
            <div
              style={{
                marginTop: "0.75rem",
                background: "#f0f9ff",
                padding: "0.75rem",
                borderRadius: "6px",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <span
                  style={{
                    background: "#bfdbfe",
                    padding: "0.25rem 0.75rem",
                    borderRadius: "20px",
                    color: "#1e40af",
                    fontWeight: "500",
                    fontSize: "0.9rem",
                  }}
                >
                  {formData.speciality}
                </span>
                <span style={{ fontSize: "0.9rem", color: "#475569" }}>
                  will be displayed to patients
                </span>
              </div>
            </div>
          )}
        </FormGroup>

        <FormGroup>
          <label>Bio</label>
          <textarea
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            placeholder="Tell patients about yourself, your education, experience, etc."
            rows="4"
          />
        </FormGroup>

        <FormGroup>
          <label>Consultation Fees (₹)</label>
          <div style={{ position: "relative" }}>
            <input
              type="number"
              value={formData.consultationFees}
              onChange={(e) =>
                setFormData({ ...formData, consultationFees: e.target.value })
              }
              placeholder="Enter your consultation fee amount"
              min="0"
              step="50"
            />
            <div
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#64748b",
                fontSize: "0.9rem",
              }}
            >
              ₹
            </div>
          </div>
        </FormGroup>

       <ModernButton type="submit">
          <FaCheckCircle /> Save Changes
        </ModernButton>
      </form>
    </div>
  );
};

const PatientsSection = ({ appointments }) => {
  const uniquePatients = appointments.reduce((patients, appointment) => {
    if (
      appointment.patientId &&
      !patients.some((p) => p.id === appointment.patientId)
    ) {
      const isValidDate =
        appointment.dateTime instanceof Date &&
        !isNaN(appointment.dateTime.getTime());
      patients.push({
        id: appointment.patientId,
        name:
          appointment.patientData?.name ||
          appointment.patientName ||
          "Unknown Patient",
        photo: appointment.patientData?.photoURL,
        phone: appointment.patientData?.phone,
        email: appointment.patientData?.email,
        visitCount: 1,
        lastVisit: isValidDate ? appointment.dateTime : null,
      });
    } else if (appointment.patientId) {
      const existingPatient = patients.find(
        (p) => p.id === appointment.patientId
      );
      existingPatient.visitCount += 1;
      const currentAppointmentIsValidDate =
        appointment.dateTime instanceof Date &&
        !isNaN(appointment.dateTime.getTime());
      const existingLastVisitIsValidDate =
        existingPatient.lastVisit instanceof Date &&
        !isNaN(existingPatient.lastVisit.getTime());

      if (currentAppointmentIsValidDate) {
        if (
          !existingLastVisitIsValidDate ||
          new Date(appointment.dateTime) > new Date(existingPatient.lastVisit)
        ) {
          existingPatient.lastVisit = appointment.dateTime;
        }
      }
    }
    return patients;
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: "2rem" }}>Patients</h1>
      {uniquePatients.length === 0 ? (
        <div style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>
          No patient records found.
        </div>
      ) : (
        <div>
          {uniquePatients.map((patient) => (
            <AppointmentItem key={patient.id} style={{ marginBottom: "1rem" }}>
              <div
                style={{ display: "flex", alignItems: "center", gap: "1rem" }}
              >
                <PatientAvatar>
                  {patient.photo ? (
                    <img
                      src={patient.photo}
                      alt={patient.name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://via.placeholder.com/40";
                      }}
                    />
                  ) : (
                    <FaUser />
                  )}
                </PatientAvatar>
                <div>
                  <h4>{patient.name}</h4>
                  <PatientMeta>
                    {patient.phone && (
                      <span>
                        <FaPhone size={12} /> {patient.phone}
                      </span>
                    )}
                    {patient.email && (
                      <span>
                        <FaEnvelope size={12} /> {patient.email}
                      </span>
                    )}
                    <span>
                      Last visit:{" "}
                      {patient.lastVisit &&
                      !isNaN(new Date(patient.lastVisit).getTime())
                        ? format(new Date(patient.lastVisit), "PPP")
                        : "N/A"}
                    </span>
                    <span>Total visits: {patient.visitCount}</span>
                  </PatientMeta>
                </div>
              </div>
            </AppointmentItem>
          ))}
        </div>
      )}
    </div>
  );
};


export default DoctorDashboard;

