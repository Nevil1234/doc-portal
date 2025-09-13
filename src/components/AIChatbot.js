import React, { useState, useRef, useEffect } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import styled from "styled-components";
import { FaRobot, FaUser, FaPaperPlane, FaPills, FaStethoscope } from "react-icons/fa";
import { format } from "date-fns";
import { HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { auth } from "../firebase";

const AIChatbot = ({
  patientData,
  medicalHistory,
  reports,
  diagnosisHistory,
}) => {
  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const chatEndRef = useRef(null);

  const genAI = new GoogleGenerativeAI(process.env.REACT_APP_GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash-latest",
    safetySettings: [
      {
        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
      },
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
      },
      {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
      },
      {
        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
      },
      {
        category: HarmCategory.HARM_CATEGORY_CIVIC_INTEGRITY,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
      }
    ],
  });

  const safeFormat = (date, formatStr) => {
    try {
      return date ? format(new Date(date), formatStr) : "Date not available";
    } catch {
      return "Invalid date";
    }
  };

  const safeJoin = (arr, transform = (x) => x) => {
    try {
      return arr?.map(transform).join("\n") || "No data available";
    } catch {
      return "Data format error";
    }
  };

  // Enhanced system prompt
  const systemPrompt = `You are a clinical decision support AI assisting Dr. ${
    auth.currentUser?.displayName || "the physician"
  }. Combine patient-specific data with general medical knowledge when appropriate.

## PATIENT CONTEXT
- Name: ${patientData?.name || "N/A"}
- Age: ${patientData?.age || "N/A"} 
- Blood Group: ${patientData?.bloodGroup || "N/A"}

## MEDICAL HISTORY
${safeJoin(
  medicalHistory,
  (visit) => `• [${safeFormat(visit.dateTime, "MMM dd, yyyy")}] ${
    visit.reasonForVisit || "Office Visit"
  }
  - Diagnosis: ${visit.diagnosis || "Not recorded"}
  - Prescription: ${visit.prescription || "None prescribed"}`
)}

## DIAGNOSTIC REPORTS
${safeJoin(
  reports,
  (report) => `• [${safeFormat(report.date, "MMM dd, yyyy")}] ${
    report.title || "Untitled Report"
  } (${report.type || "General"})
  - Notes: ${report.notes || "No additional notes"}`
)}

## PREVIOUS DIAGNOSES
${safeJoin(
  diagnosisHistory,
  (d) =>
    `• [${safeFormat(d.date, "MMM dd, yyyy")}] ${
      d.notes || "No detailed notes provided"
    }`
)}

## CLINICAL GUIDELINES
1. PRIORITIZE analysis of provided patient data
2. When suggesting medications:
   - Consider allergies, interactions, and patient history
   - Include standard dosages with "Consult for patient-specific dosing"
3. For probable diagnoses:
   - Flag patterns in patient history
   - Use "Potential consideration:" prefix
   - Always add "Requires clinical confirmation"
4. General knowledge should:
   - Be clearly marked as "General medical information:"
   - Relate to patient's context
   - Include references to latest guidelines when possible
5. Safety first:
   - Flag dangerous medication combinations
   - Note contraindications from patient data
   - Emphasize urgent care needs when critical symptoms are present`;

  // Enhanced response formatting
  const formatResponse = (text) => {
    // Remove all markdown bold (**) and italics (*)
    const cleanText = text.replace(/\*\*/g, "").replace(/\*/g, "");
    return cleanText
      .replace(/(Potential consideration:)/g, "$1\n")
      .replace(/(Recommended approach:)/g, "\n$1")
      .replace(/(General medical information:)/g, "\n🌟 $1")
      .replace(/(Critical warning:)/g, "\n⚠️ $1")
      .replace(/-\s/g, "\n• ");
  };

  useEffect(() => {
    setMessages([
      {
        text: "Hello! I'm your AI medical assistant. Ask me anything about the patient's medical history.",
        isBot: true,
        timestamp: new Date().toISOString(),
      },
    ]);
  }, []);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Modified handleSubmit function
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    try {
      setIsLoading(true);
      setError("");

      const userMessage = inputMessage;
      setMessages((prev) => [
        ...prev,
        {
          text: userMessage,
          isBot: false,
          timestamp: new Date().toISOString(),
        },
      ]);
      setInputMessage("");

      const chat = model.startChat({
        history: [
          {
            role: "user",
            parts: [{ text: systemPrompt }],
          },
          {
            role: "model",
            parts: [{ text: "Understood. I'll provide patient-specific analysis first, supplement with general medical context when relevant, and always include necessary disclaimers." }],
          },
        ],
        generationConfig: {
          maxOutputTokens: 1500,
          temperature: 0.35,
          topP: 0.9,
        },
      });

      const result = await chat.sendMessage(`
        Physician query: ${userMessage}
        
        Respond with:
        1. Patient-specific analysis
        2. Relevant general knowledge (if needed)
        3. Clinical suggestions (medications/diagnostics)
        4. Safety considerations
        
        Format using concise medical notation:`);

      const response = await result.response;
      const formattedText = formatResponse(response.text());

      setMessages((prev) => [
        ...prev,
        {
          text: formattedText,
          isBot: true,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      console.error("Clinical Error:", err);
      setError(`Clinical safety restriction: ${err.message || "Response blocked due to safety constraints"}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ChatContainer>
      <ChatMessages>
        {messages.map((message, index) => (
          <MessageBubble key={index} isBot={message.isBot}>
            <MessageIcon>
              {message.isBot ? (
                <ClinicalIcon type={message.text.includes("Potential consideration") ? "diagnosis" : "med"}>
                  {message.text.includes("Potential consideration") ? <FaStethoscope /> : <FaPills />}
                </ClinicalIcon>
              ) : (
                <FaUser />
              )}
            </MessageIcon>
            <MessageText isBot={message.isBot}>{message.text}</MessageText>
          </MessageBubble>
        ))}
        <div ref={chatEndRef} />
        {isLoading && (
          <TypingIndicator>
            <FaRobot />
            <span>Analyzing medical data...</span>
          </TypingIndicator>
        )}
        {error && (
          <ErrorMessage>
            <strong>Medical Analysis Restricted:</strong> {error}
          </ErrorMessage>
        )}
      </ChatMessages>

      <ChatForm onSubmit={handleSubmit}>
        <ChatInput
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Ask about patient's medical history..."
          disabled={isLoading}
        />
        <SendButton type="submit" disabled={isLoading}>
          <FaPaperPlane />
        </SendButton>
      </ChatForm>
    </ChatContainer>
  );
};

// Styled components
const ChatContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 70vh;
  background: #f8fafc;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
`;

const ChatMessages = styled.div`
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
  background: white;
  border-radius: 12px 12px 0 0;
`;

const MessageBubble = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  background: ${({ isBot }) => (isBot ? "#f1f5f9" : "#3b82f6")};
  color: ${({ isBot }) => (isBot ? "#1e293b" : "white")};
  padding: 1rem;
  border-radius: 12px;
  max-width: 80%;
  align-self: ${({ isBot }) => (isBot ? "flex-start" : "flex-end")};
`;

const MessageIcon = styled.div`
  svg {
    font-size: 1.5rem;
  }
`;

// Enhanced MessageText for clinical formatting
const MessageText = styled.div`
  flex: 1;
  white-space: pre-wrap;
  line-height: 1.7;
  font-family: 'Segoe UI', system-ui;

  strong {
    color: ${({ isBot }) => (isBot ? "#1e3a8a" : "inherit")};
  }

  ul {
    margin: 0.5rem 0;
    padding-left: 1.5rem;
  }

  li {
    margin: 0.3rem 0;
  }

  .warning {
    color: #dc2626;
    font-weight: 500;
  }

  .recommendation {
    color: #16a34a;
    font-weight: 500;
  }
`;

// New ClinicalIcon for diagnosis/medication
const ClinicalIcon = styled.span`
  margin-right: 0.5rem;
  ${({ type }) => type === 'med' && `color: #3b82f6;`}
  ${({ type }) => type === 'diagnosis' && `color: #10b981;`}
`;

const TypingIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #64748b;
  padding: 1rem;
`;

const ErrorMessage = styled.div`
  color: #ef4444;
  padding: 1rem;
  background: #fee2e2;
  border-radius: 8px;
  margin: 1rem;
`;

const ChatForm = styled.form`
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  background: white;
  border-top: 2px solid #e2e8f0;
`;

const ChatInput = styled.input`
  flex: 1;
  padding: 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;

  &:focus {
    outline: none;
    border-color: #3b82f6;
  }
`;

const SendButton = styled.button`
  padding: 1rem 1.5rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: #2563eb;
  }

  &:disabled {
    background: #94a3b8;
    cursor: not-allowed;
  }

  svg {
    font-size: 1.2rem;
  }
`;

export default AIChatbot;
