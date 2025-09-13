import React, { useState, useEffect, useRef, useCallback, memo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom"; // Added useLocation
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
} from "firebase/firestore";
import {
  getDatabase,
  ref,
  update as dbUpdate,
  get, // Correctly added
} from "firebase/database";
import { db, auth } from "../../firebase";
import { supabase } from "../../supabase";
import styled, { createGlobalStyle } from "styled-components";
import {
  FaFileMedical,
  FaUserMd,  FaEdit,
  FaCheck,
  FaPlus,
  FaFilePdf,
  FaDownload,
  FaHistory,
  FaPrescriptionBottleAlt,
  FaEnvelope,
  FaPhone,
  FaStethoscope,
  FaRocketchat,
  FaCheckCircle, // Added FaCheckCircle here
  FaTimes, // Added for cancelled status
  FaClock, // Added for appointment information
} from "react-icons/fa";
import AIChatbot from "../../components/AIChatbot.js"; // Adjust the path as necessary
import { format } from "date-fns";
import { Modal, CircularProgress, LinearProgress } from "@mui/material"; // Keep only used ones
import { createTheme, ThemeProvider } from "@mui/material/styles";

// Design Constants
const PrimaryColor = "#3b82f6";
const SecondaryColor = "#2563eb";
const AccentColor = "#10b981";
const TextPrimary = "#1e293b";
const TextSecondary = "#64748b";
const BorderColor = "#e2e8f0";
const BackgroundLight = "#f8fafc";

const theme = createTheme({
  palette: {
    primary: { main: PrimaryColor },
    secondary: { main: SecondaryColor },
    success: { main: AccentColor },
  },
});

const GlobalStyle = createGlobalStyle`
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    font-family: 'Inter', sans-serif;
    direction: ltr;
  }

  body {
    background: ${BackgroundLight};
    color: ${TextPrimary};
  }
  
  textarea {
    direction: ltr !important;
    text-align: left !important;
  }
`;

// First, let's update the DiagnosisInput component
const DiagnosisInput = memo(
  ({ value, onChange, disabled, readOnly, placeholder }) => {
    const inputRef = useRef(null);

    useEffect(() => {
      if (inputRef.current && !disabled) {
        // Removed auto-focus to prevent disruptive behavior
      }
    }, [disabled]);

    return (
      <StyledDiagnosisInput
        ref={inputRef}
        value={value}
        onChange={onChange}
        placeholder={
          placeholder || "Enter your clinical findings and diagnosis..."
        }
        disabled={disabled}
        readOnly={readOnly}
      />
    );
  }
);

// Add these memoized input components at the top with other memoized components
const MemoizedTitleInput = memo(({ value, onChange }) => {
  const inputRef = useRef(null);
  return (
    <input
      ref={inputRef}
      type="text"
      required
      value={value}
      onChange={onChange}
    />
  );
});

const MemoizedNotesInput = memo(({ value, onChange }) => {
  const inputRef = useRef(null);
  return (
    <textarea
      ref={inputRef}
      value={value}
      onChange={onChange}
      rows="3"
      dir="ltr"
    />
  );
});

const UploadModal = memo(({ open, onClose, onSubmit, initialUploadType }) => {
  // Local state that won't affect parent component
  const [localUploadData, setLocalUploadData] = useState({
    title: "",
    date: new Date().toISOString().split("T")[0],
    notes: "",
  });
  const [localFile, setLocalFile] = useState(null);
  const [uploading, setUploading] = useState(false); // Modal-specific uploading state
  const [uploadProgress, setUploadProgress] = useState(0); // Modal-specific progress
  const [uploadType, setUploadType] = useState(initialUploadType);

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setLocalUploadData({
        title: "",
        date: new Date().toISOString().split("T")[0],
        notes: "",
      });
      setLocalFile(null);
      setUploadType(initialUploadType);
      setUploadProgress(0);
      setUploading(false); // Reset uploading state
    }
  }, [open, initialUploadType]);

  // Stable change handlers
  const handleTitleChange = (e) =>
    setLocalUploadData((prev) => ({ ...prev, title: e.target.value }));
  const handleDateChange = (e) =>
    setLocalUploadData((prev) => ({ ...prev, date: e.target.value }));
  const handleNotesChange = (e) =>
    setLocalUploadData((prev) => ({ ...prev, notes: e.target.value }));
  const handleFileChange = (e) => setLocalFile(e.target.files[0]);

  // Local submit handler that calls the parent's onSubmit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!localFile) {
      alert("Please select a file to upload.");
      return;
    }

    setUploading(true);
    setUploadProgress(0); // Reset progress for new upload

    // Simulate progress for demo if actual progress tracking isn't implemented in onSubmit
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 95) return prev; // Stop near end, let actual upload finish it
        return prev + 10;
      });
    }, 200);

    try {
      await onSubmit({
        uploadData: localUploadData,
        file: localFile,
        uploadType,
      });
      setUploadProgress(100); // Mark as complete
      clearInterval(progressInterval);
      onClose(); // Close modal on success
    } catch (error) {
      console.error("Upload error:", error);
      alert("Upload failed: " + error.message);
      clearInterval(progressInterval);
      setUploadProgress(0); // Reset progress on error
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <ModalContent>
        <h2>
          Upload {uploadType.charAt(0).toUpperCase() + uploadType.slice(1)}
        </h2>
        <UploadForm onSubmit={handleSubmit}>
          <FormGroup>
            <label>Title</label>
            <input
              type="text"
              required
              value={localUploadData.title}
              onChange={handleTitleChange}
            />
          </FormGroup>

          <FormGroup>
            <label>Date</label>
            <input
              type="date"
              required
              value={localUploadData.date}
              onChange={handleDateChange}
            />
          </FormGroup>

          <FormGroup>
            <label>File</label>
            <FileInput>
              <input
                type="file"
                accept={uploadType === "report" ? ".pdf,.jpg,.png" : ".pdf"}
                onChange={handleFileChange}
              />
              <FileLabel>
                <FaPlus /> Choose File
              </FileLabel>
              <FileName>{localFile?.name || "No file selected"}</FileName>
            </FileInput>
          </FormGroup>

          <FormGroup>
            <label>Notes</label>
            <textarea
              value={localUploadData.notes}
              onChange={handleNotesChange}
              rows="3"
            />
          </FormGroup>

          {uploading && (
            <UploadProgress>
              <LinearProgress variant="determinate" value={uploadProgress} />
              <span>{uploadProgress}%</span>
            </UploadProgress>
          )}

          <ButtonGroup>
            <ModernButton
              type="button"
              secondary
              onClick={onClose}
              disabled={uploading}
            >
              Cancel
            </ModernButton>
            <ModernButton type="submit" disabled={uploading || !localFile}>
              {uploading ? "Uploading..." : "Upload Document"}
            </ModernButton>
          </ButtonGroup>
        </UploadForm>
      </ModalContent>
    </Modal>
  );
});

const PatientHistoryDashboard = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const location = useLocation(); // Get location object
  const [activeTab, setActiveTab] = useState("overview");
  const [patientData, setPatientData] = useState(null);
  
  // Helper function to update queue after appointment status changes
  const updateQueueAfterAppointmentChange = async (clinicId, changedAppointmentId, newStatus) => {
    try {
      console.log(`Updating queue after appointment ${changedAppointmentId} changed to ${newStatus}`);
      
      // 1. Get all pending appointments for this clinic
      const clinicAppointmentsRef = ref(database, `clinics/${clinicId}/appointments`);
      const appointmentsSnapshot = await get(clinicAppointmentsRef);
      
      if (!appointmentsSnapshot.exists()) {
        console.log("No appointments found for this clinic");
        return;
      }
        // 2. Filter and sort pending appointments
      const pendingAppointments = [];
      appointmentsSnapshot.forEach(childSnapshot => {
        const appointment = childSnapshot.val();
        const id = childSnapshot.key;
        
        // Only include pending appointments
        // Changed appointment will be excluded naturally since it's now completed/cancelled
        if (appointment.status === "pending") {
          pendingAppointments.push({
            id,
            ...appointment,
            dateTime: appointment.dateTime ? new Date(appointment.dateTime) : null,
            createdAt: appointment.createdAt || 0 // Fallback for sorting
          });
        }
      });
        // Sort by appointment date first (soonest first), then by creation time if dates are equal
      pendingAppointments.sort((a, b) => {
        const dA = a.dateTime; // a.dateTime is already a Date object or null
        const dB = b.dateTime; // b.dateTime is already a Date object or null

        const validDateA = dA && !isNaN(dA.getTime());
        const validDateB = dB && !isNaN(dB.getTime());

        if (validDateA && validDateB) {
          // Both dates are valid
          if (dA.getTime() === dB.getTime()) {
            // Dates are equal, sort by createdAt (ascending)
            return (a.createdAt || 0) - (b.createdAt || 0);
          }
          // Dates are different, sort by date (ascending - soonest first)
          return dA.getTime() - dB.getTime();
        } else if (validDateA) {
          return -1; // a has a valid date, b does not; a comes first
        } else if (validDateB) {
          return 1;  // b has a valid date, a does not; b comes first
        } else {
          // Neither has a valid date, sort by createdAt (ascending)
          return (a.createdAt || 0) - (b.createdAt || 0);
        }
      });
      
      // 3. Update queue positions and estimated wait times for all pending appointments
      const updates = {};
      pendingAppointments.forEach((appointment, index) => {
        const queueNumber = index + 1;
        // Calculate estimated wait time (15 minutes per appointment ahead in queue)
        const estimatedWaitMinutes = (queueNumber - 1) * 15;
        const estimatedWaitTime = estimatedWaitMinutes > 0 
          ? `${Math.floor(estimatedWaitMinutes / 60)}h ${estimatedWaitMinutes % 60}m`
          : 'No wait';
        
        updates[`${appointment.id}/queueNumber`] = queueNumber;
        updates[`${appointment.id}/estimatedWaitTime`] = estimatedWaitTime;
      });
      
      // 4. Apply the updates
      if (Object.keys(updates).length > 0) {
        await dbUpdate(clinicAppointmentsRef, updates);
        console.log(`Updated queue positions and wait times for ${Object.keys(updates).length} appointments`);
      } else {
        console.log("No pending appointments to update in queue");
      }
      
    } catch (error) {
      console.error("Error updating queue:", error);
    }
  };
  const [currentAppointmentId, setCurrentAppointmentId] = useState(null); // State for the current appointment ID
  const [currentAppointmentDetails, setCurrentAppointmentDetails] =
    useState(null); // State for current appointment details
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [reports, setReports] = useState([]);
  const [currentClinicId, setCurrentClinicId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [currentDiagnosis, setCurrentDiagnosis] = useState("");
  const [currentPrescription, setCurrentPrescription] = useState("");
  const [diagnosisHistory, setDiagnosisHistory] = useState([]);
  const [isVisitCompleted, setIsVisitCompleted] = useState(false);
  const [initialUploadType, setInitialUploadType] = useState("report");
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [emptyFieldsWarningOpen, setEmptyFieldsWarningOpen] = useState(false);
  const database = getDatabase(); // Add this to get database reference

  // Ref for currentDiagnosis to stabilize saveDiagnosis callback
  const currentDiagnosisRef = useRef(currentDiagnosis);
  useEffect(() => {
    currentDiagnosisRef.current = currentDiagnosis;
  }, [currentDiagnosis]);

  const fetchMedicalHistory = useCallback(
    async (clinicId) => {
      if (!clinicId || !patientId) return;
      const medicalSnapshot = await getDocs(
        query(
          collection(db, "appointments"),
          where("patientId", "==", patientId),
          where("clinicId", "==", clinicId),
          where("status", "==", "completed")
        )
      );
      setMedicalHistory(
        medicalSnapshot.docs
          .map((d) => ({
            id: d.id,
            ...d.data(),
            dateTime: d.data().dateTime?.toDate(), // Ensure conversion
          }))
          .sort((a, b) => b.dateTime - a.dateTime)
      ); // Sort by date descending
    },
    [patientId]
  );  // Use a ref to track if the appointment data has been loaded
  const hasLoadedAppointment = useRef(false);
  const hasLoadedPatient = useRef(false);
  
  useEffect(() => {
    // Skip this effect if we've already loaded the data
    // This prevents the infinite loop caused by setting state within the effect
    if (hasLoadedAppointment.current && hasLoadedPatient.current) return;
    
    const fetchData = async () => {
      setLoading(true);
      try {
        if (!auth.currentUser) {
          navigate("/login");
          return;
        }

        const appointmentIdFromState = location.state?.appointmentId;
        let apptDocSnap = null; // Declare it here so it's in scope for the whole function
        
        if (appointmentIdFromState) {
          // An appointmentId is present in location.state
          const apptDocRef = doc(db, "appointments", appointmentIdFromState);
          apptDocSnap = await getDoc(apptDocRef);

          if (apptDocSnap.exists()) {
            // Appointment document found
            setCurrentAppointmentId(appointmentIdFromState); // Set the active ID
            const apptData = apptDocSnap.data();
            // Merge appointment data with any queue/timing information from location.state
            const appointmentDetails = { 
              id: apptDocSnap.id, 
              ...apptData,
              // Make sure queue position and wait time data are preserved, even if they came from location.state
              queueNumber: apptData.queueNumber || location.state?.queueNumber,
              estimatedWaitTime: apptData.estimatedWaitTime || location.state?.estimatedWaitTime,
              // Use dateTime from Firestore if available, otherwise try location.state
              dateTime: apptData.dateTime?.toDate() || 
                (location.state?.appointmentDateTime ? new Date(location.state.appointmentDateTime) : null)
            };
            setCurrentAppointmentDetails(appointmentDetails);
            hasLoadedAppointment.current = true;
            
            // Check appointment status from DB and flags from state
            const isCompletedFromState = location.state?.isCompleted === true;
            const isCancelledFromState = location.state?.isCancelled === true;
            const isReadOnlyFromState = location.state?.isReadOnly === true;
            
            const isCompletedFromDB = apptData.status === "completed";
            const isCancelledFromDB = apptData.status === "cancelled";
            
            // Mark as completed or read-only based on status
            if (isCompletedFromState || isCompletedFromDB) {
              setIsVisitCompleted(true);
              setCurrentDiagnosis(apptData.diagnosis || "");
              setCurrentPrescription(apptData.prescription || "");
            } else if (isCancelledFromState || isCancelledFromDB) {
              // For cancelled appointments, treat them as read-only like completed ones
              setIsVisitCompleted(true); // Using the same flag to disable inputs
              setCurrentDiagnosis(apptData.diagnosis || "Appointment cancelled");
              setCurrentPrescription(apptData.prescription || "");
            } else if (apptData.status === "ongoing") {
              setCurrentDiagnosis(apptData.diagnosis || "");
              setCurrentPrescription(apptData.prescription || "");
              setIsVisitCompleted(false);
            } else if (isReadOnlyFromState) {
              // Additional catch-all for any other states that should be read-only
              setIsVisitCompleted(true);
              setCurrentDiagnosis(apptData.diagnosis || "");
              setCurrentPrescription(apptData.prescription || "");
            }
          } else {
            // appointmentIdFromState was given, but no such appointment in DB
            console.warn(
              `PatientHistoryDashboard: Appointment details not found for ID: ${appointmentIdFromState}. Clearing current appointment focus.`
            );
            setCurrentAppointmentId(null);
            setCurrentAppointmentDetails(null);
            setIsVisitCompleted(false);
            setCurrentDiagnosis(""); // Clear diagnosis/prescription as context is lost
            setCurrentPrescription("");
            hasLoadedAppointment.current = true;
          }
        } else {
          // No appointmentId in location.state, or it's falsy (e.g., null, undefined, "")
          console.warn(
            "PatientHistoryDashboard: No valid appointmentId found in location.state. Any previously focused appointment will be cleared."
          );
          setCurrentAppointmentId(null);
          setCurrentAppointmentDetails(null);
          setIsVisitCompleted(false);
          setCurrentDiagnosis(""); // Clear diagnosis/prescription
          setCurrentPrescription("");
          hasLoadedAppointment.current = true;
        }        

        // Fetch general patient data, doctor's clinicId, medical history, reports
        let fetchedPatientData = null;
        
        // First try to get patient directly by document ID
        try {
          const directPatientDoc = await getDoc(doc(db, "users", patientId));
          if (directPatientDoc.exists()) {
            fetchedPatientData = directPatientDoc.data();
          }
        } catch (error) {
          console.log("Patient not found by direct ID, trying uid field query...");
        }
        
        // If not found by direct ID, try the uid field query
        if (!fetchedPatientData) {
          const patientQuery = query(
            collection(db, "users"),
            where("uid", "==", patientId)
          );
          const patientSnap = await getDocs(patientQuery);          
          
          if (patientSnap.empty) {
            // Check multiple sources for patient data to prevent "Patient not found" error
            
            // First check if we have patient data in location.state from DoctorDashboard
            if (location.state?.patientData) {
              fetchedPatientData = {
                name: location.state.patientData.name || "Unknown",
                email: location.state.patientData.email || "No email provided",
                phone: location.state.patientData.phone || "No phone provided",
                role: "patient",
                isNewPatient: true // Flag to indicate minimal data
              };
            } 
            // Then check if we have patient data in cached currentAppointmentDetails
            // Use a local constant instead of the state variable to avoid dependency issues
            else if (appointmentIdFromState && apptDocSnap?.exists()) {
              const apptData = apptDocSnap.data();
              fetchedPatientData = {
                name: apptData.patientName || "Unknown",
                email: apptData.patientEmail || "No email provided",
                phone: apptData.patientPhone || "No phone provided",
                role: "patient",
                isNewPatient: true // Flag to indicate minimal data
              };
            }
            // As a fallback, try to get fresh appointment details
            else if (location.state?.appointmentId) {
              try {
                const apptRef = doc(db, "appointments", location.state.appointmentId);
                const apptSnap = await getDoc(apptRef);
                if (apptSnap.exists()) {
                  const apptData = apptSnap.data();
                  fetchedPatientData = {
                    name: apptData.patientName || "Unknown",
                    email: apptData.patientEmail || "No email provided", 
                    phone: apptData.patientPhone || "No phone provided",
                    role: "patient",
                    isNewPatient: true // Flag to indicate minimal data
                  };
                }
              } catch (apptError) {
                console.error("Error fetching appointment details:", apptError);
              }
            }
            
            // If we still don't have any patient data, throw error
            if (!fetchedPatientData) {
              throw new Error("Patient not found");
            }
          } else {
            fetchedPatientData = patientSnap.docs[0].data();
          }
        }
        setPatientData(fetchedPatientData);

        const doctorSnap = await getDoc(
          doc(db, "doctors", auth.currentUser.uid)
        );
        if (!doctorSnap.exists()) throw new Error("Doctor profile not found");
        const clinicId = doctorSnap.data().clinicId;
        setCurrentClinicId(clinicId);

        // Fetch general medical history (completed appointments for this patient/clinic)
        await fetchMedicalHistory(clinicId);

        // Fetch reports and general diagnosis history
        const [reportsSnapshot, diagnosisSnapshot] = await Promise.all([
          getDocs(
            query(
              collection(db, "patientReports"),
              where("patientId", "==", patientId),
              where("clinicId", "==", clinicId)
            )
          ),
          getDocs(
            query(
              collection(db, "patientDiagnosis"),
              where("patientId", "==", patientId),
              where("clinicId", "==", clinicId)
            )
          ),
        ]);
        setReports(
          reportsSnapshot.docs
            .map((d) => ({
              id: d.id,
              ...d.data(),
              date: d.data().date?.toDate(),
            }))
            .sort((a, b) => b.date - a.date)
        );
        setDiagnosisHistory(
          diagnosisSnapshot.docs
            .map((d) => ({
              id: d.id,
              ...d.data(),
              date: d.data().date?.toDate(),
            }))
            .sort((a, b) => b.date - a.date)
        );      } catch (error) {
        console.error("Error loading patient dashboard data:", error);
        
        // Only show alert if it's not a "Patient not found" error that we've handled
        if (error.message !== "Patient not found" || !patientData) {
          alert("Error loading data: " + error.message);
          // Clear appointment-specific state on general error
          setCurrentAppointmentId(null);
          setCurrentAppointmentDetails(null);
          setIsVisitCompleted(false);
          setCurrentDiagnosis("");
          setCurrentPrescription("");
        }      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [patientId, navigate, fetchMedicalHistory, location.state]); // Remove currentAppointmentDetails and patientData to prevent infinite loop

  const openReportUpload = useCallback(() => {
    setInitialUploadType("report");
    setUploadModalOpen(true);
  }, []);

  const openPrescriptionUpload = useCallback(() => {
    setInitialUploadType("prescription"); // This could be 'document' or a more generic type
    setUploadModalOpen(true);
  }, []);

  const handleUploadSubmit = useCallback(
    async ({ uploadData: modalUploadData, file: modalFile, uploadType: modalUploadType }) => {
      if (isVisitCompleted) {
        alert("This visit is already completed. No further edits allowed.");
        return;
      }

      if (!modalFile || !patientId || !currentClinicId) {
        alert("Missing required information for upload.");
        return;
      }

      const fileExt = modalFile.name.split(".").pop();
      const fileName = `${Date.now()}_${Math.random()
        .toString(36)
        .substring(2, 8)}.${fileExt}`;
      const filePath = `${modalUploadType}s/${patientId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("patient-documents")
        .upload(filePath, modalFile, {
          cacheControl: "3600",
          upsert: false,
          contentType: modalFile.type,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("patient-documents")
        .getPublicUrl(filePath);

      await addDoc(collection(db, "patientReports"), {
        patientId,
        clinicId: currentClinicId,
        ...modalUploadData,
        type: modalUploadType,
        date: new Date(modalUploadData.date),
        fileUrl: urlData.publicUrl,
        filePath,
        createdAt: new Date(),
        uploadedBy: auth.currentUser.uid, // Track who uploaded
      });

      // Refresh the reports list
      const reportsSnapshot = await getDocs(
        query(
          collection(db, "patientReports"),
          where("patientId", "==", patientId),
          where("clinicId", "==", currentClinicId)
        )
      );
      setReports(
        reportsSnapshot.docs
          .map((d) => ({
            id: d.id,
            ...d.data(),
            date: d.data().date?.toDate(),
          }))
          .sort((a, b) => b.date - a.date)
      );
      alert("File uploaded successfully!");
    },
    [patientId, currentClinicId, isVisitCompleted]
  );

  const saveDiagnosis = useCallback(async () => {
    const diagnosisToSave = currentDiagnosisRef.current; // Use value from ref
    if (isVisitCompleted) {
      alert("This visit is already completed. No further edits allowed.");
      return;
    }
    if (!diagnosisToSave.trim()) {
      alert("Please enter diagnosis notes to save.");
      return;
    }

    try {
      const newDiagnosisEntry = {
        patientId,
        clinicId: currentClinicId,
        notes: diagnosisToSave, // Use from ref
        date: new Date(), // Timestamp of this interim save
        doctorId: auth.currentUser.uid,
      };

      const docRef = await addDoc(
        collection(db, "patientDiagnosis"),
        newDiagnosisEntry
      );
      setDiagnosisHistory((prev) =>
        [
          { id: docRef.id, ...newDiagnosisEntry, date: newDiagnosisEntry.date },
          ...prev,
        ].sort((a, b) => b.date - a.date)
      );
      alert(
        'Interim diagnosis saved successfully. Remember to "Complete Visit" to finalize.'
      );
    } catch (error) {
      console.error("Error saving interim diagnosis:", error);
      alert("Failed to save interim diagnosis: " + error.message);
    }
  }, [isVisitCompleted, patientId, currentClinicId]);
  const handleCompleteVisit = (e) => {
    if (e) e.preventDefault();
    if (e) e.stopPropagation();

    // Only check if visit is already completed
    if (isVisitCompleted) {
      alert("This visit is already completed");
      return;
    }

    // Check if both fields are empty - show warning modal instead of direct confirm
    if (!currentDiagnosis.trim() && !currentPrescription.trim()) {
      setEmptyFieldsWarningOpen(true);
      return;
    }

    // Otherwise, open confirmation modal directly
    setConfirmModalOpen(true);
  };
  const confirmCompleteVisit = async () => {
    setLoading(true);
    try {
      // First get the doctor's name - let's ensure we have this data
      let doctorName = "Doctor";
      try {
        const doctorDoc = await getDoc(
          doc(db, "doctors", auth.currentUser.uid)
        );
        if (doctorDoc.exists() && doctorDoc.data().name) {
          doctorName = doctorDoc.data().name;
        }
      } catch (err) {
        console.warn("Could not fetch doctor name:", err);
      }

      // If we don't have currentAppointmentId, attempt to find the appointment
      // based on patientId and status (pending or ongoing)
      let appointmentId = currentAppointmentId;
      
      if (!appointmentId) {
        console.log("No appointment ID found, searching for active appointment for this patient");
        
        // Find a pending or ongoing appointment for this patient
        const apptQuery = query(
          collection(db, "appointments"),
          where("patientId", "==", patientId),
          where("status", "in", ["pending", "ongoing"])
        );
        const apptSnapshots = await getDocs(apptQuery);
        
        if (!apptSnapshots.empty) {
          // Use the first pending/ongoing appointment found
          const apptDoc = apptSnapshots.docs[0];
          appointmentId = apptDoc.id;
          
          // Update the state to reflect this appointment
          setCurrentAppointmentId(appointmentId);
          setCurrentAppointmentDetails({ id: appointmentId, ...apptDoc.data() });
          
          console.log("Found active appointment ID:", appointmentId);
        } else {
          throw new Error("No active appointment found for this patient");
        }
      } else {
        console.log("Using existing appointment ID:", appointmentId);
      }
      
      // Get the appointment references
      const appointmentRef = doc(db, "appointments", appointmentId);
      const existingAppointment = await getDoc(appointmentRef);
      if (!existingAppointment.exists()) {
        throw new Error("Appointment not found");
      }

      // Create completion data
      const completionData = {
        status: "completed",
        diagnosis: currentDiagnosis.trim() || "N/A",
        prescription: currentPrescription.trim() || "N/A",
        completedAt: new Date(),
        lastUpdated: new Date(),
        doctorId: auth.currentUser.uid,
        doctorName: doctorName,
      };

      console.log("Updating appointment with data:", completionData);

      // Update Firestore document
      await updateDoc(appointmentRef, completionData);
      console.log("Firestore update successful");      // Update Realtime Database
      if (currentClinicId) {
        const clinicAppointmentRef = ref(
          database,
          `clinics/${currentClinicId}/appointments/${appointmentId}`
        );
          await dbUpdate(clinicAppointmentRef, {
          ...completionData,
          // Convert Date objects to timestamps for Realtime DB
          completedAt: Date.now(),
          lastUpdated: Date.now(),
          // Ensure appointmentDate is properly updated for the AdminDashboard
          appointmentDate: existingAppointment.data().dateTime?.toDate()?.getTime() || Date.now(),
        });
        console.log("Realtime Database update successful");
        
        // Update the queue after completing the appointment
        await updateQueueAfterAppointmentChange(currentClinicId, appointmentId, "completed");
      } else {
        console.warn("Missing clinicId, skipping Realtime Database update");
      }

      // Update UI states
      setIsVisitCompleted(true);
      
      // Save current appointment ID if it wasn't already set
      if (!currentAppointmentId) {
        setCurrentAppointmentId(appointmentId);
      }
      
      // Refresh medical history to include this completed visit
      const completedAppointment = {
        id: appointmentId,
        ...existingAppointment.data(),
        ...completionData,
        dateTime: existingAppointment.data().dateTime?.toDate() || new Date(),
      };
      
      // Update medical history
      setMedicalHistory(prev => {
        // Remove if already exists, then add at the beginning
        const filtered = prev.filter(item => item.id !== appointmentId);
        return [completedAppointment, ...filtered];
      });
      
      // Update the current appointment details
      setCurrentAppointmentDetails(prev => ({
        ...(prev || {}), // Handle the case where prev might be null
        id: appointmentId,
        status: "completed",
        diagnosis: currentDiagnosis,
        prescription: currentPrescription,
        completedAt: new Date()
      }));      // Close the confirmation modal
      setConfirmModalOpen(false);

      // Show success message
      alert("Visit completed successfully!");
      
      // Auto-navigate to history tab
      setActiveTab("history");
        // Set flags in sessionStorage to notify DoctorDashboard that an appointment was completed
      sessionStorage.setItem('appointmentJustCompleted', 'true');
      sessionStorage.setItem('justCompletedAppointmentId', appointmentId);
      
    } catch (error) {
      console.error("Completion error:", error);
      alert("Failed to complete visit: " + error.message);
      setConfirmModalOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeDiagnosis = useCallback(
    (e) => {
      if (isVisitCompleted) {
        alert("This visit is already completed. No further edits allowed.");
        return;
      }
      setCurrentDiagnosis(e.target.value);
    },
    [isVisitCompleted]
  );

  const handleChangePrescription = useCallback(
    (e) => {
      if (isVisitCompleted) {
        alert("This visit is already completed. No further edits allowed.");
        return;
      }
      setCurrentPrescription(e.target.value);
    },
    [isVisitCompleted]
  );

  const DiagnosisHistory = () => (
    <SectionCard>
      <SectionHeader>
        <h3>Past Diagnosis Notes (Interim)</h3>
      </SectionHeader>
      <TimelineContainer>
        {diagnosisHistory.length > 0 ? (
          diagnosisHistory.map((diag) => (
            <TimelineItem key={diag.id}>
              <TimelineDot />
              <TimelineContent>
                <VisitDate>
                  {diag.date
                    ? format(diag.date, "MMM dd, yyyy, p")
                    : "Date N/A"}
                </VisitDate>
                <DiagnosisNotes>{diag.notes}</DiagnosisNotes>
                {diag.doctorName && (
                  <VisitDetail>Noted by: {diag.doctorName}</VisitDetail>
                )}
              </TimelineContent>
            </TimelineItem>
          ))
        ) : (
          <div
            style={{
              textAlign: "center",
              padding: "2rem",
              color: TextSecondary,
            }}
          >
            No interim diagnosis notes found. Completed visit details are in
            Medical History.
          </div>
        )}
      </TimelineContainer>
    </SectionCard>
  );

  const ReportsOverview = useCallback(
    () => (
      <SectionCard>
        <SectionHeader>
          <h3>Patient Documents</h3>
          <ButtonGroup>
            <ModernButton
              onClick={openReportUpload}
              disabled={isVisitCompleted || loading}
            >
              <FaFileMedical /> Upload Report
            </ModernButton>
            
          </ButtonGroup>
        </SectionHeader>
        <DocumentsGrid>
          {reports.length > 0 ? (
            reports.map((doc) => (
              <DocumentCard key={doc.id}>
                <DocIcon>
                  {doc.type === "report" ? (
                    <FaFilePdf />
                  ) : (
                    <FaPrescriptionBottleAlt />
                  )}
                </DocIcon>
                <DocContent>
                  <DocTitle>{doc.title}</DocTitle>
                  <DocMeta>
                    <span>
                      {doc.date ? format(doc.date, "MMM dd, yyyy") : "Date N/A"}
                    </span>
                    <span>Type: {doc.type}</span>
                  </DocMeta>
                  <DocActions>
                    <a
                      href={
                        doc.fileUrl ||
                        (doc.filePath
                          ? supabase.storage
                              .from("patient-documents")
                              .getPublicUrl(doc.filePath).data.publicUrl
                          : "#")
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (!doc.fileUrl && !doc.filePath) {
                          e.preventDefault();
                          alert("File URL not available");
                        }
                      }}
                    >
                      <FaDownload /> Download
                    </a>
                  </DocActions>
                  {doc.notes && <DocNotes>Notes: {doc.notes}</DocNotes>}
                </DocContent>
              </DocumentCard>
            ))
          ) : (
            <div
              style={{
                textAlign: "center",
                padding: "2rem",
                color: TextSecondary,
              }}
            >
              No documents available for this patient.
            </div>
          )}
        </DocumentsGrid>
      </SectionCard>
    ),
    [reports, openReportUpload, openPrescriptionUpload, isVisitCompleted, loading]
  );

  // Add this function to check if the appointment has been completed externally
  const checkAppointmentStatus = useCallback(async (appointmentId) => {
    if (!appointmentId) return;
    
    try {
      const appointmentRef = doc(db, "appointments", appointmentId);
      const snapshot = await getDoc(appointmentRef);
      
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.status === "completed" && !isVisitCompleted) {
          // Update local state to reflect completed status
          setIsVisitCompleted(true);
          setCurrentAppointmentDetails(prev => ({
            ...prev,
            ...data,
            status: "completed"
          }));
          
          // Maybe show a notification that the appointment was completed elsewhere
          console.log("This appointment has been completed in another window/session.");
        }
      }
    } catch (error) {
      console.error("Error checking appointment status:", error);
    }
  }, [isVisitCompleted]);

  // Add this effect to periodically check appointment status
  useEffect(() => {
    if (!currentAppointmentId || isVisitCompleted) return;
    
    // Check status initially
    checkAppointmentStatus(currentAppointmentId);
    
    // Set up periodic check every 30 seconds
    const intervalId = setInterval(() => {
      checkAppointmentStatus(currentAppointmentId);
    }, 30000);
    
    return () => clearInterval(intervalId);
  }, [currentAppointmentId, isVisitCompleted, checkAppointmentStatus]);

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <GlobalStyle />
        <LoadingContainer>
          <CircularProgress size={60} />
          <p>Loading patient data...</p>
        </LoadingContainer>
      </ThemeProvider>
    );
  }

  if (!patientData) {
    return (
      <ThemeProvider theme={theme}>
        <GlobalStyle />
        <LoadingContainer>
          <p>Patient data could not be loaded or patient not found.</p>
          <ModernButton
            onClick={() => navigate(-1)}
            style={{ marginTop: "1rem" }}
          >
            Go Back
          </ModernButton>
        </LoadingContainer>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <DashboardContainer>
        <>
          <Header>
            <ModernButton
              onClick={() => navigate(-1)}
              style={{ marginRight: "auto" }}
              disabled={loading}
            >
              ← Back
            </ModernButton>
            <HeaderContent>
              <h1>{patientData?.name}'s Profile</h1>
              {patientData?.isNewPatient && (
                <div style={{ 
                  backgroundColor: "#e3f2fd", 
                  color: "#0d47a1", 
                  padding: "0.5rem 1rem", 
                  borderRadius: "4px", 
                  marginBottom: "0.5rem",
                  fontSize: "0.9rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem"
                }}>
                  <span style={{ fontWeight: "bold" }}>New Patient:</span> 
                  <span>Limited information available. Appointment created by admin.</span>
                </div>
              )}
              <PatientStats>
                <StatItem>
                  <span>Completed Visits</span>
                  <strong>{medicalHistory.length}</strong>
                </StatItem>
                <StatItem>
                  <span>Documents</span>
                  <strong>{reports.length}</strong>
                </StatItem>
                <StatItem>
                  <span>Interim Notes</span>
                  <strong>{diagnosisHistory.length}</strong>
                </StatItem>
              </PatientStats>
            </HeaderContent>            <div style={{ marginLeft: "1rem" }}>
              {!isVisitCompleted && (
                <CompleteButton
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleCompleteVisit(e);
                  }}
                  disabled={loading}
                  title="Mark visit as completed"
                >
                  <FaCheckCircle /> Complete
                </CompleteButton>
              )}
            </div>
          </Header>
          <ContentWrapper>
            <Sidebar>
              <ProfileCard>
                <PatientAvatar>
                  {patientData?.photoURL ? (
                    <img src={patientData.photoURL} alt={patientData.name} />
                  ) : (
                    <FaUserMd size={40} /> // Default icon
                  )}
                </PatientAvatar>
                <ProfileInfo>
                  <h2>{patientData?.name}</h2>
                  <ProfileMeta>
                    <MetaItem>
                      <FaPhone /> {patientData?.phone || "N/A"}
                    </MetaItem>
                    <MetaItem>
                      <FaEnvelope /> {patientData?.email || "N/A"}
                    </MetaItem>
                    <MetaItem>
                      <span>Age:</span> {patientData?.age || "N/A"}
                    </MetaItem>
                    <MetaItem>
                      <span>Gender:</span> {patientData?.gender || "N/A"}
                    </MetaItem>
                  </ProfileMeta>
                </ProfileInfo>
              </ProfileCard>
            </Sidebar>
            <MainContent>
              <Tabs>
                <Tab
                  active={activeTab === "overview"}
                  onClick={() => setActiveTab("overview")}
                >
                  <FaStethoscope /> Consultation
                </Tab>
                <Tab
                  active={activeTab === "history"}
                  onClick={() => setActiveTab("history")}
                >
                  <FaHistory /> Medical History
                </Tab>
                <Tab
                  active={activeTab === "documents"}
                  onClick={() => setActiveTab("documents")}
                >
                  <FaFileMedical /> Documents
                </Tab>
                <Tab
                  active={activeTab === "ai-chatbot"}
                  onClick={() => setActiveTab("ai-chatbot")}
                >
                  <FaRocketchat /> AI Assistant
                </Tab>
              </Tabs>

              {activeTab === "overview" && (
                <OverviewGrid>
                  {/* Add appointment queue information */}                  {/* Appointment information box removed */}

                  <MemoizedDiagnosisWorkspace
                    currentDiagnosis={currentDiagnosis}
                    currentPrescription={currentPrescription}
                    isVisitCompleted={isVisitCompleted}
                    loading={loading}
                    onDiagnosisChange={handleChangeDiagnosis}
                    onPrescriptionChange={handleChangePrescription}
                    onSaveDiagnosis={saveDiagnosis}
                    onAttachReport={openReportUpload}
                    onCompleteVisit={handleCompleteVisit} // Pass the handler as a prop
                    currentAppointmentDetails={currentAppointmentDetails} // Pass appointment details
                  />
                  <DiagnosisHistory /> {/* Shows interim saved notes */}
                </OverviewGrid>
              )}

              {activeTab === "history" && (
                <SectionCard>
                  <SectionHeader>
                    <h3>Completed Medical Visits</h3>
                  </SectionHeader>
                  <TimelineContainer>
                    {medicalHistory.length > 0 ? (
                      medicalHistory
                        .sort((a, b) => {
                          // Ensure we're comparing valid dates
                          const dateA =
                            a.dateTime instanceof Date
                              ? a.dateTime
                              : new Date(a.dateTime);
                          const dateB =
                            b.dateTime instanceof Date
                              ? b.dateTime
                              : new Date(b.dateTime);
                          return dateB - dateA; // Sort by date descending (newest first)
                        })
                        .map((visit) => (
                          <TimelineItem key={visit.id}>
                            <TimelineDot />
                            <TimelineContent>
                              <VisitDate>
                                {visit.dateTime &&
                                !isNaN(new Date(visit.dateTime).getTime())
                                  ? format(
                                      new Date(visit.dateTime),
                                      "MMM dd, yyyy, p"
                                    )
                                  : visit.completedAt &&
                                    !isNaN(
                                      new Date(visit.completedAt).getTime()
                                    )
                                  ? format(
                                      new Date(visit.completedAt),
                                      "MMM dd, yyyy, p"
                                    ) + " (completion time)"
                                  : "Date N/A"}
                              </VisitDate>
                              <VisitReason>
                                {visit.reasonForVisit || "Consultation"}
                              </VisitReason>
                              {/* Updated diagnosis and prescription display */}
                              <div style={{ margin: "0.75rem 0" }}>
                                {visit.diagnosis && (
                                  <p>
                                    <strong>Diagnosis:</strong>{" "}
                                    {visit.diagnosis}
                                  </p>
                                )}
                                {visit.prescription && (
                                  <p>
                                    <strong>Prescription:</strong>{" "}
                                    {visit.prescription}
                                  </p>
                                )}
                              </div>
                              {visit.doctorName && (
                                <VisitDetail>
                                  <strong>Doctor:</strong> {visit.doctorName}
                                </VisitDetail>
                              )}
                              <StatusBadge
                                status="completed"
                                style={{ marginTop: "0.5rem" }}
                              >
                                <FaCheckCircle
                                  style={{ marginRight: "0.3rem" }}
                                />{" "}
                                Completed
                              </StatusBadge>
                            </TimelineContent>
                          </TimelineItem>
                        ))
                    ) : (
                      <div
                        style={{
                          textAlign: "center",
                          padding: "2rem",
                          color: TextSecondary,
                        }}
                      >
                        No completed medical visits found.
                      </div>
                    )}
                  </TimelineContainer>
                </SectionCard>
              )}

              {activeTab === "documents" && <ReportsOverview />}

              {activeTab === "ai-chatbot" && (
                <SectionCard>
                  <AIChatbot
                    patientData={patientData}
                    medicalHistory={medicalHistory} // Completed visits
                    reports={reports} // Uploaded documents
                    diagnosisHistory={diagnosisHistory} // Interim notes
                    currentDiagnosis={currentDiagnosis} // Live diagnosis text
                    currentPrescription={currentPrescription} // Live prescription text
                  />
                </SectionCard>
              )}
            </MainContent>
          </ContentWrapper>

          {/* Add the Completion Confirmation Modal */}
          <Modal
            open={confirmModalOpen}
            onClose={() => setConfirmModalOpen(false)}
          >
            <ModalContent style={{ maxWidth: "400px" }}>
              <h3 style={{ marginBottom: "1rem", textAlign: "center" }}>
                Complete Visit
              </h3>
              <p style={{ marginBottom: "1.5rem", textAlign: "center" }}>
                Are you sure you want to complete this visit? This action cannot
                be undone.
              </p>
              <ButtonGroup>
                <ModernButton
                  secondary
                  onClick={() => setConfirmModalOpen(false)}
                  disabled={loading}
                >
                  Cancel
                </ModernButton>
                <CompleteButton
                  onClick={confirmCompleteVisit}
                  disabled={loading}
                >
                  {loading ? "Processing..." : "Complete Visit"}
                </CompleteButton>
              </ButtonGroup>
            </ModalContent>
          </Modal>

          {/* Empty Fields Warning Modal */}
          <Modal
            open={emptyFieldsWarningOpen}
            onClose={() => setEmptyFieldsWarningOpen(false)}
          >
            <ModalContent style={{ maxWidth: "400px" }}>
              <h3 style={{ marginBottom: "1rem", textAlign: "center" }}>
                Warning
              </h3>
              <p style={{ marginBottom: "1.5rem", textAlign: "center" }}>
                Both diagnosis and prescription are empty. Do you still want to complete this visit?
              </p>
              <ButtonGroup>
                <ModernButton
                  secondary
                  onClick={() => setEmptyFieldsWarningOpen(false)}
                  disabled={loading}
                >
                  Cancel
                </ModernButton>
                <CompleteButton
                  onClick={() => {
                    setEmptyFieldsWarningOpen(false);
                    setConfirmModalOpen(true);
                  }}
                  disabled={loading}
                >
                  Continue
                </CompleteButton>
              </ButtonGroup>
            </ModalContent>
          </Modal>

          <UploadModal
            open={uploadModalOpen}
            onClose={() => setUploadModalOpen(false)}
            onSubmit={handleUploadSubmit}
            initialUploadType={initialUploadType}
          />
        </>
      </DashboardContainer>
    </ThemeProvider>
  );
};

// Styled Components
const StyledDiagnosisInput = styled.textarea`
  width: 100%;
  min-height: 120px;
  padding: 1rem; // Adjusted padding
  border: 1px solid ${BorderColor};
  border-radius: 8px;
  font-size: 1rem;
  line-height: 1.6;
  text-align: left !important;
  direction: ltr !important;
  box-sizing: border-box;
  resize: vertical;

  &:focus {
    outline: none;
    border-color: ${PrimaryColor};
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
  }

  &::placeholder {
    text-align: left;
    vertical-align: top;
    padding-top: 0;
    color: ${TextSecondary};
  }

  &:disabled,
  &[readOnly] {
    background-color: #f8f9fa; // Lighter disabled background
    color: #6c757d;
    cursor: not-allowed;
    border-color: ${BorderColor};
    box-shadow: none;
    opacity: 0.7;
  }
`;

const StyledPrescriptionTextarea = styled.textarea`
  width: 100%;
  min-height: 120px;
  padding: 1rem; // Adjusted padding
  border: 1px solid ${BorderColor};
  border-radius: 8px;
  font-size: 1rem;
  line-height: 1.6;
  text-align: left !important;
  direction: ltr !important;
  resize: vertical;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: ${PrimaryColor};
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
  }

  &::placeholder {
    text-align: left;
    vertical-align: top;
    padding-top: 0;
    color: ${TextSecondary};
  }

  &:disabled,
  &[readOnly] {
    background-color: #f8f9fa; // Lighter disabled background
    color: #6c757d;
    cursor: not-allowed;
    border-color: ${BorderColor};
    box-shadow: none;
    opacity: 0.7;
  }
`;

const DiagnosisEditor = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem; // Spacing between diagnosis, prescription, and action bar
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem; // Adjusted margin
  gap: 1rem;

  h3 {
    font-size: 1.25rem; // Slightly larger
    color: ${TextPrimary};
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.5rem; // Icon spacing
  }
`;

const ActionBar = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-start; // Align buttons to the start
  align-items: center;
  margin-top: 1rem; // Add some space above action bar
`;

// ... (DiagnosisNotes, Attachments, AttachmentItem remain the same)
const DiagnosisNotes = styled.div`
  white-space: pre-wrap;
  line-height: 1.6;
  color: ${TextPrimary};
  background-color: #f9f9f9; // Slight background for notes
  padding: 0.75rem;
  border-radius: 4px;
  margin-top: 0.5rem;
`;

const DashboardContainer = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: ${BackgroundLight}; // Ensure main background is light
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column; // Stack spinner and text
  justify-content: center;
  align-items: center;
  height: 100vh;
  gap: 1rem; // Space between spinner and text
  color: ${TextSecondary};
`;

const Header = styled.header`
  padding: 1rem 1.5rem; // Slightly reduced padding
  background: white;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.07); // Softer shadow
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky; // Make header sticky
  top: 0;
  z-index: 1000; // Ensure it's above other content
`;

const HeaderContent = styled.div`
  flex: 1;
  text-align: center;
  margin: 0 1rem; // Adjusted margin

  h1 {
    font-size: 1.5rem; // Adjusted size
    color: ${TextPrimary};
    margin-bottom: 0.25rem; // Reduced margin
  }
`;

const PatientStats = styled.div`
  display: flex;
  gap: 1rem; // Reduced gap
  justify-content: center; // Center stats under the title
`;

const StatItem = styled.div`
  text-align: center;
  padding: 0.5rem 1rem; // Reduced padding
  background: ${BackgroundLight}; // Consistent light background
  border-radius: 6px; // Softer radius
  display: flex;
  flex-direction: column;
  align-items: center;

  span {
    display: block;
    font-size: 0.8rem; // Smaller label
    color: ${TextSecondary};
    margin-bottom: 0.1rem;
  }

  strong {
    font-size: 1.25rem; // Slightly smaller stat number
    color: ${PrimaryColor};
  }
`;

const ContentWrapper = styled.div`
  display: flex;
  flex: 1;
  gap: 1.5rem; // Adjusted gap
  padding: 1.5rem; // Adjusted padding
  overflow-y: auto; // Allow content to scroll if header is sticky
`;

const Sidebar = styled.aside`
  width: 280px; // Slightly narrower
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  position: sticky; // Make sidebar sticky
  top: 70px; // Adjust based on header height (approx 60px + padding)
  height: calc(100vh - 85px); // Adjust height considering header and padding
  overflow-y: auto; // Allow sidebar to scroll independently
`;

const ProfileCard = styled.div`
  background: white;
  padding: 1.5rem; // Adjusted padding
  border-radius: 10px; // Softer radius
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
`;

const PatientAvatar = styled.div`
  width: 100px; // Smaller avatar
  height: 100px;
  border-radius: 50%;
  background: ${BackgroundLight};
  margin: 0 auto 1rem; // Adjusted margin
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 3px solid white; // Avatar border
  box-shadow: 0 0 5px rgba(0, 0, 0, 0.1);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  svg {
    color: ${PrimaryColor};
    font-size: 2rem; // Adjusted icon size
  }
`;

const ProfileInfo = styled.div`
  text-align: center;

  h2 {
    font-size: 1.25rem; // Adjusted size
    margin-bottom: 0.75rem; // Adjusted margin
    color: ${TextPrimary};
  }
`;

const ProfileMeta = styled.div`
  display: grid;
  gap: 0.5rem; // Reduced gap
  font-size: 0.9rem; // Base size for meta items
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center; // Align icon and text
  gap: 0.5rem; // Space between icon and text
  padding: 0.5rem 0; // Adjusted padding
  border-bottom: 1px solid ${BorderColor};
  color: ${TextSecondary}; // Default color for meta text

  &:last-child {
    border-bottom: none; // No border for the last item
  }

  span:first-child {
    // For labels like "Age:"
    font-weight: 500;
    color: ${TextPrimary};
    min-width: 70px; // Ensure labels align
  }

  svg {
    color: ${PrimaryColor};
    font-size: 1rem; // Smaller icons
  }
`;

const MainContent = styled.main`
  flex: 1;
  background: white;
  border-radius: 10px;
  padding: 1.5rem; // Adjusted padding
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  min-width: 0; // Prevents flexbox overflow issues
`;

const Tabs = styled.div`
  display: flex;
  gap: 0.5rem; // Reduced gap
  margin-bottom: 1.5rem;
  border-bottom: 1px solid ${BorderColor}; // Lighter border
`;

const Tab = styled.div`
  padding: 0.75rem 1.25rem; // Adjusted padding
  cursor: pointer;
  border-bottom: 3px solid
    ${({ active }) => (active ? PrimaryColor : "transparent")};
  color: ${({ active }) => (active ? PrimaryColor : TextSecondary)};
  font-weight: ${({ active }) => (active ? "600" : "500")}; // Bolder active tab
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
  font-size: 0.95rem; // Slightly smaller tab text

  &:hover {
    color: ${PrimaryColor};
    background-color: #f0f4ff; // Light hover background
    border-bottom-color: ${({ active }) =>
      active ? PrimaryColor : SecondaryColor};
  }
`;

const OverviewGrid = styled.div`
  display: grid;
  gap: 1.5rem; // Adjusted gap
`;

const SectionCard = styled.div`
  background: white; // Ensure card background is white if main content isn't
  padding: 1.5rem;
  border-radius: 10px;
  border: 1px solid ${BorderColor}; // Add subtle border instead of shadow for inner cards
`;

const TimelineContainer = styled.div`
  position: relative;
  padding-left: 1.5rem; // Adjusted padding

  &::before {
    content: "";
    position: absolute;
    left: 5px; // Adjusted position
    top: 0;
    height: 100%;
    width: 2px;
    background: ${BorderColor};
  }
`;

const TimelineItem = styled.div`
  position: relative;
  margin-bottom: 1.5rem; // Adjusted margin

  &:last-child {
    margin-bottom: 0;
  }
`;

const TimelineDot = styled.div`
  width: 12px; // Smaller dot
  height: 12px;
  border-radius: 50%;
  background: ${PrimaryColor};
  border: 2px solid white; // Dot border
  position: absolute;
  left: -23px; // Adjusted position
  top: 6px; // Adjusted position
`;

const TimelineContent = styled.div`
  background: ${BackgroundLight}; // Consistent light background
  border-radius: 8px;
  padding: 1rem; // Adjusted padding
  margin-left: 0.5rem; // Reduced margin
  border: 1px solid ${BorderColor}; // Subtle border for content
`;

const VisitDate = styled.div`
  font-size: 0.85rem; // Smaller date
  color: ${PrimaryColor};
  font-weight: 600; // Bolder date
  margin-bottom: 0.25rem;
`;

const VisitReason = styled.div`
  font-weight: 600; // Bolder reason
  color: ${TextPrimary};
  margin-bottom: 0.5rem;
  font-size: 1rem;
`;

const VisitDetail = styled.div`
  font-size: 0.9rem;
  color: ${TextSecondary};
  line-height: 1.5;
  margin: 0.25rem 0;

  strong {
    color: ${TextPrimary}; // Make strong text darker
  }
`;

const DocumentsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(
    auto-fill,
    minmax(280px, 1fr)
  ); // Adjusted minmax
  gap: 1rem; // Adjusted gap
  margin-top: 1rem; // Adjusted margin
`;

const DocumentCard = styled.div`
  display: flex;
  align-items: flex-start; // Align items to top
  padding: 1rem;
  border: 1px solid ${BorderColor};
  border-radius: 8px;
  transition: box-shadow 0.2s ease, transform 0.2s ease; // Added transform
  background-color: white;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08); // Enhanced hover shadow
  }
`;

const DocIcon = styled.div`
  svg {
    font-size: 1.75rem; // Adjusted icon size
    color: ${PrimaryColor};
    margin-right: 1rem;
    margin-top: 0.25rem; // Align icon better with text
  }
`;

const DocContent = styled.div`
  flex: 1;
  min-width: 0; // For text truncation if needed
`;

const DocTitle = styled.h4`
  margin: 0 0 0.25rem;
  color: ${TextPrimary};
  font-size: 1rem; // Adjusted size
  font-weight: 600;
  white-space: nowrap; // Prevent title from wrapping
  overflow: hidden;
  text-overflow: ellipsis; // Add ellipsis for long titles
`;

const DocMeta = styled.div`
  display: flex;
  justify-content: space-between;
  color: ${TextSecondary};
  font-size: 0.8rem; // Smaller meta
  margin-bottom: 0.5rem;
  flex-wrap: wrap; // Allow meta to wrap on small cards
`;

const DocActions = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-top: 0.75rem; // Space above actions

  a {
    color: ${PrimaryColor};
    text-decoration: none;
    display: inline-flex; // Changed to inline-flex
    align-items: center;
    gap: 0.3rem; // Reduced gap
    font-weight: 500;
    font-size: 0.9rem; // Adjusted size

    &:hover {
      text-decoration: underline;
      color: ${SecondaryColor}; // Darker hover for links
    }
  }
`;

const DocNotes = styled.div`
  font-size: 0.85rem;
  color: ${TextSecondary};
  margin-top: 0.5rem;
  padding: 0.5rem;
  background: ${BackgroundLight};
  border-radius: 4px;
  border-left: 3px solid ${AccentColor}; // Accent border for notes
  max-height: 60px; // Limit height
  overflow-y: auto; // Allow scroll for long notes
`;

const ModalContent = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: clamp(300px, 90vw, 550px); // Responsive width
  background: white;
  padding: 1.5rem 2rem; // Adjusted padding
  border-radius: 12px;
  box-shadow: 0 5px 25px rgba(0, 0, 0, 0.15); // Softer shadow

  h2 {
    margin-bottom: 1.5rem;
    color: ${TextPrimary};
    font-size: 1.5rem; // Adjusted size
    text-align: center; // Center modal title
  }
`;

const UploadForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.25rem; // Adjusted gap
`;

const FormGroup = styled.div`
  label {
    display: block;
    margin-bottom: 0.3rem; // Reduced margin
    font-weight: 500;
    color: ${TextPrimary};
    font-size: 0.9rem; // Smaller label
  }

  input[type="text"],
  input[type="date"],
  textarea {
    width: 100%;
    padding: 0.6rem 0.8rem; // Adjusted padding
    border: 1px solid ${BorderColor};
    border-radius: 6px; // Softer radius
    font-size: 0.95rem; // Adjusted font size
    box-sizing: border-box;

    &:focus {
      outline: none;
      border-color: ${PrimaryColor};
      box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
    }
  }

  textarea {
    resize: vertical;
    min-height: 80px; // Adjusted min-height
  }
`;

const FileInput = styled.div`
  position: relative;
  border: 2px dashed ${BorderColor};
  border-radius: 8px;
  padding: 1rem; // Adjusted padding
  text-align: center;
  transition: all 0.2s ease;
  background-color: ${BackgroundLight}; // Light background for dropzone

  &:hover {
    border-color: ${PrimaryColor};
    background: #e9f0ff; // Lighter blue hover
  }

  input[type="file"] {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
`;

const FileLabel = styled.span`
  color: ${PrimaryColor};
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.95rem;
`;

const FileName = styled.div`
  margin-top: 0.5rem;
  font-size: 0.85rem;
  color: ${TextSecondary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const UploadProgress = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem; // Adjusted gap
  margin: 0.5rem 0; // Adjusted margin

  span {
    font-size: 0.85rem;
    color: ${TextSecondary};
  }

  .MuiLinearProgress-root {
    // Target MUI component directly for specific styling
    flex-grow: 1; // Make progress bar take available space
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem; // Adjusted gap
  margin-top: 1rem;
`;

const ModernButton = styled.button`
  padding: 0.6rem 1.2rem; // Adjusted padding
  border: 1px solid transparent; // Add border for consistency, make it transparent initially
  border-radius: 6px;
  background: ${({ secondary, danger }) =>
    danger ? "#dc3545" : secondary ? TextSecondary : PrimaryColor};
  color: white;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center; // Ensure text and icon are centered
  gap: 0.5rem;
  transition: all 0.2s ease;
  font-size: 0.9rem; // Adjusted font size
  line-height: 1.5; // Ensure text is vertically centered

  &:hover:not(:disabled) {
    background: ${({ secondary, danger }) =>
      danger ? "#c82333" : secondary ? "#546174" : SecondaryColor};
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    background-color: #adb5bd; // Clearer disabled state
    border-color: #adb5bd;
  }

  // Example for a secondary button with outline style
  ${({ outline, secondary }) =>
    outline &&
    secondary &&
    `
    background: transparent;
    color: ${TextSecondary};
    border-color: ${TextSecondary};
    &:hover:not(:disabled) {
      background: ${TextSecondary};
      color: white;
    }
  `}

  ${({ outline, danger }) =>
    outline &&
    danger &&
    `
    background: transparent;
    color: #dc3545;
    border-color: #dc3545;
    &:hover:not(:disabled) {
      background: #dc3545;
      color: white;
    }
  `}

  ${({ fullWidth }) =>
    fullWidth &&
    `
    width: 100%;
  `}
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: ${TextPrimary};
`;

// const TextArea = styled.textarea`
//   width: 100%;
//   padding: 10px;
//   border: 1px solid #ccc;
//   border-radius: 4px;
//   font-size: 1rem;
//   min-height: 100px;
//   resize: vertical;
//   &:disabled {
//     background-color: #f5f5f5;
//     cursor: not-allowed;
//   }
// `;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.75rem;
  border-radius: 50px;
  font-size: 0.85rem;
  font-weight: 500;
  background: ${(props) =>
    props.status === "completed" ? "#DCFCE7" : "#FEF3C7"};
  color: ${(props) => (props.status === "completed" ? "#166534" : "#92400E")};
`;

const CompleteButton = styled(ModernButton)`
  background-color: #10b981;

  &:hover:not(:disabled) {
    background-color: #059669;
  }
`;

const DiagnosisWorkspaceComponent = ({
  currentDiagnosis,
  currentPrescription,
  isVisitCompleted,
  loading,
  onDiagnosisChange,
  onPrescriptionChange,
  onSaveDiagnosis,
  onAttachReport,
  onCompleteVisit,
  currentAppointmentDetails, // Add this prop
}) => {
  // Map the prop to the expected handler name
  const handleAttachReport = onAttachReport;
  
  const handleCompleteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onCompleteVisit(e);
  };
  
  return (
    <SectionCard>      <SectionHeader>
        <h3>
          <FaStethoscope /> Current Consultation Notes
        </h3>
        {isVisitCompleted && currentAppointmentDetails?.status === "completed" && (
          <StatusBadge status="completed">
            <FaCheck style={{ marginRight: "0.3rem" }} /> Completed
          </StatusBadge>
        )}
        {currentAppointmentDetails?.status === "cancelled" && (
          <StatusBadge status="cancelled" style={{ background: '#ffebee', color: '#c62828' }}>
            <FaTimes style={{ marginRight: "0.3rem" }} /> Cancelled
          </StatusBadge>
        )}
      </SectionHeader>
      <DiagnosisEditor>
        <FormGroup>
          <Label htmlFor="diagnosis-input">
            Clinical Findings & Diagnosis:
          </Label>
          <StyledDiagnosisInput
            id="diagnosis-input"
            value={currentDiagnosis}
            onChange={onDiagnosisChange}
            disabled={isVisitCompleted || loading}
            readOnly={isVisitCompleted}
            placeholder="Enter clinical findings and diagnosis..."
          />
        </FormGroup>
        <FormGroup>
          <Label htmlFor="prescription-input">Prescription & Advice:</Label>
          <StyledPrescriptionTextarea
            id="prescription-input"
            value={currentPrescription}
            onChange={onPrescriptionChange}
            placeholder="Enter medication, dosage, instructions, and other advice..."
            disabled={isVisitCompleted || loading}
            readOnly={isVisitCompleted}
          />
        </FormGroup>
        <ActionBar>
          <ModernButton
            onClick={onSaveDiagnosis}
            disabled={
              isVisitCompleted ||
              loading ||
              (!currentDiagnosis.trim() && !currentPrescription.trim())
            }
          >
            <FaCheck /> Save Interim Notes
          </ModernButton>
          <ModernButton
            onClick={handleAttachReport}
            disabled={isVisitCompleted || loading}
          >
            <FaFileMedical /> Attach Report
          </ModernButton>
          {!isVisitCompleted && (
            <CompleteButton 
              onClick={handleCompleteClick}
              disabled={loading}
            >
              <FaCheckCircle /> Complete Visit
            </CompleteButton>
          )}
        </ActionBar>
      </DiagnosisEditor>
    </SectionCard>
  );
};

const MemoizedDiagnosisWorkspace = React.memo(DiagnosisWorkspaceComponent);

export default PatientHistoryDashboard;
