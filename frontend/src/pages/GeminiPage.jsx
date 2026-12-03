
import { useNavigate } from "react-router-dom";
import { ArrowLeft, BrainCircuit } from "lucide-react";

import GeminiAssistant from "../components/GeminiAssistant";
import "../App.css";

function GeminiPage() {
  const navigate = useNavigate();

  return (
    <div className="gemini-page">
      <nav className="gemini-navbar">
        <button
          className="gemini-back-button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <div className="gemini-page-logo">
          <BrainCircuit size={22} />
          <span>
            Collab<span className="logo-highlight">Sphere</span>
          </span>
        </div>
      </nav>

      <main className="gemini-page-content">
        <div className="gemini-page-heading">
          <div className="gemini-page-icon">
            <BrainCircuit size={28} />
          </div>

          <h1>Gemini AI Assistant</h1>

          <p>
            Ask anything about coding, projects, or development.
            Your AI-powered coding companion is here to help.
          </p>
        </div>

        <GeminiAssistant />
      </main>
    </div>
  );
}

export default GeminiPage;
