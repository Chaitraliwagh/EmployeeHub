import { useState, useRef, useEffect } from 'react';
import { FiMessageCircle, FiX, FiSend } from 'react-icons/fi';
import { askAssistant } from '../../services/AiAssistantService';
import { useAuth } from '../../context/AuthContext';
import './AiAssistantWidget.css';

const STARTER_QUESTIONS = [
  'How many pending leave requests are there?',
  "What's today's attendance breakdown?",
  'Which department has the most employees?',
];

const AiAssistantWidget = () => {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, open]);

  if (!isAuthenticated) return null;

  const send = (question) => {
    const text = (question ?? input).trim();
    if (!text || sending) return;
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setInput('');
    setSending(true);
    askAssistant(text)
      .then((res) => setMessages((prev) => [...prev, { role: 'ai', text: res.data.answer }]))
      .catch(() => setMessages((prev) => [...prev, { role: 'ai', text: 'Something went wrong — try again.' }]))
      .finally(() => setSending(false));
  };

  return (
    <div className="ems-ai-widget">
      {open && (
        <div className="ems-ai-panel ems-animate-in">
          <div className="ems-ai-panel-header">
            <strong>HR Assistant</strong>
            <button onClick={() => setOpen(false)} aria-label="Close"><FiX /></button>
          </div>
          <div className="ems-ai-panel-body" ref={listRef}>
            {messages.length === 0 && (
              <div className="ems-ai-empty">
                <p className="text-soft">Ask me about attendance, leave, departments, or performance — I only answer from real data.</p>
                <div className="ems-ai-starters">
                  {STARTER_QUESTIONS.map((q) => (
                    <button key={q} onClick={() => send(q)}>{q}</button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`ems-ai-bubble ems-ai-bubble-${m.role}`}>{m.text}</div>
            ))}
            {sending && <div className="ems-ai-bubble ems-ai-bubble-ai ems-ai-typing">Thinking…</div>}
          </div>
          <form className="ems-ai-panel-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question…"
              disabled={sending}
            />
            <button type="submit" disabled={sending || !input.trim()} aria-label="Send"><FiSend size={16} /></button>
          </form>
        </div>
      )}

      <button className="ems-ai-fab" onClick={() => setOpen((o) => !o)} aria-label="Open AI Assistant">
        {open ? <FiX size={22} /> : <FiMessageCircle size={22} />}
      </button>
    </div>
  );
};

export default AiAssistantWidget;