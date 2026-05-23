import { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, User, Trash2, Copy, Check } from 'lucide-react';

function WizardAssistant() {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! I am your Wizards\' Circle operations copilot. Ask me to draft emails, outline agenda items, structure tasks, or review officer operations notes.'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const chatBottomRef = useRef(null);

  // Auto scroll to latest chats
  const scrollToBottom = () => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim() || sending) return;

    const userMessage = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      text: inputText.trim()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setSending(true);

    // Format chat history for Gemini API
    const history = messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({
        role: m.role,
        text: m.text
      }));

    fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessage.text, history })
    })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || 'Failed to query assistant.');
        return payload;
      })
      .then((data) => {
        let responseText = data.response;
        if (responseText.includes("offline sandbox mode") || responseText.includes("no live Gemini API key configured")) {
          responseText = `AI features are currently disabled because no Gemini API key is configured. Core CircleOps features are still available.

AI suggestions should be reviewed by an officer before use.`;
        }
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-${Date.now()}-assistant`,
            role: 'assistant',
            text: responseText
          }
        ]);
        setSending(false);
      })
      .catch((err) => {
        let errorText = err.message;
        if (errorText.includes("API key") || errorText.includes("GEMINI_API_KEY")) {
          errorText = "AI features are currently disabled because no Gemini API key is configured. Core CircleOps features are still available.";
        }
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-${Date.now()}-error`,
            role: 'assistant',
            text: `System Alert: ${errorText}\n\nAI suggestions should be reviewed by an officer before use.`
          }
        ]);
        setSending(false);
      });
  };

  const handleClearHistory = () => {
    if (!window.confirm('Clear all conversation logs?')) return;
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Hello! I am your Wizards\' Circle operations copilot. Ask me to draft emails, outline agenda items, structure tasks, or review officer operations notes.'
      }
    ]);
  };

  const handleCopyText = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-brand-border pb-3 shrink-0">
        <div>
          <h3 className="text-2xl font-bold text-white tracking-wide flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-brand-violet animate-pulse" />
            Operations Wizard Assistant
          </h3>
          <p className="text-xs text-gray-400">Sandbox chat dashboard for Wizards' Circle student officers.</p>
        </div>
        <button
          onClick={handleClearHistory}
          className="px-3 py-1.5 border border-brand-border hover:border-red-500/30 text-gray-400 hover:text-red-400 text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer bg-brand-card/20"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear History
        </button>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto bg-brand-card/10 border border-brand-border/60 rounded-2xl p-6 space-y-4 max-h-[calc(100vh-18rem)] pr-2">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-3 max-w-3xl ${
              m.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-9 h-9 rounded-xl border shrink-0 flex items-center justify-center font-bold text-xs ${
                m.role === 'user'
                  ? 'bg-brand-violet/20 border-brand-violet/40 text-brand-teal'
                  : 'bg-brand-teal/20 border-brand-teal/40 text-brand-violet'
              }`}
            >
              {m.role === 'user' ? <User className="w-4.5 h-4.5" /> : <Bot className="w-4.5 h-4.5" />}
            </div>

            {/* Bubble */}
            <div className="space-y-1.5">
              <div
                className={`p-4 rounded-2xl text-xs leading-relaxed border relative group ${
                  m.role === 'user'
                    ? 'bg-brand-violet/10 border-brand-violet/30 text-white rounded-tr-none'
                    : m.id.includes('error')
                    ? 'bg-red-950/20 border-red-900/40 text-red-300'
                    : 'bg-brand-card/45 border-brand-border text-gray-200 rounded-tl-none'
                }`}
              >
                {/* Copy button for Assistant messages */}
                {m.role === 'assistant' && (
                  <button
                    onClick={() => handleCopyText(m.id, m.text)}
                    className="absolute top-2 right-2 p-1.5 bg-brand-dark/40 hover:bg-brand-dark rounded-lg text-gray-500 hover:text-white transition-opacity opacity-0 group-hover:opacity-100 cursor-pointer border border-brand-border/40"
                  >
                    {copiedId === m.id ? <Check className="w-3.5 h-3.5 text-brand-teal" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}
                
                <p className="whitespace-pre-line pr-4">{m.text}</p>
              </div>

              {/* Timestamp and source identifier */}
              <span className="block text-[9px] text-gray-500 font-mono px-1">
                {m.role === 'user' ? 'Officer' : 'CircleOps Assistant'}
              </span>
            </div>
          </div>
        ))}

        {sending && (
          <div className="flex gap-3 max-w-3xl mr-auto">
            <div className="w-9 h-9 rounded-xl border border-brand-teal/40 bg-brand-teal/20 shrink-0 flex items-center justify-center animate-pulse">
              <Bot className="w-4.5 h-4.5 text-brand-violet" />
            </div>
            <div className="p-4 rounded-2xl bg-brand-card/30 border border-brand-border rounded-tl-none flex items-center gap-2">
              <div className="w-2 h-2 bg-brand-teal rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-brand-teal rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-brand-teal rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Input panel */}
      <form onSubmit={handleSend} className="shrink-0 space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your operations query (e.g. Draft an onboarding greeting for the Marketing team)..."
            className="flex-1 p-3 bg-brand-card/30 border border-brand-border rounded-2xl text-xs text-white focus:outline-none focus:border-brand-teal/80 font-medium placeholder-gray-500 leading-none"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={!inputText.trim() || sending}
            className="px-5 py-3 bg-brand-violet hover:bg-brand-violet/90 disabled:opacity-40 text-white rounded-2xl font-bold flex items-center gap-1.5 transition-all text-xs cursor-pointer shadow-md shadow-brand-violet/10 shrink-0"
          >
            <Send className="w-3.5 h-3.5" /> Send
          </button>
        </div>
        <p className="text-[10px] text-gray-500 italic text-center">
          AI suggestions should be reviewed by an officer before use.
        </p>
      </form>
    </div>
  );
}

export default WizardAssistant;
