import React, { useState, useEffect } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../firebase";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { useNavigate, useLocation } from "react-router-dom";
import { FiUser, FiLock, FiMail, FiArrowRight, FiCheckCircle, FiActivity, FiSettings } from "react-icons/fi";
import styled, { keyframes } from "styled-components";


const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const LoginContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(-45deg, #1a5276, #2980b9, #2c3e50, #3498db);
  background-size: 400% 400%;
  animation: ${gradientAnimation} 15s ease infinite;
  padding: 2rem;
  position: relative;
  overflow: hidden;
`;

const GlassCard = styled.div`
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(12px);
  border-radius: 24px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 1200px;
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  overflow: hidden;
  position: relative;
  z-index: 1;
  transition: transform 0.3s ease;

  &:hover {
    transform: translateY(-2px);
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const WelcomeSection = styled.div`
  background: linear-gradient(135deg, #1a5276 0%, #2980b9 100%);
  padding: 4rem;
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: center;
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: linear-gradient(45deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%);
    animation: ${gradientAnimation} 8s linear infinite;
  }
`;

const WelcomeTitle = styled.h1`
  font-size: 2.75rem;
  margin-bottom: 1.5rem;
  font-weight: 700;
  line-height: 1.2;
  position: relative;
  z-index: 1;
`;

const WelcomeText = styled.p`
  font-size: 1.15rem;
  opacity: 0.95;
  line-height: 1.6;
  position: relative;
  z-index: 1;
`;

const AuthContainer = styled.div`
  padding: 4rem;
  position: relative;

  @media (max-width: 480px) {
    padding: 2rem;
  }
`;

const FormHeader = styled.div`
  margin-bottom: 2.5rem;
  text-align: center;
`;

const FormTitle = styled.h2`
  font-size: 2rem;
  color: #2c3e50;
  margin-bottom: 1.25rem;
  font-weight: 600;
`;

const DecorativeLine = styled.div`
  width: 80px;
  height: 4px;
  background: #2980b9;
  margin: 0 auto;
  border-radius: 2px;
  transform: skewX(-15deg);
`;

const ModernForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
`;

const InputGroup = styled.div`
  position: relative;
  margin-bottom: 1.25rem;
`;

// Replace your current ModernInput, InputLabel, and ModernSelect components with these:

const InputLabel = styled.label`
  position: absolute;
  left: 1rem;
  top: ${props => props.filled ? '-0.75rem' : '50%'};
  transform: ${props => props.filled ? 'translateY(0)' : 'translateY(-50%)'};
  color: ${props => props.filled ? '#2980b9' : '#7f8c8d'};
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  pointer-events: none;
  font-size: ${props => props.filled ? '0.85rem' : '1rem'};
  background: ${props => props.filled ? 'white' : 'transparent'};
  padding: ${props => props.filled ? '0 0.5rem' : '0'};
  font-weight: ${props => props.filled ? '500' : 'normal'};
  z-index: 2;
  left: 1rem;
  padding: 0 0.5rem;
`;

const ModernInput = styled.input`
  width: 100%;
  padding: 1.25rem;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 1rem;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: transparent;

  &:focus {
    border-color: #2980b9;
    box-shadow: 0 0 0 4px rgba(41, 128, 185, 0.15);
    outline: none;
  }

  &:not(:placeholder-shown) + ${InputLabel},
  &:focus + ${InputLabel} {
    top: -0.75rem;
    left: 0.8rem;
    font-size: 0.85rem;
    background: white;
    padding: 0 0.5rem;
    color: #2980b9;
    font-weight: 500;
  }
`;

const ModernSelect = styled.select`
  width: 100%;
  padding: 1.25rem 3rem 1.25rem 1.25rem; // Added right padding for arrow
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 1rem;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: white;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233498db' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  background-size: 1em;
  z-index: 1;
  
  &:focus {
    border-color: #2980b9;
    box-shadow: 0 0 0 4px rgba(41, 128, 185, 0.15);
    outline: none;
  }

  option {
    color: #2c3e50;
    font-size: 1rem;
    background: white;
    padding: 10px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }
`;
const RoleSelection = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin: 2rem 0;
`;

const RoleCard = styled.div`
  padding: 1.75rem;
  border: 2px solid ${props => props.active ? '#2980b9' : '#e0e0e0'};
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  text-align: center;
  background: ${props => props.active ? 'rgba(41, 128, 185, 0.03)' : 'transparent'};
  box-shadow: ${props => props.active ? '0 4px 12px rgba(41, 128, 185, 0.1)' : 'none'};

  &:hover {
    border-color: ${props => props.active ? '#2980b9' : '#c0c0c0'};
    transform: translateY(-2px);
  }
`;

const RoleIcon = styled.div`
  width: 48px;
  height: 48px;
  margin: 0 auto 1.5rem;
  border-radius: 50%;
  background: ${props => props.active ? '#2980b9' : '#e0e0e0'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.active ? 'white' : '#7f8c8d'};
  font-size: 1.5rem;
  transition: all 0.3s ease;
`;

const RoleTitle = styled.h3`
  font-size: 1.1rem;
  margin-bottom: 0.75rem;
  color: #2c3e50;
  font-weight: 600;
`;

const RoleDescription = styled.p`
  font-size: 0.95rem;
  color: #7f8c8d;
  line-height: 1.5;
`;

const ModernButton = styled.button`
  background: linear-gradient(135deg, #2980b9 0%, #1a5276 100%);
  color: white;
  padding: 1.25rem;
  border: none;
  border-radius: 10px;
  font-size: 1.05rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: linear-gradient(45deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%);
    animation: ${gradientAnimation} 3s linear infinite;
    opacity: 0.3;
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(41, 128, 185, 0.3);
  }

  &:active {
    transform: translateY(0);
  }
`;

const AuthFooter = styled.div`
  margin-top: 2.5rem;
  text-align: center;
  font-size: 0.95rem;
  color: #7f8c8d;
`;

// const FooterLink = styled.a`
//   color: #2980b9;
//   text-decoration: none;
//   font-weight: 500;
//   transition: all 0.3s ease;
//   position: relative;

//   &::after {
//     content: '';
//     position: absolute;
//     bottom: -2px;
//     left: 0;
//     width: 0;
//     height: 2px;
//     background: #2980b9;
//     transition: width 0.3s ease;
//   }

//   &:hover {
//     &::after {
//       width: 100%;
//     }
//   }
// `;

const ErrorMessage = styled.div`
  background: #fee;
  color: #c00;
  padding: 1.25rem;
  border-radius: 10px;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  border: 2px solid #ffcccc;
`;

const SuccessMessage = styled.div`
  background: #e8f9f0;
  color: #007a4d;
  padding: 1.25rem;
  border-radius: 10px;
  margin-bottom: 2rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  border: 2px solid #a3e9c0;
  position: absolute;
  top: 2rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
`;



const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [clinicId, setClinicId] = useState("");
  const [clinics, setClinics] = useState([]);
  const [role, setRole] = useState("doctor");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const signupSuccess = location.state?.signupSuccess;

  useEffect(() => {
    const fetchClinics = async () => {
      try {
        const clinicsRef = collection(db, "clinics");
        const snapshot = await getDocs(clinicsRef);
        const clinicsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setClinics(clinicsData);
      } catch (err) {
        console.error("Error fetching clinics:", err);
      }
    };
    fetchClinics();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // Validate inputs
      if (!clinicId || !email || !password) {
        throw new Error("Please fill all required fields");
      }

      // 1. Authenticate with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Determine user collection based on role
      const userCollection = role === "doctor" ? "doctors" : "administrators";

      // 3. Check if user exists in the appropriate collection
      const userDocRef = doc(db, userCollection, user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        throw new Error("User account not found in system records");
      }

      const userData = userDoc.data();

      // 4. Verify clinic match
      if (userData.clinicId !== clinicId) {
        throw new Error("User does not belong to the selected clinic");
      }

      // 5. Successful login - redirect to dashboard
      navigate(`/${role}-dashboard`, { 
        state: { 
          user: userData,
          clinicId,
          role
        }
      });

    } catch (err) {
      // Handle specific error cases
      let errorMessage = err.message;
      
      if (err.code === "auth/invalid-credential") {
        errorMessage = "Invalid email or password";
      } else if (err.code === "auth/too-many-requests") {
        errorMessage = "Too many failed attempts. Try again later";
      }

      setError(errorMessage);
      console.error("Login error:", err);
    }
  };

  return (
    <LoginContainer>
      {signupSuccess && (
        <SuccessMessage>
          <FiCheckCircle size={24} />
          Signup successful! Please log in.
        </SuccessMessage>
      )}

      <GlassCard>
        <WelcomeSection>
          <WelcomeTitle>Welcome to MedClic</WelcomeTitle>
          <WelcomeText>
            Transform your clinic management with our intelligent healthcare platform.
          </WelcomeText>
        </WelcomeSection>

        <AuthContainer>
          <FormHeader>
            <FormTitle>Secure Portal Access</FormTitle>
            <DecorativeLine />
          </FormHeader>

          <ModernForm onSubmit={handleLogin}>
            {error && <ErrorMessage><FiActivity size={20} />{error}</ErrorMessage>}

            <InputGroup>
              <ModernSelect
                value={clinicId}
                onChange={(e) => setClinicId(e.target.value)}
                required
              >
                <option value="" disabled>Select Clinic</option>
                {clinics.map(clinic => (
                  <option key={clinic.id} value={clinic.id}>
                    {clinic.name}
                  </option>
                ))}
              </ModernSelect>
              <InputLabel filled={!!clinicId}>
                <FiUser size={18} />
                Clinic
              </InputLabel>
            </InputGroup>

            <InputGroup>
              <ModernInput
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <InputLabel filled={email !== ""}>
                <FiMail size={18} />
                Email Address
              </InputLabel>
            </InputGroup>

            <InputGroup>
              <ModernInput
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <InputLabel filled={password !== ""}>
                <FiLock size={18} />
                Password
              </InputLabel>
            </InputGroup>

            <RoleSelection>
              <RoleCard 
                active={role === 'doctor'} 
                onClick={() => setRole('doctor')}
              >
                <RoleIcon active={role === 'doctor'}>
                  <FiUser size={24} />
                </RoleIcon>
                <RoleTitle>Medical Practitioner</RoleTitle>
                <RoleDescription>Access patient records and appointments</RoleDescription>
              </RoleCard>

              <RoleCard 
                active={role === 'admin'} 
                onClick={() => setRole('admin')}
              >
                <RoleIcon active={role === 'admin'}>
                  <FiSettings size={24} />
                </RoleIcon>
                <RoleTitle>Clinic Admin</RoleTitle>
                <RoleDescription>Manage clinic operations and staff</RoleDescription>
              </RoleCard>
            </RoleSelection>

            <ModernButton type="submit">
              Continue to Dashboard
              <FiArrowRight size={20} />
            </ModernButton>
          </ModernForm>

          <AuthFooter>
            <p>For Creating New Account. Contact Us</p>
          </AuthFooter>
        </AuthContainer>
      </GlassCard>
    </LoginContainer>
  );
};

export default Login;