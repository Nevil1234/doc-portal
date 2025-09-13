import React, { useState, useEffect } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../firebase";
import { doc, setDoc, collection, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { FaHospital, FaUser, FaEnvelope, FaLock, FaMobileAlt, FaImage, FaStethoscope, FaUserShield } from "react-icons/fa";
import styled, { keyframes } from "styled-components";

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const SignupContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(-45deg, #1a5276, #2980b9, #2c3e50, #3498db);
  background-size: 400% 400%;
  animation: ${gradientAnimation} 15s ease infinite;
  padding: 2rem;
`;

const GlassCard = styled.div`
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(12px);
  border-radius: 24px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 800px;
  padding: 2.5rem;
  animation: ${fadeIn} 0.5s ease-out;
`;

const HeaderSection = styled.div`
  text-align: center;
  margin-bottom: 2rem;

  h2 {
    color: #2c3e50;
    font-size: 2.5rem;
    margin-bottom: 0.5rem;
    font-weight: 700;
  }

  p {
    color: #7f8c8d;
    font-size: 1.1rem;
    margin-bottom: 2rem;
  }
`;

const FormGrid = styled.form`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const InputGroup = styled.div`
  position: relative;
  margin-bottom: 1rem;
`;

const InputIcon = styled.span`
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #3498db;
  font-size: 1.2rem;
  z-index: 1;
`;

const StyledInput = styled.input`
  width: 100%;
  padding: 1rem 1rem 1rem 3rem;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: #f8f9fa;

  &:focus {
    border-color: #3498db;
    box-shadow: 0 0 10px rgba(52, 152, 219, 0.2);
    outline: none;
  }
`;

const StyledSelect = styled.select`
  width: 100%;
  padding: 1rem 1rem 1rem 3rem;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  font-size: 1rem;
  background: #f8f9fa;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%233498db' stroke-width='2'%3e%3cpath d='M7 10l5 5 5-5z'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  background-size: 1em;

  &:focus {
    border-color: #3498db;
    box-shadow: 0 0 10px rgba(52, 152, 219, 0.2);
    outline: none;
  }
`;

const RoleSelection = styled.div`
  display: flex;
  gap: 1rem;
  margin: 1rem 0;
  grid-column: 1 / -1;
`;

const RoleCard = styled.div`
  flex: 1;
  padding: 1.5rem;
  border: 2px solid ${props => props.active ? '#3498db' : '#e0e0e0'};
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: ${props => props.active ? 'rgba(52, 152, 219, 0.05)' : 'transparent'};
  text-align: center;

  &:hover {
    border-color: #3498db;
  }
`;

const SubmitButton = styled.button`
  grid-column: 1 / -1;
  padding: 1.25rem;
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(52, 152, 219, 0.3);
  }

  &:disabled {
    background: #bdc3c7;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const ErrorMessage = styled.div`
  color: #e74c3c;
  background: #fbe3e3;
  padding: 1rem;
  border-radius: 8px;
  margin: 1rem 0;
  text-align: center;
  grid-column: 1 / -1;
`;

const LoginLink = styled.p`
  text-align: center;
  color: #7f8c8d;
  margin-top: 1.5rem;

  a {
    color: #3498db;
    text-decoration: none;
    font-weight: 500;
    transition: all 0.3s ease;

    &:hover {
      color: #2980b9;
      text-decoration: underline;
    }
  }
`;

const Signup = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    mobileNumber: "",
    hospitalName: "",
    imageUrl: "",
    role: "doctor"
  });

  const [hospitals, setHospitals] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHospitals = async () => {
      const clinicsRef = collection(db, "clinics");
      const clinicsSnapshot = await getDocs(clinicsRef);
      const hospitalsList = clinicsSnapshot.docs.map(doc => doc.data().cname);
      setHospitals(hospitalsList);
    };
    fetchHospitals();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!Object.values(formData).every(val => val !== "")) {
      setError("Please fill all fields");
      return;
    }

    setIsLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      const clinicsRef = collection(db, "clinics");
      const clinicsSnapshot = await getDocs(clinicsRef);
      const selectedClinic = clinicsSnapshot.docs.find(doc => doc.data().cname === formData.hospitalName);

      if (!selectedClinic) {
        setError("Selected hospital not found");
        return;
      }

      const userData = {
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        mobile: formData.mobileNumber,
        imageUrl: formData.imageUrl,
        clinicid: selectedClinic.data().clinicid,
        userId: user.uid,
        role: formData.role
      };

      const collectionName = formData.role === "doctor" ? "doctors" : "administrators";
      await setDoc(doc(db, collectionName, user.uid), userData);

      navigate("/login", { state: { signupSuccess: true } });
    } catch (err) {
      setError(err.message);
      console.error("Signup error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SignupContainer>
      <GlassCard>
        <HeaderSection>
          <h2>Create Your Account</h2>
          <p>Join our professional healthcare network</p>
        </HeaderSection>

        <FormGrid onSubmit={handleSignup}>
          {error && <ErrorMessage>{error}</ErrorMessage>}

          <InputGroup>
            <InputIcon><FaHospital /></InputIcon>
            <StyledSelect
              name="hospitalName"
              value={formData.hospitalName}
              onChange={handleInputChange}
              required
            >
              <option value="" disabled>Select Hospital</option>
              {hospitals.map((hospital, index) => (
                <option key={index} value={hospital}>{hospital}</option>
              ))}
            </StyledSelect>
          </InputGroup>

          <InputGroup>
            <InputIcon><FaUser /></InputIcon>
            <StyledInput
              name="firstName"
              placeholder="First Name"
              value={formData.firstName}
              onChange={handleInputChange}
              required
            />
          </InputGroup>

          <InputGroup>
            <InputIcon><FaUser /></InputIcon>
            <StyledInput
              name="lastName"
              placeholder="Last Name"
              value={formData.lastName}
              onChange={handleInputChange}
              required
            />
          </InputGroup>

          <InputGroup>
            <InputIcon><FaEnvelope /></InputIcon>
            <StyledInput
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </InputGroup>

          <InputGroup>
            <InputIcon><FaLock /></InputIcon>
            <StyledInput
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleInputChange}
              required
            />
          </InputGroup>

          <InputGroup>
            <InputIcon><FaMobileAlt /></InputIcon>
            <StyledInput
              name="mobileNumber"
              placeholder="Mobile Number"
              value={formData.mobileNumber}
              onChange={handleInputChange}
              required
            />
          </InputGroup>

          <InputGroup>
            <InputIcon><FaImage /></InputIcon>
            <StyledInput
              name="imageUrl"
              placeholder="Image URL"
              value={formData.imageUrl}
              onChange={handleInputChange}
              required
            />
          </InputGroup>

          <RoleSelection>
            <RoleCard
              active={formData.role === "doctor"}
              onClick={() => setFormData({ ...formData, role: "doctor" })}
            >
              <FaStethoscope size={24} />
              <h4>Doctor</h4>
            </RoleCard>

            <RoleCard
              active={formData.role === "admin"}
              onClick={() => setFormData({ ...formData, role: "admin" })}
            >
              <FaUserShield size={24} />
              <h4>Administrator</h4>
            </RoleCard>
          </RoleSelection>

          <SubmitButton type="submit" disabled={isLoading}>
            {isLoading ? "Creating Account..." : "Sign Up"}
          </SubmitButton>
        </FormGrid>

        <LoginLink>
          Already have an account? <a href="/login">Login here</a>
        </LoginLink>
      </GlassCard>
    </SignupContainer>
  );
};

export default Signup;