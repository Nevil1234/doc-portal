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
  FaUserMd,
  FaUserShield,
} from "react-icons/fa";
import styled, { keyframes } from "styled-components";

emailjs.init("4jbwcnyLtvdC7_OMP");

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

/* ---- layout ---- */
const Page = styled.div`
  min-height: 100vh;
  background: var(--mc-paper);
  font-family: var(--mc-body);
  color: var(--mc-ink);
  padding: 2.5rem 1.5rem 4rem;
`;

const Shell = styled.div`
  max-width: 860px;
  margin: 0 auto;
`;

const TopBar = styled.div`
  display: flex; align-items: center; gap: 0.55rem;
  font-family: var(--mc-display); font-weight: 800; font-size: 1.2rem; color: var(--mc-teal);
  margin-bottom: 2rem;
  span { width: 18px; height: 18px; border-radius: 6px; background: var(--mc-teal); position: relative; }
  span::after { content:""; position:absolute; inset:0; margin:auto; width:7px; height:2px; background: var(--mc-coral); border-radius:2px; }
`;

const Header = styled.header`
  margin-bottom: 2rem;
  .eyebrow { font-family: var(--mc-mono); font-size: 0.75rem; font-weight: 700; letter-spacing: 0.14em;
    text-transform: uppercase; color: var(--mc-teal-600); }
  h1 { font-family: var(--mc-display); font-size: clamp(2rem, 4vw, 2.7rem); font-weight: 800;
    letter-spacing: -0.02em; margin: 0.5rem 0 0.5rem; }
  p { color: var(--mc-ink-600); font-size: 1.05rem; margin: 0; max-width: 56ch; }
`;

const Card = styled.section`
  background: var(--mc-white);
  border: 1px solid var(--mc-line);
  border-radius: var(--mc-r-lg);
  box-shadow: var(--mc-shadow-sm);
  padding: 1.75rem;
  margin-bottom: 1.25rem;
`;

const SectionHead = styled.div`
  display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1.25rem;
  .ico { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 10px;
    background: var(--mc-mint); color: var(--mc-teal); }
  h2 { font-family: var(--mc-display); font-size: 1.2rem; font-weight: 700; margin: 0; }
  .step { margin-left: auto; font-family: var(--mc-mono); font-size: 0.75rem; font-weight: 700;
    color: var(--mc-ink-400); letter-spacing: 0.1em; }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  @media (max-width: 640px) { grid-template-columns: 1fr; }
`;

const Field = styled.div`
  ${p => p.full ? 'grid-column: 1 / -1;' : ''}
  label { display: block; font-size: 0.82rem; font-weight: 600; color: var(--mc-ink-600); margin-bottom: 0.35rem; }
`;

const InputBox = styled.div`
  position: relative; display: flex; align-items: center;
  .ico { position: absolute; left: 0.9rem; color: var(--mc-ink-400); display: flex; pointer-events: none; }
`;

const inputBase = `
  width: 100%;
  padding: 0.8rem 0.9rem 0.8rem 2.6rem;
  border: 1.5px solid var(--mc-line);
  border-radius: var(--mc-r-sm);
  font-size: 0.95rem;
  font-family: var(--mc-body);
  color: var(--mc-ink);
  background: var(--mc-paper);
  transition: border-color .2s ease, box-shadow .2s ease;
  &:focus { border-color: var(--mc-teal); box-shadow: 0 0 0 4px rgba(11,79,74,0.10); outline: none; background: #fff; }
  &::placeholder { color: var(--mc-ink-400); }
`;
const Input = styled.input`${inputBase}`;
const Textarea = styled.textarea`
  ${inputBase}
  padding-left: 0.9rem;
  min-height: 96px;
  resize: vertical;
`;

const AddBtn = styled.button`
  position: absolute; right: 0.5rem; background: var(--mc-teal); color: #fff; border: none;
  width: 34px; height: 34px; border-radius: 9px; display: grid; place-items: center; cursor: pointer;
  transition: background .2s ease;
  &:hover:not(:disabled) { background: var(--mc-teal-700); }
  &:disabled { background: var(--mc-line); color: var(--mc-ink-400); cursor: not-allowed; }
`;

const Tags = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.6rem;
`;
const Tag = styled.span`
  display: inline-flex; align-items: center; gap: 0.4rem;
  background: var(--mc-mint); color: var(--mc-teal); font-weight: 600; font-size: 0.83rem;
  padding: 0.35rem 0.4rem 0.35rem 0.7rem; border-radius: 8px;
  button { background: none; border: none; color: inherit; cursor: pointer; font-size: 1.05rem; line-height: 1; padding: 0 0.15rem; }
  button:hover { color: var(--mc-coral); }
`;

const DetectBtn = styled.button`
  position: absolute; right: 0.5rem; background: var(--mc-mint); color: var(--mc-teal); border: none;
  width: 34px; height: 34px; border-radius: 9px; display: grid; place-items: center; cursor: pointer;
  &:hover { background: var(--mc-mint-200); }
`;

const OkLine = styled.div`
  display: flex; align-items: center; gap: 0.5rem; color: var(--mc-ok); font-size: 0.85rem; margin-top: 0.5rem; font-weight: 500;
`;

const Spinner = styled.div`
  width: 1.1rem; height: 1.1rem; border: 2px solid rgba(255,255,255,0.5);
  border-top-color: #fff; border-radius: 50%; animation: ${spin} 0.8s linear infinite;
`;
const SpinnerTeal = styled(Spinner)`
  border: 2px solid var(--mc-mint-200); border-top-color: var(--mc-teal);
`;

/* repeatable rows */
const Row = styled.div`
  border: 1px solid var(--mc-line); border-radius: var(--mc-r); padding: 1rem; margin-bottom: 0.85rem; background: var(--mc-paper);
`;
const RowGrid = styled.div`
  display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem;
  @media (max-width: 560px) { grid-template-columns: 1fr; }
`;
const RemoveBtn = styled.button`
  background: none; border: 1px solid var(--mc-line); color: var(--mc-danger);
  border-radius: 8px; padding: 0.5rem 0.85rem; cursor: pointer; font-weight: 600; font-size: 0.85rem;
  &:hover { border-color: var(--mc-danger); background: #FCEBEA; }
`;
const GhostAdd = styled.button`
  display: inline-flex; align-items: center; gap: 0.5rem;
  background: var(--mc-white); color: var(--mc-teal); border: 1.5px dashed var(--mc-mint-200);
  border-radius: var(--mc-r-sm); padding: 0.7rem 1.1rem; cursor: pointer; font-weight: 600; font-size: 0.9rem;
  &:hover { border-color: var(--mc-teal); background: var(--mc-mint); }
`;

const Terms = styled.label`
  display: flex; align-items: center; gap: 0.7rem; margin: 0.5rem 0 1.25rem;
  color: var(--mc-ink-600); font-size: 0.92rem; cursor: pointer;
  input { width: 1.15rem; height: 1.15rem; accent-color: var(--mc-teal); cursor: pointer; }
`;

const Submit = styled.button`
  width: 100%; padding: 1rem; background: var(--mc-coral); color: #fff; border: none;
  border-radius: var(--mc-r-sm); font-family: var(--mc-body); font-size: 1.05rem; font-weight: 700; cursor: pointer;
  display: flex; align-items: center; justify-content: center; gap: 0.7rem;
  box-shadow: 0 8px 24px rgba(232,102,61,0.24); transition: background .2s ease, transform .15s ease;
  &:hover:not(:disabled) { background: #d9572f; transform: translateY(-1px); }
  &:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }
  &:focus-visible { outline: 3px solid var(--mc-teal); outline-offset: 2px; }
`;

const ErrorMessage = styled.div`
  background: #FCEBEA; color: var(--mc-danger); border: 1px solid #F3C9C6;
  padding: 0.9rem 1rem; border-radius: var(--mc-r-sm); margin: 1rem 0;
  display: flex; align-items: center; gap: 0.7rem; font-weight: 500; font-size: 0.92rem;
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
    { name: "", email: "", specialization: "", imageURL: "", imageFile: null, rating: 0, reviews: [] },
  ]);
  const [admins, setAdmins] = useState([{ name: "", email: "" }]);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleAddService = () => {
    if (formData.tempService) {
      setFormData((prev) => ({ ...prev, services: [...prev.services, prev.tempService], tempService: "" }));
    }
  };

  const handleAddSpecialty = () => {
    if (formData.tempSpecialty) {
      setFormData((prev) => ({ ...prev, specialties: [...prev.specialties, prev.tempSpecialty], tempSpecialty: "" }));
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
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 });
      });
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;
      const geoPoint = new GeoPoint(latitude, longitude);
      const locationName = await reverseGeocode(latitude, longitude);
      setFormData((prev) => ({
        ...prev,
        location: geoPoint,
        locationName: locationName || `Lat: ${latitude.toFixed(6)}, Long: ${longitude.toFixed(6)}`,
      }));
    } catch (err) {
      setError("Failed to get location. Please enable permissions.");
    } finally {
      setLocationLoading(false);
    }
  };

  const addDoctor = () => setDoctors([...doctors, { name: "", email: "" }]);
  const removeDoctor = (index) => setDoctors(doctors.filter((_, i) => i !== index));
  const addAdmin = () => setAdmins([...admins, { name: "", email: "" }]);
  const removeAdmin = (index) => setAdmins(admins.filter((_, i) => i !== index));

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

  const sendCredentialsEmail = async (email, password, name, role, clinicName) => {
    try {
      const templateParams = {
        to_email: email,
        clinic_name: clinicName,
        user_name: name,
        role: role,
        email: email,
        password: password,
        login_url: window.location.origin + "/login",
      };
      const response = await emailjs.send("service_b0xxvz7", "template_91nqzay", templateParams);
      console.log(`Email sent successfully to ${email}. Status:`, response.status);
      return true;
    } catch (error) {
      console.error("Failed to send email:", error);
      alert(`Error sending credentials to ${email}. Please note the generated password: ${password}`);
      return false;
    }
  };

  const handleDoctorImageUpload = async (index, file) => {
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const { data, error } = await supabase.storage.from("doctors").upload(fileName, file);
      if (error) throw error;
      const { data: urlData } = supabase.storage.from("doctors").getPublicUrl(fileName);
      const publicUrl = urlData.publicUrl;
      const updatedDoctors = [...doctors];
      updatedDoctors[index].imageURL = publicUrl;
      setDoctors(updatedDoctors);
      return publicUrl;
    } catch (error) {
      console.error("Error uploading image:", error);
      setError("Failed to upload doctor's profile image: " + error.message);
      return null;
    }
  };

  const generateEightDigitPassword = () => {
    const min = 10000000;
    const max = 99999999;
    return Math.floor(min + Math.random() * (max - min));
  };

  const checkClinicNameExists = async (clinicName) => {
    const clinicsRef = collection(db, "clinics");
    const q = query(clinicsRef, where("name", "==", clinicName));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const clinicExists = await checkClinicNameExists(formData.name);
    if (clinicExists) {
      setError("Clinic name already exists. Please choose a different name.");
      return;
    }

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

      await Promise.all(
        doctors.map(async (doctor) => {
          if (doctor.name && doctor.email) {
            try {
              const password = generateEightDigitPassword().toString();
              const userCredential = await createUserWithEmailAndPassword(auth, doctor.email, password);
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
                available: false,
              });
              await sendCredentialsEmail(doctor.email, password, doctor.name, "Doctor", formData.name);
            } catch (error) {
              console.error("Doctor creation error:", error);
              throw new Error(`Failed to create doctor ${doctor.email}: ${error.message}`);
            }
          }
        })
      );

      await Promise.all(
        admins.map(async (admin) => {
          if (admin.name && admin.email) {
            try {
              const password = generateEightDigitPassword().toString();
              const userCredential = await createUserWithEmailAndPassword(auth, admin.email, password);
              await setDoc(doc(db, "administrators", userCredential.user.uid), {
                uid: userCredential.user.uid,
                name: admin.name,
                email: admin.email,
                clinicId,
                clinicName: formData.name,
                role: "admin",
                createdAt: new Date(),
              });
              await sendCredentialsEmail(admin.email, password, admin.name, "Administrator", formData.name);
            } catch (error) {
              console.error("Admin creation error:", error);
              throw new Error(`Failed to create admin ${admin.email}: ${error.message}`);
            }
          }
        })
      );

      alert("Registration successful! Emails with credentials have been sent to all doctors and administrators.");
      navigate("/login", { state: { signupSuccess: true } });
    } catch (err) {
      setError("Registration failed: " + err.message);
      console.error("Registration error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const reverseGeocode = async (latitude, longitude) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
      );
      if (!response.ok) throw new Error("Geocoding failed");
      const data = await response.json();
      const address =
        data.display_name ||
        (data.address
          ? `${data.address.road || ""} ${data.address.city || ""} ${data.address.country || ""}`
          : "Unknown location");
      return address;
    } catch (error) {
      console.error("Error getting location name:", error);
      return null;
    }
  };

  return (
    <Page>
      <Shell>
        <TopBar><span aria-hidden="true" />MedClic</TopBar>

        <Header>
          <span className="eyebrow">Clinic sign-up</span>
          <h1>Register your clinic</h1>
          <p>
            Set up your clinic, add your doctors and administrators, and go live with a
            real-time queue. We'll email each team member their login.
          </p>
        </Header>

        <form onSubmit={handleSubmit}>
          {/* Section 1 — clinic details */}
          <Card>
            <SectionHead>
              <span className="ico"><FaBuilding /></span>
              <h2>Clinic details</h2>
              <span className="step">01 / 03</span>
            </SectionHead>

            <Grid>
              <Field>
                <label>Clinic name</label>
                <InputBox>
                  <span className="ico"><FaBuilding size={15} /></span>
                  <Input name="name" value={formData.name} onChange={handleInputChange} placeholder="Skyline Family Clinic" required />
                </InputBox>
              </Field>

              <Field>
                <label>Contact email</label>
                <InputBox>
                  <span className="ico"><FaEnvelope size={15} /></span>
                  <Input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="hello@skylineclinic.com" required />
                </InputBox>
              </Field>

              <Field>
                <label>Clinic image URL</label>
                <InputBox>
                  <span className="ico"><FaImage size={15} /></span>
                  <Input type="url" name="imageURL" value={formData.imageURL} onChange={handleInputChange} placeholder="https://…" />
                </InputBox>
              </Field>

              <Field>
                <label>Phone number</label>
                <InputBox>
                  <span className="ico"><FaPhone size={15} /></span>
                  <Input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleInputChange} placeholder="+91 98765 43210" pattern="[+]{0,1}[0-9\s-]+" />
                </InputBox>
              </Field>

              <Field>
                <label>Location</label>
                <InputBox>
                  <span className="ico"><FaMapMarkerAlt size={15} /></span>
                  <Input value={formData.locationName || ""} placeholder="Detect your clinic location" readOnly onClick={handleLocationFetch} style={{ cursor: "pointer" }} />
                  <DetectBtn type="button" onClick={handleLocationFetch} aria-label="Detect location">
                    {locationLoading ? <SpinnerTeal /> : <FaLocationArrow size={15} />}
                  </DetectBtn>
                </InputBox>
                {formData.location && <OkLine><FaCheck /> Location detected</OkLine>}
              </Field>

              <Field>
                <label>Operating hours</label>
                <InputBox>
                  <span className="ico"><FaClock size={15} /></span>
                  <Input name="operatingHours" value={formData.operatingHours} onChange={handleInputChange} placeholder="Mon–Fri, 9 AM – 5 PM" />
                </InputBox>
              </Field>

              <Field full>
                <label>Services</label>
                <InputBox>
                  <span className="ico"><FaPlus size={15} /></span>
                  <Input name="tempService" value={formData.tempService} onChange={handleInputChange} placeholder="Add a service, e.g. Emergency care" onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), handleAddService())} />
                  <AddBtn type="button" onClick={handleAddService} disabled={!formData.tempService} aria-label="Add service"><FaPlus size={13} /></AddBtn>
                </InputBox>
                <Tags>
                  {formData.services.map((service, index) => (
                    <Tag key={index}>
                      {service}
                      <button type="button" onClick={() => setFormData((prev) => ({ ...prev, services: prev.services.filter((_, i) => i !== index) }))}>×</button>
                    </Tag>
                  ))}
                </Tags>
              </Field>

              <Field full>
                <label>Specialties</label>
                <InputBox>
                  <span className="ico"><FaStethoscope size={15} /></span>
                  <Input name="tempSpecialty" value={formData.tempSpecialty} onChange={handleInputChange} placeholder="Add a specialty, e.g. Cardiology" onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), handleAddSpecialty())} />
                  <AddBtn type="button" onClick={handleAddSpecialty} disabled={!formData.tempSpecialty} aria-label="Add specialty"><FaPlus size={13} /></AddBtn>
                </InputBox>
                <Tags>
                  {formData.specialties.map((specialty, index) => (
                    <Tag key={index}>
                      {specialty}
                      <button type="button" onClick={() => setFormData((prev) => ({ ...prev, specialties: prev.specialties.filter((_, i) => i !== index) }))}>×</button>
                    </Tag>
                  ))}
                </Tags>
              </Field>

              <Field full>
                <label>Summary</label>
                <Textarea name="summary" value={formData.summary} onChange={handleInputChange} placeholder="A short description of your clinic — e.g. a family practice offering same-day appointments and specialist referrals." />
              </Field>
            </Grid>
          </Card>

          {/* Section 2 — doctors */}
          <Card>
            <SectionHead>
              <span className="ico"><FaUserMd /></span>
              <h2>Doctors</h2>
              <span className="step">02 / 03</span>
            </SectionHead>

            {doctors.map((doctor, index) => (
              <Row key={index}>
                <RowGrid>
                  <Field>
                    <label>Full name</label>
                    <InputBox>
                      <span className="ico"><FaUserMd size={15} /></span>
                      <Input type="text" placeholder="Dr. Sapna Chaudhary" value={doctor.name} onChange={(e) => handleDoctorChange(index, "name", e.target.value)} />
                    </InputBox>
                  </Field>
                  <Field>
                    <label>Email</label>
                    <InputBox>
                      <span className="ico"><FaEnvelope size={15} /></span>
                      <Input type="email" placeholder="doctor@clinic.com" value={doctor.email} onChange={(e) => handleDoctorChange(index, "email", e.target.value)} />
                    </InputBox>
                  </Field>
                  <Field>
                    <label>Specialization</label>
                    <InputBox>
                      <span className="ico"><FaStethoscope size={15} /></span>
                      <Input type="text" placeholder="Cardiology" value={doctor.specialization || ""} onChange={(e) => handleDoctorChange(index, "specialization", e.target.value)} />
                    </InputBox>
                  </Field>
                  <Field>
                    <label>Profile photo</label>
                    <InputBox>
                      <span className="ico"><FaImage size={15} /></span>
                      <Input type="file" accept="image/*" onChange={async (e) => {
                        const file = e.target.files[0];
                        if (file) { handleDoctorChange(index, "imageFile", file); await handleDoctorImageUpload(index, file); }
                      }} />
                    </InputBox>
                  </Field>
                </RowGrid>
                {doctor.imageURL && <OkLine><FaCheck /> Photo uploaded</OkLine>}
                {doctors.length > 1 && (
                  <div style={{ marginTop: "0.75rem", textAlign: "right" }}>
                    <RemoveBtn type="button" onClick={() => removeDoctor(index)}>Remove doctor</RemoveBtn>
                  </div>
                )}
              </Row>
            ))}
            <GhostAdd type="button" onClick={addDoctor}><FaPlus /> Add another doctor</GhostAdd>
          </Card>

          {/* Section 3 — administrators */}
          <Card>
            <SectionHead>
              <span className="ico"><FaUserShield /></span>
              <h2>Administrators</h2>
              <span className="step">03 / 03</span>
            </SectionHead>

            {admins.map((admin, index) => (
              <Row key={index}>
                <RowGrid>
                  <Field>
                    <label>Full name</label>
                    <InputBox>
                      <span className="ico"><FaUserShield size={15} /></span>
                      <Input type="text" placeholder="Admin name" value={admin.name} onChange={(e) => handleAdminChange(index, "name", e.target.value)} />
                    </InputBox>
                  </Field>
                  <Field>
                    <label>Email</label>
                    <InputBox>
                      <span className="ico"><FaEnvelope size={15} /></span>
                      <Input type="email" placeholder="admin@clinic.com" value={admin.email} onChange={(e) => handleAdminChange(index, "email", e.target.value)} />
                    </InputBox>
                  </Field>
                </RowGrid>
                {admins.length > 1 && (
                  <div style={{ marginTop: "0.75rem", textAlign: "right" }}>
                    <RemoveBtn type="button" onClick={() => removeAdmin(index)}>Remove admin</RemoveBtn>
                  </div>
                )}
              </Row>
            ))}
            <GhostAdd type="button" onClick={addAdmin}><FaPlus /> Add another administrator</GhostAdd>
          </Card>

          <Terms>
            <input type="checkbox" name="termsAccepted" checked={formData.termsAccepted} onChange={handleInputChange} id="terms" required />
            I agree to the Terms of Service and Privacy Policy.
          </Terms>

          {error && <ErrorMessage><FaExclamationCircle /> {error}</ErrorMessage>}

          <Submit type="submit" disabled={isLoading}>
            {isLoading ? (<><Spinner /> Registering…</>) : ("Complete registration")}
          </Submit>
        </form>
      </Shell>
    </Page>
  );
};

export default ClinicRegistration;
