import React, { useState } from "react";
import { db, auth } from "../../firebase";
import {
  collection,
  addDoc,
  doc,
  setDoc,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import { GeoPoint } from "firebase/firestore";
import { supabase } from "../../supabase";
import {
  FaBuilding,
  FaMapMarkerAlt,
  FaPhone,
  FaClock,
  FaStethoscope,
  FaImage,
  FaEnvelope,
  FaLocationArrow,
  FaPlus,
  FaCheck,
  FaExclamationCircle,
} from "react-icons/fa";
import styled, { createGlobalStyle, keyframes } from "styled-components";

// Initialize EmailJS - add this near the top of your file
// Put your actual user ID from your EmailJS account
emailjs.init("4jbwcnyLtvdC7_OMP");

// Animation for loading spinner
const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

// Modern color palette
const colors = {
  primary: "#2563eb",
  secondary: "#3b82f6",
  background: "#f8fafc",
  text: "#1e293b",
  muted: "#64748b",
  error: "#dc2626",
  success: "#16a34a",
};

// Global Styles
const GlobalStyle = createGlobalStyle`
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  }

  body {
    background: ${colors.background};
    color: ${colors.text};
    line-height: 1.6;
  }
`;

// Styled Components
const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 2rem;
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
`;

const RegistrationCard = styled.div`
  background: white;
  border-radius: 1.5rem;
  box-shadow: 0 12px 24px -6px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 800px;
  padding: 2.5rem;
  border: 1px solid rgba(0, 0, 0, 0.05);

  @media (max-width: 768px) {
    padding: 1.5rem;
    border-radius: 1rem;
  }
`;

const HeaderSection = styled.div`
  text-align: center;
  margin-bottom: 2.5rem;

  h1 {
    color: ${colors.text};
    font-size: 2.25rem;
    margin-bottom: 0.5rem;
    font-weight: 700;
    letter-spacing: -0.025em;
  }

  p {
    color: ${colors.muted};
    font-size: 1rem;
    max-width: 500px;
    margin: 0 auto;
  }
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
`;

const InputWrapper = styled.div`
  position: relative;
  margin-bottom: 1rem;
`;

const InputContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const InputIcon = styled.span`
  position: absolute;
  left: 1rem;
  color: ${colors.muted};
  font-size: 1.1rem;
  z-index: 1;
  pointer-events: none;
`;

const StyledInput = styled.input`
  width: 100%;
  padding: 1rem 1rem 1rem 2.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.75rem;
  font-size: 0.95rem;
  transition: all 0.2s ease;
  background: white;
  color: ${colors.text};
  height: 3.25rem;

  &:focus {
    border-color: ${colors.primary};
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    outline: none;

    & + ${InputIcon} {
      color: ${colors.primary};
    }
  }

  &::placeholder {
    color: #94a3b8;
  }
`;

const ActionButton = styled.button`
  position: absolute;
  right: 1rem;
  background: transparent;
  border: none;
  color: ${colors.primary};
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 0.5rem;
  transition: transform 0.2s ease;

  &:hover {
    transform: scale(1.1);
  }
`;

const TagContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
`;

const Tag = styled.span`
  background: ${colors.primary}15;
  color: ${colors.primary};
  padding: 0.375rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
`;

const LocationPreview = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: ${colors.success};
  font-size: 0.9rem;
  margin-top: 0.5rem;
  padding: 0.5rem 0;
`;

const LoadingSpinner = styled.div`
  width: 1.25rem;
  height: 1.25rem;
  border: 2px solid #f3f3f3;
  border-top: 2px solid ${colors.primary};
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
`;

const TermsGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 2rem 0 1.5rem;

  label {
    color: ${colors.muted};
    font-size: 0.9rem;
    user-select: none;
    cursor: pointer;
  }

  input {
    width: 1.1rem;
    height: 1.1rem;
    border: 2px solid #cbd5e1;
    border-radius: 0.25rem;
    appearance: none;
    cursor: pointer;
    transition: all 0.2s ease;

    &:checked {
      background: ${colors.primary};
      border-color: ${colors.primary};

      &::after {
        content: "✓";
        color: white;
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100%;
      }
    }
  }
`;

const SubmitButton = styled.button`
  width: 100%;
  padding: 1rem;
  background: linear-gradient(135deg, ${colors.primary}, ${colors.secondary});
  color: white;
  border: none;
  border-radius: 0.75rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const ErrorMessage = styled.div`
  background: ${colors.error}15;
  color: ${colors.error};
  padding: 1rem;
  border-radius: 0.75rem;
  margin: 1.5rem 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border: 1px solid ${colors.error}30;
`;

const ClinicRegistration = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    imageURL: "",
    phoneNumber: "",
    location: null,
    services: [],
    specialties: [],
    summary: "",
    operatingHours: "",
    tempService: "",
    tempSpecialty: "",
    termsAccepted: false,
    locationName: "",
  });

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [doctors, setDoctors] = useState([
    {
      name: "",
      email: "",
      specialization: "",
      imageURL: "",
      imageFile: null,
      rating: 0,
      reviews: [],
    },
  ]);
  const [admins, setAdmins] = useState([{ name: "", email: "" }]);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAddService = () => {
    if (formData.tempService) {
      setFormData((prev) => ({
        ...prev,
        services: [...prev.services, prev.tempService],
        tempService: "",
      }));
    }
  };

  const handleAddSpecialty = () => {
    if (formData.tempSpecialty) {
      setFormData((prev) => ({
        ...prev,
        specialties: [...prev.specialties, prev.tempSpecialty],
        tempSpecialty: "",
      }));
    }
  };

  const handleLocationFetch = async () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    setLocationLoading(true);
    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 10000,
        });
      });

      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      // Store coordinates in GeoPoint
      const geoPoint = new GeoPoint(latitude, longitude);

      // Get location name
      const locationName = await reverseGeocode(latitude, longitude);

      setFormData((prev) => ({
        ...prev,
        location: geoPoint,
        locationName:
          locationName ||
          `Lat: ${latitude.toFixed(6)}, Long: ${longitude.toFixed(6)}`,
      }));
    } catch (err) {
      setError("Failed to get location. Please enable permissions.");
    } finally {
      setLocationLoading(false);
    }
  };

  // Add these functions inside your component
  const addDoctor = () => {
    setDoctors([...doctors, { name: "", email: "" }]);
  };

  const removeDoctor = (index) => {
    const newDoctors = doctors.filter((_, i) => i !== index);
    setDoctors(newDoctors);
  };

  const addAdmin = () => {
    setAdmins([...admins, { name: "", email: "" }]);
  };

  const removeAdmin = (index) => {
    const newAdmins = admins.filter((_, i) => i !== index);
    setAdmins(newAdmins);
  };

  const handleDoctorChange = (index, field, value) => {
    const updatedDoctors = [...doctors];
    updatedDoctors[index][field] = value;
    setDoctors(updatedDoctors);
  };

  const handleAdminChange = (index, field, value) => {
    const updatedAdmins = [...admins];
    updatedAdmins[index][field] = value;
    setAdmins(updatedAdmins);
  };

  // Add this helper function right after your existing handler functions
  const sendCredentialsEmail = async (
    email,
    password,
    name,
    role,
    clinicName
  ) => {
    try {
      console.log("Attempting to send email to:", email);

      const templateParams = {
        to_email: email,
        clinic_name: clinicName,
        user_name: name,
        role: role,
        email: email,
        password: password,
        login_url: window.location.origin + "/login",
      };

      console.log("Email template params:", templateParams);

      const response = await emailjs.send(
        "service_b0xxvz7",
        "template_91nqzay",
        templateParams
      );

      console.log(
        `Email sent successfully to ${email}. Status:`,
        response.status
      );
      return true;
    } catch (error) {
      console.error("Failed to send email:", error);
      console.error("Error details:", error.text || error.message);

      // Add a visual error message
      alert(
        `Error sending credentials to ${email}. Please note the generated password: ${password}`
      );
      return false;
    }
  };

  const handleDoctorImageUpload = async (index, file) => {
    try {
      console.log("Starting Supabase file upload...");

      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}_${Math.random()
        .toString(36)
        .substring(2, 9)}.${fileExt}`;

      console.log("Generated filename:", fileName);

      // Upload image to Supabase storage
      const { data, error } = await supabase.storage
        .from("doctors")
        .upload(fileName, file);

      if (error) {
        console.error("Supabase upload error:", error);
        throw error;
      }

      console.log("Upload successful, data:", data);

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("doctors")
        .getPublicUrl(fileName);

      console.log("Public URL data:", urlData);

      const publicUrl = urlData.publicUrl;

      // Update doctor's state with new URL
      const updatedDoctors = [...doctors];
      updatedDoctors[index].imageURL = publicUrl;
      setDoctors(updatedDoctors);

      console.log("Image URL saved:", publicUrl);
      return publicUrl;
    } catch (error) {
      console.error("Error uploading image:", error);
      setError("Failed to upload doctor's profile image: " + error.message);
      return null;
    }
  };

  // Add this helper function for generating numeric passwords
  const generateEightDigitPassword = () => {
    // Generate a random 8-digit number
    const min = 10000000; // 8 digits (starting with 1)
    const max = 99999999; // 8 digits (all 9s)
    return Math.floor(min + Math.random() * (max - min));
  };

  // // Add this at the start of your handleSubmit function
  // const testEmailConnection = async () => {
  //   try {
  //     await emailjs.send(
  //       'service_b0xxvz7',
  //       'template_91nqzay',
  //       {
  //         to_email: formData.email,
  //         clinic_name: "Test Clinic",
  //         user_name: "Test User",
  //         role: "Test",
  //         email: formData.email,
  //         password: "12345678",
  //         login_url: window.location.origin + '/login'
  //       }
  //     );
  //     return true;
  //   } catch (error) {
  //     console.error("EmailJS test failed:", error);
  //     setError("Could not connect to email service. Check console for details.");
  //     return false;
  //   }
  // };

  const checkClinicNameExists = async (clinicName) => {
    const clinicsRef = collection(db, "clinics");
    const q = query(clinicsRef, where("name", "==", clinicName));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  };
  // Update handleSubmit function with these changes
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check for duplicate clinic name
    const clinicExists = await checkClinicNameExists(formData.name);
    if (clinicExists) {
      setError("Clinic name already exists. Please choose a different name.");
      return;
    }

    // Existing validation checks
    const requiredFields = [
      formData.name,
      formData.email,
      formData.location,
      formData.services.length > 0,
      formData.specialties.length > 0,
      formData.termsAccepted,
    ];

    if (!requiredFields.every(Boolean)) {
      setError("Please fill all required fields and accept terms");
      return;
    }

    setIsLoading(true);

    try {
      // Create clinic document
      const clinicRef = await addDoc(collection(db, "clinics"), {
        name: formData.name,
        email: formData.email,
        imageURL: formData.imageURL,
        phoneNumber: formData.phoneNumber,
        location: formData.location,
        services: formData.services,
        specialties: formData.specialties,
        summary: formData.summary,
        operatingHours: formData.operatingHours,
        rating: "0",
        reviews: [],
        createdAt: new Date(),
      });
      const clinicId = clinicRef.id;

      // Create doctors
      await Promise.all(
        doctors.map(async (doctor) => {
          if (doctor.name && doctor.email) {
            try {
              const password = generateEightDigitPassword().toString();

              // Create Firebase Auth user
              const userCredential = await createUserWithEmailAndPassword(
                auth,
                doctor.email,
                password
              );              // Create Firestore document
              await setDoc(doc(db, "doctors", userCredential.user.uid), {
                uid: userCredential.user.uid,
                name: doctor.name,
                email: doctor.email,
                speciality: doctor.specialization || "",
                imageURL: doctor.imageURL || "",
                clinicId,
                clinicName: formData.name,
                role: "doctor",
                createdAt: new Date(),
                password: password,
                available: false, // Default to not available
              });

              // Send email
              await sendCredentialsEmail(
                doctor.email,
                password,
                doctor.name,
                "Doctor",
                formData.name
              );
            } catch (error) {
              console.error("Doctor creation error:", error);
              throw new Error(
                `Failed to create doctor ${doctor.email}: ${error.message}`
              );
            }
          }
        })
      );

      // Create admins
      await Promise.all(
        admins.map(async (admin) => {
          if (admin.name && admin.email) {
            try {
              const password = generateEightDigitPassword().toString();

              // Create Firebase Auth user
              const userCredential = await createUserWithEmailAndPassword(
                auth,
                admin.email,
                password
              );

              // Create Firestore document
              await setDoc(doc(db, "administrators", userCredential.user.uid), {
                uid: userCredential.user.uid,
                name: admin.name,
                email: admin.email,
                clinicId,
                clinicName: formData.name,
                role: "admin",
                createdAt: new Date(),
              });

              // Send email
              await sendCredentialsEmail(
                admin.email,
                password,
                admin.name,
                "Administrator",
                formData.name
              );
            } catch (error) {
              console.error("Admin creation error:", error);
              throw new Error(
                `Failed to create admin ${admin.email}: ${error.message}`
              );
            }
          }
        })
      );
      // Success notification
      alert(
        "Registration successful! Emails with credentials have been sent to all doctors and administrators."
      );
      navigate("/login", { state: { signupSuccess: true } });
    } catch (err) {
      setError("Registration failed: " + err.message);
      console.error("Registration error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Add this function to your component
  const reverseGeocode = async (latitude, longitude) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
      );

      if (!response.ok) throw new Error("Geocoding failed");

      const data = await response.json();

      // Format the address based on available data
      const address =
        data.display_name ||
        (data.address
          ? `${data.address.road || ""} ${data.address.city || ""} ${
              data.address.country || ""
            }`
          : "Unknown location");

      return address;
    } catch (error) {
      console.error("Error getting location name:", error);
      return null;
    }
  };

  return (
    <>
      <GlobalStyle />
      <Container>
        <RegistrationCard>
          <HeaderSection>
            <h1>Register Your Clinic</h1>
            <p>
              Join our network of trusted healthcare providers and expand your
              reach
            </p>
          </HeaderSection>

          <form onSubmit={handleSubmit}>
            <FormGrid>
              {/* Name Field */}
              <InputWrapper>
                <InputContainer>
                  <InputIcon>
                    <FaBuilding />
                  </InputIcon>
                  <StyledInput
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Clinic Name"
                    required
                  />
                </InputContainer>
              </InputWrapper>

              {/* Email Field */}
              <InputWrapper>
                <InputContainer>
                  <InputIcon>
                    <FaEnvelope />
                  </InputIcon>
                  <StyledInput
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Contact Email"
                    required
                  />
                </InputContainer>
              </InputWrapper>

              {/* Image URL */}
              <InputWrapper>
                <InputContainer>
                  <InputIcon>
                    <FaImage />
                  </InputIcon>
                  <StyledInput
                    type="url"
                    name="imageURL"
                    value={formData.imageURL}
                    onChange={handleInputChange}
                    placeholder="Clinic Image URL"
                  />
                </InputContainer>
              </InputWrapper>

              {/* Phone Number */}
              <InputWrapper>
                <InputContainer>
                  <InputIcon>
                    <FaPhone />
                  </InputIcon>
                  <StyledInput
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    placeholder="Contact Number"
                    pattern="[+]{0,1}[0-9\s-]+"
                  />
                </InputContainer>
              </InputWrapper>

              {/* Location */}
              <InputWrapper>
                <InputContainer>
                  <InputIcon>
                    <FaMapMarkerAlt />
                  </InputIcon>
                  <StyledInput
                    value={formData.locationName || ""}
                    placeholder="Click to detect location"
                    readOnly
                    onClick={handleLocationFetch}
                    style={{ cursor: "pointer" }}
                  />
                  <ActionButton type="button" onClick={handleLocationFetch}>
                    {locationLoading ? (
                      <LoadingSpinner />
                    ) : (
                      <FaLocationArrow size={18} />
                    )}
                  </ActionButton>
                </InputContainer>
                {formData.location && (
                  <LocationPreview>
                    <FaCheck /> Location detected
                  </LocationPreview>
                )}
              </InputWrapper>

              {/* Services */}
              <InputWrapper>
                <InputContainer>
                  <InputIcon>
                    <FaPlus />
                  </InputIcon>
                  <StyledInput
                    name="tempService"
                    value={formData.tempService}
                    onChange={handleInputChange}
                    placeholder="Add Service (e.g., Emergency Care)"
                    onKeyPress={(e) => e.key === "Enter" && handleAddService()}
                  />
                  <ActionButton
                    type="button"
                    onClick={handleAddService}
                    disabled={!formData.tempService}
                  >
                    <FaPlus size={16} />
                  </ActionButton>
                </InputContainer>
                <TagContainer>
                  {formData.services.map((service, index) => (
                    <Tag key={index}>
                      {service}
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            services: prev.services.filter(
                              (_, i) => i !== index
                            ),
                          }))
                        }
                        style={{
                          background: "none",
                          border: "none",
                          color: "inherit",
                          marginLeft: "0.5rem",
                        }}
                      >
                        ×
                      </button>
                    </Tag>
                  ))}
                </TagContainer>
              </InputWrapper>

              {/* Specialties */}
              <InputWrapper>
                <InputContainer>
                  <InputIcon>
                    <FaStethoscope />
                  </InputIcon>
                  <StyledInput
                    name="tempSpecialty"
                    value={formData.tempSpecialty}
                    onChange={handleInputChange}
                    placeholder="Add Specialty (e.g., Cardiology)"
                    onKeyPress={(e) =>
                      e.key === "Enter" && handleAddSpecialty()
                    }
                  />
                  <ActionButton
                    type="button"
                    onClick={handleAddSpecialty}
                    disabled={!formData.tempSpecialty}
                  >
                    <FaPlus size={16} />
                  </ActionButton>
                </InputContainer>
                <TagContainer>
                  {formData.specialties.map((specialty, index) => (
                    <Tag key={index}>
                      {specialty}
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            specialties: prev.specialties.filter(
                              (_, i) => i !== index
                            ),
                          }))
                        }
                        style={{
                          background: "none",
                          border: "none",
                          color: "inherit",
                          marginLeft: "0.5rem",
                        }}
                      >
                        ×
                      </button>
                    </Tag>
                  ))}
                </TagContainer>
              </InputWrapper>

              {/* Operating Hours */}
              <InputWrapper>
                <InputContainer>
                  <InputIcon>
                    <FaClock />
                  </InputIcon>
                  <StyledInput
                    name="operatingHours"
                    value={formData.operatingHours}
                    onChange={handleInputChange}
                    placeholder="Operating Hours (e.g., Mon-Fri 9AM-5PM)"
                  />
                </InputContainer>
              </InputWrapper>

              {/* Summary */}
              <InputWrapper style={{ gridColumn: "1 / -1" }}>
                <InputContainer>
                  <StyledInput
                    as="textarea"
                    name="summary"
                    value={formData.summary}
                    onChange={handleInputChange}
                    placeholder="Clinic Summary (e.g., Specialized cardiac care center)"
                    style={{
                      height: "120px",
                      padding: "1rem",
                      resize: "vertical",
                    }}
                  />
                </InputContainer>
              </InputWrapper>
            </FormGrid>

            {/* Doctor Information */}
            <InputWrapper style={{ gridColumn: "1 / -1" }}>
              <h3 style={{ marginBottom: "1rem", fontSize: "1.1rem" }}>
                Doctors
              </h3>
              {doctors.map((doctor, index) => (
                <div
                  key={index}
                  style={{
                    marginBottom: "1.5rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                  }}
                >
                  <div style={{ display: "flex", gap: "1rem" }}>
                    <InputContainer style={{ flex: 1 }}>
                      <InputIcon>
                        <FaStethoscope />
                      </InputIcon>
                      <StyledInput
                        type="text"
                        placeholder="Doctor Name"
                        value={doctor.name}
                        onChange={(e) =>
                          handleDoctorChange(index, "name", e.target.value)
                        }
                      />
                    </InputContainer>

                    <InputContainer style={{ flex: 1 }}>
                      <InputIcon>
                        <FaEnvelope />
                      </InputIcon>
                      <StyledInput
                        type="email"
                        placeholder="Doctor Email"
                        value={doctor.email}
                        onChange={(e) =>
                          handleDoctorChange(index, "email", e.target.value)
                        }
                      />
                    </InputContainer>
                  </div>

                  <div style={{ display: "flex", gap: "1rem" }}>
                    <InputContainer style={{ flex: 1 }}>
                      <InputIcon>
                        <FaStethoscope />
                      </InputIcon>
                      <StyledInput
                        type="text"
                        placeholder="Specialization"
                        value={doctor.specialization || ""}
                        onChange={(e) =>
                          handleDoctorChange(
                            index,
                            "specialization",
                            e.target.value
                          )
                        }
                      />
                    </InputContainer>

                    <InputContainer style={{ flex: 1 }}>
                      <InputIcon>
                        <FaImage />
                      </InputIcon>
                      <StyledInput
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files[0];
                          if (file) {
                            handleDoctorChange(index, "imageFile", file);
                            await handleDoctorImageUpload(index, file);
                          }
                        }}
                        style={{ paddingLeft: "2.75rem" }}
                      />
                    </InputContainer>

                    {doctors.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDoctor(index)}
                        style={{
                          background: "#f44336",
                          color: "white",
                          border: "none",
                          borderRadius: "0.5rem",
                          padding: "0 1rem",
                          cursor: "pointer",
                          height: "3.25rem",
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {doctor.imageURL && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      <FaCheck color={colors.success} />
                      <span
                        style={{ color: colors.success, fontSize: "0.9rem" }}
                      >
                        Profile image uploaded successfully
                      </span>
                    </div>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addDoctor}
                style={{
                  background: colors.primary,
                  color: "white",
                  border: "none",
                  borderRadius: "0.5rem",
                  padding: "0.75rem 1rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <FaPlus /> Add Doctor
              </button>
            </InputWrapper>

            {/* Admin Information */}
            <InputWrapper style={{ gridColumn: "1 / -1" }}>
              <h3 style={{ marginBottom: "1rem", fontSize: "1.1rem" }}>
                Administrators
              </h3>
              {admins.map((admin, index) => (
                <div
                  key={index}
                  style={{ marginBottom: "1rem", display: "flex", gap: "1rem" }}
                >
                  <InputContainer style={{ flex: 1 }}>
                    <InputIcon>
                      <FaBuilding />
                    </InputIcon>
                    <StyledInput
                      type="text"
                      placeholder="Admin Name"
                      value={admin.name}
                      onChange={(e) =>
                        handleAdminChange(index, "name", e.target.value)
                      }
                    />
                  </InputContainer>
                  <InputContainer style={{ flex: 1 }}>
                    <InputIcon>
                      <FaEnvelope />
                    </InputIcon>
                    <StyledInput
                      type="email"
                      placeholder="Admin Email"
                      value={admin.email}
                      onChange={(e) =>
                        handleAdminChange(index, "email", e.target.value)
                      }
                    />
                  </InputContainer>
                  {admins.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeAdmin(index)}
                      style={{
                        background: "#f44336",
                        color: "white",
                        border: "none",
                        borderRadius: "0.5rem",
                        padding: "0 1rem",
                        cursor: "pointer",
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addAdmin}
                style={{
                  background: colors.primary,
                  color: "white",
                  border: "none",
                  borderRadius: "0.5rem",
                  padding: "0.75rem 1rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  marginBottom: "1rem",
                }}
              >
                <FaPlus /> Add Administrator
              </button>
            </InputWrapper>

            <TermsGroup>
              <input
                type="checkbox"
                name="termsAccepted"
                checked={formData.termsAccepted}
                onChange={handleInputChange}
                id="terms"
                required
              />
              <label htmlFor="terms">
                I agree to the Terms of Service and Privacy Policy
              </label>
            </TermsGroup>

            {error && (
              <ErrorMessage>
                <FaExclamationCircle /> {error}
              </ErrorMessage>
            )}

            <SubmitButton type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <LoadingSpinner />
                  Registering...
                </>
              ) : (
                "Complete Registration"
              )}
            </SubmitButton>
          </form>
        </RegistrationCard>
      </Container>
    </>
  );
};

export default ClinicRegistration;
