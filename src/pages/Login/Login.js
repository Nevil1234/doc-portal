import React, { useState, useEffect } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../firebase";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { useNavigate, useLocation } from "react-router-dom";
import { FiUser, FiLock, FiMail, FiArrowRight, FiCheckCircle, FiActivity, FiSettings } from "react-icons/fi";
import styled from "styled-components";

const Page = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: var(--mc-paper);
  padding: 2rem;
  font-family: var(--mc-body);
  position: relative;
`;

const Card = styled.div`
  background: var(--mc-white);
  border: 1px solid var(--mc-line);
  border-radius: var(--mc-r-lg);
  box-shadow: var(--mc-shadow-lg);
  width: 100%;
  max-width: 1040px;
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  overflow: hidden;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
    max-width: 480px;
  }
`;

/* Left panel embodies the subject: a live queue board, not a shimmer gradient */
const Aside = styled.div`
  background: var(--mc-teal);
  color: #fff;
  padding: 3rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 2.5rem;

  @media (max-width: 820px) { display: none; }
`;

const Brand = styled.div`
  display: flex; align-items: center; gap: 0.55rem;
  font-family: var(--mc-display); font-weight: 800; font-size: 1.3rem; color: #fff;
  span { width: 20px; height: 20px; border-radius: 6px; background: #fff; position: relative; }
  span::after { content:""; position:absolute; inset:0; margin:auto; width:8px; height:2px; background: var(--mc-coral); border-radius:2px; }
`;

const AsideTitle = styled.h1`
  font-family: var(--mc-display); font-weight: 800; font-size: 2.4rem; line-height: 1.08; margin: 0 0 1rem;
`;
const AsideText = styled.p`
  color: #bfe6dd; font-size: 1.05rem; line-height: 1.6; margin: 0;
`;

const MiniTicket = styled.div`
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.16);
  border-radius: var(--mc-r);
  padding: 1.1rem 1.25rem;
  display: flex; align-items: center; justify-content: space-between;
  .lbl { font-size: 0.75rem; color: #bfe6dd; display: block; margin-bottom: 0.2rem; }
  .val { font-family: var(--mc-mono); font-weight: 700; font-size: 1.6rem; color: #fff; }
  .eta { color: var(--mc-coral); }
  .live { display: inline-flex; align-items: center; gap: 0.35rem; font-family: var(--mc-mono);
    font-size: 0.68rem; font-weight: 700; letter-spacing: 0.1em; color: #fff; }
  .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--mc-coral); animation: mc-pulse 1.8s infinite; }
`;

const FormWrap = styled.div`
  padding: 3rem;
  @media (max-width: 480px) { padding: 2rem 1.5rem; }
`;

const Header = styled.div`
  margin-bottom: 2rem;
`;
const Eyebrow = styled.span`
  font-family: var(--mc-mono); font-size: 0.75rem; font-weight: 700; letter-spacing: 0.14em;
  text-transform: uppercase; color: var(--mc-teal-600);
`;
const Title = styled.h2`
  font-family: var(--mc-display); font-size: 1.9rem; font-weight: 700; color: var(--mc-ink); margin: 0.5rem 0 0;
`;

const Form = styled.form`
  display: flex; flex-direction: column; gap: 1.25rem;
`;

const Field = styled.label`
  display: flex; flex-direction: column; gap: 0.4rem;
  font-size: 0.85rem; font-weight: 600; color: var(--mc-ink-600);
`;
const fieldInput = `
  width: 100%;
  padding: 0.85rem 1rem;
  border: 1.5px solid var(--mc-line);
  border-radius: var(--mc-r-sm);
  font-size: 1rem;
  font-family: var(--mc-body);
  color: var(--mc-ink);
  background: var(--mc-paper);
  transition: border-color .2s ease, box-shadow .2s ease;
  &:focus { outline: none; border-color: var(--mc-teal); box-shadow: 0 0 0 4px rgba(11,79,74,0.10); background: #fff; }
`;
const Input = styled.input`${fieldInput}`;
const Select = styled.select`
  ${fieldInput}
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230B4F4A' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  background-size: 1.1em;
  padding-right: 2.75rem;
`;

const Roles = styled.div`
  display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; margin: 0.25rem 0;
`;
const RoleCard = styled.button`
  type: button;
  text-align: left;
  padding: 1rem;
  border: 1.5px solid ${p => p.active ? 'var(--mc-teal)' : 'var(--mc-line)'};
  border-radius: var(--mc-r);
  background: ${p => p.active ? 'var(--mc-mint)' : 'var(--mc-white)'};
  cursor: pointer;
  transition: all .2s ease;
  &:hover { border-color: var(--mc-teal-600); }
  &:focus-visible { outline: 3px solid var(--mc-coral); outline-offset: 2px; }
`;
const RoleIcon = styled.span`
  display: grid; place-items: center; width: 38px; height: 38px; border-radius: 10px;
  background: ${p => p.active ? 'var(--mc-teal)' : 'var(--mc-mint)'};
  color: ${p => p.active ? '#fff' : 'var(--mc-teal)'};
  margin-bottom: 0.6rem;
`;
const RoleTitle = styled.div`
  font-family: var(--mc-display); font-weight: 700; font-size: 0.98rem; color: var(--mc-ink);
`;
const RoleDesc = styled.div`
  font-size: 0.8rem; color: var(--mc-ink-400); line-height: 1.4; margin-top: 0.2rem;
`;

const Submit = styled.button`
  margin-top: 0.5rem;
  background: var(--mc-teal); color: #fff;
  padding: 0.95rem; border: none; border-radius: var(--mc-r-sm);
  font-family: var(--mc-body); font-size: 1rem; font-weight: 600; cursor: pointer;
  display: flex; align-items: center; justify-content: center; gap: 0.6rem;
  transition: background .2s ease, transform .15s ease;
  &:hover { background: var(--mc-teal-700); transform: translateY(-1px); }
  &:focus-visible { outline: 3px solid var(--mc-coral); outline-offset: 2px; }
`;

const Footer = styled.div`
  margin-top: 1.75rem; text-align: center; font-size: 0.9rem; color: var(--mc-ink-400);
`;

const Banner = styled.div`
  color: ${p => p.error ? 'var(--mc-danger)' : 'var(--mc-ok)'};
  background: ${p => p.error ? '#FCEBEA' : '#E6F4EC'};
  border: 1px solid ${p => p.error ? '#F3C9C6' : '#B7E2C9'};
  padding: 0.9rem 1rem; border-radius: var(--mc-r-sm);
  display: flex; align-items: center; gap: 0.7rem; font-size: 0.92rem; font-weight: 500;
`;
const Toast = styled(Banner)`
  position: absolute; top: 1.5rem; left: 50%; transform: translateX(-50%); z-index: 5; box-shadow: var(--mc-shadow);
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
        const clinicsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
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
      if (!clinicId || !email || !password) {
        throw new Error("Please fill all required fields");
      }
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const userCollection = role === "doctor" ? "doctors" : "administrators";
      const userDocRef = doc(db, userCollection, user.uid);
      const userDoc = await getDoc(userDocRef);
      if (!userDoc.exists()) {
        throw new Error("User account not found in system records");
      }
      const userData = userDoc.data();
      if (userData.clinicId !== clinicId) {
        throw new Error("User does not belong to the selected clinic");
      }
      navigate(`/${role}-dashboard`, { state: { user: userData, clinicId, role } });
    } catch (err) {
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
    <Page>
      {signupSuccess && (
        <Toast><FiCheckCircle size={20} />Account created. Log in to continue.</Toast>
      )}

      <Card>
        <Aside>
          <Brand><span aria-hidden="true" />MedClic</Brand>
          <div>
            <AsideTitle>Run your clinic on a live queue.</AsideTitle>
            <AsideText>
              Sign in to call the next patient, update wait times, and keep the waiting
              room calm — all in real time.
            </AsideText>
          </div>
          <MiniTicket>
            <div>
              <span className="lbl">Now serving</span>
              <span className="val">#14</span>
            </div>
            <div>
              <span className="lbl">Avg. wait</span>
              <span className="val eta">~15<small>m</small></span>
            </div>
            <span className="live"><span className="dot" />LIVE</span>
          </MiniTicket>
        </Aside>

        <FormWrap>
          <Header>
            <Eyebrow>Staff sign in</Eyebrow>
            <Title>Secure portal access</Title>
          </Header>

          <Form onSubmit={handleLogin}>
            {error && <Banner error><FiActivity size={18} />{error}</Banner>}

            <Field>
              Clinic
              <Select value={clinicId} onChange={(e) => setClinicId(e.target.value)} required>
                <option value="" disabled>Select your clinic</option>
                {clinics.map(clinic => (
                  <option key={clinic.id} value={clinic.id}>{clinic.name}</option>
                ))}
              </Select>
            </Field>

            <Field>
              Email address
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@clinic.com" required />
            </Field>

            <Field>
              Password
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </Field>

            <Roles>
              <RoleCard type="button" active={role === 'doctor'} onClick={() => setRole('doctor')}>
                <RoleIcon active={role === 'doctor'}><FiUser size={20} /></RoleIcon>
                <RoleTitle>Doctor</RoleTitle>
                <RoleDesc>See patient records and the live queue</RoleDesc>
              </RoleCard>
              <RoleCard type="button" active={role === 'admin'} onClick={() => setRole('admin')}>
                <RoleIcon active={role === 'admin'}><FiSettings size={20} /></RoleIcon>
                <RoleTitle>Clinic admin</RoleTitle>
                <RoleDesc>Manage clinic operations and staff</RoleDesc>
              </RoleCard>
            </Roles>

            <Submit type="submit">
              Continue to dashboard
              <FiArrowRight size={18} />
            </Submit>
          </Form>

          <Footer>Need an account? Ask your clinic admin to add you.</Footer>
        </FormWrap>
      </Card>
    </Page>
  );
};

export default Login;
