// src/components/PatientInfoPage.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import styled from 'styled-components';
import { FaFilePdf, FaFileImage, FaFileAudio, FaFileVideo, FaArrowLeft, FaUser } from 'react-icons/fa';

const PatientContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background: #f8fafc;
`;

const Sidebar = styled.div`
  width: 250px;
  background: #ffffff;
  padding: 2rem 1rem;
  border-right: 1px solid #e2e8f0;
`;

const SidebarItem = styled.div`
  padding: 1rem;
  margin: 0.5rem 0;
  cursor: pointer;
  border-radius: 8px;
  background: ${({ active }) => (active ? '#f1f5ff' : 'transparent')};
  color: ${({ active }) => (active ? '#2563eb' : '#64748b')};
  transition: all 0.2s ease;

  &:hover {
    background: #f1f5ff;
  }
`;

const MainContent = styled.div`
  flex: 1;
  padding: 2rem;
  background: #f8fafc;
`;

const PatientHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 2rem;
  gap: 1.5rem;
`;

const PatientAvatar = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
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
`;

const FileItem = styled.div`
  display: flex;
  align-items: center;
  padding: 1rem;
  margin: 0.5rem 0;
  background: white;
  border-radius: 8px;
  gap: 1rem;

  svg {
    font-size: 1.5rem;
  }
`;

const TabContent = styled.div`
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
`;

export default function PatientInfoPage() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('diagnosis');
  const [patientData, setPatientData] = useState(null);
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const patientDoc = await getDoc(doc(db, 'users', patientId));
        const historyQuery = query(collection(db, 'appointments'), 
          where('patientId', '==', patientId));
        const reportsQuery = query(collection(db, 'reports'), 
          where('patientId', '==', patientId));

        const [historySnapshot, reportsSnapshot] = await Promise.all([
          getDocs(historyQuery),
          getDocs(reportsQuery)
        ]);

        setPatientData(patientDoc.data());
        setMedicalHistory(historySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setReports(reportsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [patientId]);

  if (loading) return <div>Loading...</div>;

  return (
    <PatientContainer>
      <Sidebar>
        <SidebarItem onClick={() => navigate(-1)}>
          <FaArrowLeft /> Back to Dashboard
        </SidebarItem>
        <SidebarItem 
          active={activeTab === 'diagnosis'} 
          onClick={() => setActiveTab('diagnosis')}
        >
          Patient Data & Diagnosis
        </SidebarItem>
        <SidebarItem 
          active={activeTab === 'reports'} 
          onClick={() => setActiveTab('reports')}
        >
          Medical Reports
        </SidebarItem>
      </Sidebar>

      <MainContent>
        <PatientHeader>
          <PatientAvatar>
            {patientData?.photoURL ? (
              <img src={patientData.photoURL} alt={patientData.name} />
            ) : (
              <FaUser size={40} />
            )}
          </PatientAvatar>
          <div>
            <h1>{patientData?.name}</h1>
            <p>{patientData?.email} | {patientData?.phone}</p>
          </div>
        </PatientHeader>

        <TabContent>
          {activeTab === 'diagnosis' && (
            <div>
              <h2>Medical History</h2>
              {medicalHistory.map(visit => (
                <div key={visit.id} style={{ margin: '1rem 0', padding: '1rem', borderBottom: '1px solid #eee' }}>
                  <h3>{new Date(visit.dateTime?.toDate()).toLocaleDateString()}</h3>
                  <p>Reason: {visit.reasonForVisit}</p>
                  {visit.diagnosis && <p>Diagnosis: {visit.diagnosis}</p>}
                  {visit.prescription && <p>Prescription: {visit.prescription}</p>}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reports' && (
            <div>
              <h2>Medical Reports</h2>
              {reports.map(report => (
                <FileItem key={report.id}>
                  {report.type === 'pdf' && <FaFilePdf color="#e53e3e" />}
                  {report.type === 'image' && <FaFileImage color="#38a169" />}
                  {report.type === 'audio' && <FaFileAudio color="#3182ce" />}
                  {report.type === 'video' && <FaFileVideo color="#805ad5" />}
                  <div>
                    <h4>{report.name}</h4>
                    <p>{new Date(report.date?.toDate()).toLocaleDateString()}</p>
                    <a href={report.url} target="_blank" rel="noreferrer">View File</a>
                  </div>
                </FileItem>
              ))}
            </div>
          )}
        </TabContent>
      </MainContent>
    </PatientContainer>
  );
}