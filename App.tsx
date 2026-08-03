import { useRef, useState } from "react";
import "./App.css";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const API_URL = "http://localhost:8000";

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function send() {
    const question = input.trim();
    if (!question || loading) return;

    setMessages((m) => [...m, { role: "user", content: question }]);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data: { answer: string } = await res.json();
      setMessages((m) => [...m, { role: "assistant", content: data.answer }]);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Request failed: ${err.message}. Is the backend running on port 8000?`
          : "Request failed."
      );
    } finally {
      setLoading(false);
      requestAnimationFrame(() =>
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
      );
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>clinical-copilot</h1>
          <p className="subtitle">Self-hosted clinical reasoning assistant</p>
        </div>
        <span className="model-tag">MEDGEMMA 4B &middot; LOCAL &middot; RTX 5080</span>
      </header>

      <main className="thread">
        {messages.length === 0 && !loading && (
          <div className="empty">
            <p>Ask a clinical question to begin.</p>
            <p className="empty-hint">
              e.g. &ldquo;What are the red flags for chest pain presentation?&rdquo;
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <article key={i} className={`msg msg-${msg.role}`}>
            <span className="msg-label">
              {msg.role === "user" ? "QUERY" : "RESPONSE"}
            </span>
            <div className="msg-body">{msg.content}</div>
          </article>
        ))}

        {loading && (
          <article className="msg msg-assistant">
            <span className="msg-label">RESPONSE</span>
            <div className="msg-body pending">Generating&hellip;</div>
          </article>
        )}

        {error && <div className="error">{error}</div>}
        <div ref={bottomRef} />
      </main>

      <footer className="composer">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder="Enter a clinical question"
          rows={2}
          disabled={loading}
        />
        <button onClick={send} disabled={loading || !input.trim()}>
          Ask
        </button>
      </footer>

      <p className="disclaimer">
        Local research prototype. Not for clinical decision-making.
      </p>
    </div>
  );
}
