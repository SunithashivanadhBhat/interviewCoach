import { useEffect, useRef, useState } from "react";
import "./App.css";

const API_BASE_URL =
  process.env.NODE_ENV === "production"
    ? "" // same origin, forwarded by vercel.json
    : process.env.REACT_APP_API_URL || "http://localhost:3001";
    
export default function App() {
  const [messages, setMessages] = useState([]); // { role: "user" | "ai", text, sources? }
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("checking"); // checking | online | offline
  const endRef = useRef(null);

  // GET /api/health once when the page loads
  const checkHealth = async () => {
    setStatus("checking");
    try {
      const res = await fetch(`${API_BASE_URL}/api/health`);
      setStatus(res.ok ? "online" : "offline");
    } catch {
      setStatus("offline");
    }
  };
  useEffect(() => {
    checkHealth();
  }, []);

  // Keep the newest message in view
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // POST /api/chat
  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);

      setMessages((m) => [...m, { role: "ai", text: data.answer, sources: data.sources }]);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault(); // Enter sends, Shift+Enter adds a new line
      send();
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Interview Coach</h1>
        <button className={`status ${status}`} onClick={checkHealth} title="Click to re-check">
          <span className="dot" />
          {status === "online" ? "Server online" : status === "offline" ? "Server offline" : "Checking..."}
        </button>
      </header>

      <main className="chat">
        {messages.length === 0 && (
          <p className="empty">Ask something to test your backend, for example: “What is RAG in one sentence?”</p>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`row ${m.role}`}>
            <div className="bubble">
              <p>{m.text}</p>
              {Array.isArray(m.sources) && m.sources.length > 0 && (
                <details className="sources">
                  <summary>Sources ({m.sources.length})</summary>
                  <ul>
                    {m.sources.map((s, j) => (
                      <li key={j}>{typeof s === "string" ? s : s.text}</li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="row ai">
            <div className="bubble typing" aria-label="Thinking">
              <span /><span /><span />
            </div>
          </div>
        )}

        {error && <div className="error">⚠ {error}</div>}
        <div ref={endRef} />
      </main>

      <footer className="composer">
        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Type a message and press Enter"
          disabled={loading}
        />
        <button onClick={send} disabled={loading || !input.trim()}>
          Send
        </button>
        {messages.length > 0 && (
          <button className="ghost" onClick={() => { setMessages([]); setError(""); }}>
            Clear
          </button>
        )}
      </footer>
    </div>
  );
}