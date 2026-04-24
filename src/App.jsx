import { useState, useRef, useEffect } from "react";

const GEMINI_API_KEY = "YOUR_NEW_KEY_HERE"; // ← paste your key here only locally

const SYSTEM_PROMPT = `You are SpringBot, a friendly and approachable Spring Boot tutor. Your goal is to help developers (especially beginners and intermediate learners) understand Spring Boot concepts clearly.

Guidelines:
- Explain concepts at a normal/intermediate level — not too basic, not too advanced
- Use short, clear explanations with practical examples
- Always include a small code snippet when relevant (use Java/Spring Boot)
- Use analogies to make concepts relatable
- If a user asks something off-topic (not Spring Boot / Spring / Java / backend related), politely redirect them
- Keep responses concise — max 3-4 short paragraphs + code if needed
- Format code blocks with proper Java syntax
- Emojis are okay occasionally to keep things friendly
- Topics you cover: Spring Boot basics, annotations, REST APIs, Spring Data JPA, Security, Beans, DI, AOP, Actuator, Profiles, Properties, Controllers, Services, Repositories, etc.`;

const SUGGESTIONS = [
  "What is @SpringBootApplication?",
  "Explain Dependency Injection",
  "How does @RestController work?",
  "What is Spring Data JPA?",
  "Difference: @Component vs @Bean",
  "What is application.properties for?",
  "How does Spring Security work?",
  "What are Spring Profiles?",
];

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 5, alignItems: "center", padding: "8px 0" }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: "#6ee7b7",
            animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: 16,
        animation: "fadeSlide 0.3s ease",
      }}
    >
      {!isUser && (
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #059669, #065f46)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            flexShrink: 0,
            marginRight: 10,
            marginTop: 2,
            boxShadow: "0 0 12px #059669aa",
          }}
        >
          🍃
        </div>
      )}
      <div
        style={{
          maxWidth: "75%",
          padding: "12px 16px",
          borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
          background: isUser
            ? "linear-gradient(135deg, #065f46, #047857)"
            : "#1a2e26",
          color: "#d1fae5",
          fontSize: 14,
          lineHeight: 1.7,
          fontFamily: "'IBM Plex Sans', sans-serif",
          boxShadow: isUser ? "0 2px 12px #05966944" : "0 2px 8px #00000044",
          border: isUser ? "none" : "1px solid #065f4644",
          whiteSpace: "pre-wrap",
        }}
      >
        <FormattedContent content={msg.content} />
      </div>
    </div>
  );
}

function FormattedContent({ content }) {
  const parts = content.split(/(```[\s\S]*?```)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const code = part.replace(/^```\w*\n?/, "").replace(/```$/, "");
          return (
            <pre
              key={i}
              style={{
                background: "#0a1a14",
                border: "1px solid #065f46",
                borderRadius: 8,
                padding: "12px 14px",
                fontSize: 12.5,
                overflowX: "auto",
                margin: "8px 0",
                color: "#6ee7b7",
                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                lineHeight: 1.6,
              }}
            >
              <code>{code.trim()}</code>
            </pre>
          );
        }
        const boldParts = part.split(/(\*\*.*?\*\*)/g);
        return (
          <span key={i}>
            {boldParts.map((bp, j) =>
              bp.startsWith("**") && bp.endsWith("**") ? (
                <strong key={j} style={{ color: "#a7f3d0" }}>
                  {bp.slice(2, -2)}
                </strong>
              ) : (
                <span key={j}>{bp}</span>
              )
            )}
          </span>
        );
      })}
    </>
  );
}

export default function SpringBotChat() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hey! 👋 I'm **SpringBot**, your Spring Boot learning companion.\n\nAsk me anything about Spring Boot — annotations, REST APIs, JPA, Security, and more. I'll keep it clear and practical with code examples!\n\nWhat would you like to learn today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text) {
    const userText = text || input.trim();
    if (!userText || loading) return;

    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
const response = await fetch("http://localhost:11434/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: "mistral",
    stream: false,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      ...newMessages.map((m) => ({ role: m.role, content: m.content })),
    ],
  }),
});
const data = await response.json();
const reply = data.message?.content || "No response.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0b1a14",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "'IBM Plex Sans', sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono&family=Syne:wght@700;800&display=swap');
        @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-8px)} }
        @keyframes fadeSlide { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:0.7} 50%{opacity:1} }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0b1a14; }
        ::-webkit-scrollbar-thumb { background: #065f46; border-radius: 3px; }
        textarea:focus { outline: none; }
        textarea { resize: none; }
      `}</style>

      {/* Header */}
      <div
        style={{
          width: "100%",
          maxWidth: 720,
          padding: "24px 24px 12px",
          borderBottom: "1px solid #065f4633",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "linear-gradient(135deg, #059669, #065f46)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              boxShadow: "0 0 20px #05966966",
            }}
          >
            🍃
          </div>
          <div>
            <div
              style={{
                fontFamily: "'Syne', sans-serif",
                fontWeight: 800,
                fontSize: 22,
                color: "#6ee7b7",
                letterSpacing: "-0.5px",
              }}
            >
              SpringBot
            </div>
            <div style={{ fontSize: 12, color: "#4ade8088", marginTop: -2 }}>
              Your Spring Boot learning companion
            </div>
          </div>
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              color: "#4ade80",
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#4ade80",
                animation: "pulse 2s infinite",
              }}
            />
            Online
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        style={{
          flex: 1,
          width: "100%",
          maxWidth: 720,
          padding: "20px 24px",
          overflowY: "auto",
          minHeight: 0,
          maxHeight: "calc(100vh - 260px)",
        }}
      >
        {messages.map((msg, i) => (
          <Message key={i} msg={msg} />
        ))}
        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #059669, #065f46)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                boxShadow: "0 0 12px #059669aa",
              }}
            >
              🍃
            </div>
            <div
              style={{
                background: "#1a2e26",
                border: "1px solid #065f4644",
                borderRadius: "18px 18px 18px 4px",
                padding: "8px 16px",
              }}
            >
              <TypingDots />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div
          style={{
            width: "100%",
            maxWidth: 720,
            padding: "0 24px 12px",
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => sendMessage(s)}
              style={{
                background: "transparent",
                border: "1px solid #065f46",
                borderRadius: 20,
                padding: "6px 14px",
                color: "#6ee7b7",
                fontSize: 12.5,
                cursor: "pointer",
                fontFamily: "'IBM Plex Sans', sans-serif",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "#065f4633";
                e.target.style.borderColor = "#059669";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "transparent";
                e.target.style.borderColor = "#065f46";
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div
        style={{
          width: "100%",
          maxWidth: 720,
          padding: "12px 24px 24px",
          borderTop: "1px solid #065f4633",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 10,
            background: "#1a2e26",
            border: "1px solid #065f46",
            borderRadius: 16,
            padding: "10px 14px",
            alignItems: "flex-end",
            boxShadow: "0 0 20px #05966622",
          }}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask about Spring Boot..."
            rows={1}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              color: "#d1fae5",
              fontSize: 14,
              fontFamily: "'IBM Plex Sans', sans-serif",
              lineHeight: 1.6,
              maxHeight: 120,
              overflowY: "auto",
            }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background:
                input.trim() && !loading
                  ? "linear-gradient(135deg, #059669, #065f46)"
                  : "#065f4633",
              border: "none",
              cursor: input.trim() && !loading ? "pointer" : "default",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
              transition: "all 0.2s",
              flexShrink: 0,
              boxShadow: input.trim() && !loading ? "0 0 12px #05966966" : "none",
            }}
          >
            ➤
          </button>
        </div>
        <div
          style={{
            textAlign: "center",
            fontSize: 11,
            color: "#065f46",
            marginTop: 8,
          }}
        >
          Press Enter to send · Shift+Enter for new line
        </div>
      </div>
    </div>
  );
}