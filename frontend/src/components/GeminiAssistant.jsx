import API_BASE from "../config/api";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function GeminiAssistant() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const askGemini = async (e) => {
    e.preventDefault();

    if (!question.trim() || loading) return;

    setLoading(true);
    setAnswer("");
    setError("");

    try {
      const response = await fetch(
        `${API_BASE}/api/gemini/ask`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: question.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Something went wrong"
        );
      }

      setAnswer(data.answer || "Gemini did not return an answer.");
    } catch (err) {
      setError(err.message || "Unable to connect to Gemini.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gemini-assistant">
      <form className="gemini-form" onSubmit={askGemini}>
        <textarea
          className="gemini-input"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask Gemini about coding, projects, or development..."
          rows={4}
          disabled={loading}
        />

        <div className="gemini-form-footer">
          <span className="gemini-hint">
            Get clear explanations with examples
          </span>

          <button
            className="gemini-submit"
            type="submit"
            disabled={loading || !question.trim()}
          >
            {loading ? "Thinking..." : "Ask Gemini"}
          </button>
        </div>
      </form>

      {loading && (
        <div className="gemini-loading">
          <span className="gemini-spinner" />
          <p>Gemini is preparing your answer...</p>
        </div>
      )}

      {error && (
        <div className="gemini-error">
          <strong>Something went wrong</strong>
          <p>{error}</p>
        </div>
      )}

      {answer && (
        <section className="gemini-answer">
          <div className="gemini-answer-heading">
            <div>
              <span className="gemini-answer-label">AI RESPONSE</span>
              <h3>Gemini's Answer</h3>
            </div>
          </div>

          <div className="gemini-answer-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {answer}
            </ReactMarkdown>
          </div>
        </section>
      )}
    </div>
  );
}

export default GeminiAssistant;
