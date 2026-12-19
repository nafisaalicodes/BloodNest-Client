"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Bot,
  Droplet,
  MessageCircleHeart,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  User,
  X,
} from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  source?: string;
}

const QUICK_TOPICS = [
  {
    label: "Eligibility",
    prompt: "Who is eligible to donate blood?",
  },
  {
    label: "Preparation",
    prompt: "How should I prepare before donating blood?",
  },
  {
    label: "Process",
    prompt: "What happens during the blood donation process?",
  },
  {
    label: "Aftercare",
    prompt: "What after-donation care should I follow?",
  },
  {
    label: "Compatibility",
    prompt: "Which blood groups are compatible with O- and AB+?",
  },
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content: `**Hello! I am BloodNest Care AI.**

Ask me anything about donor eligibility, pre-donation preparation, the donation process, aftercare, or blood group basics.

*Medical Disclaimer: I provide general educational information only. For personal medical advice, please consult a qualified healthcare professional.*`,
  source: "bloodnest-ai",
};

function renderFormattedLine(line: string, keyPrefix: string) {
  const tokens = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return (
        <strong key={`${keyPrefix}-${idx}`} className="font-semibold text-light-on-surface">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*")) {
      return (
        <em key={`${keyPrefix}-${idx}`} className="italic text-light-on-surface-variant">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <span key={`${keyPrefix}-${idx}`}>{token}</span>;
  });
}

function FormattedMessageContent({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-[13.5px] leading-[20px]">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={idx} className="h-1" />;
        }
        if (line.startsWith("• ") || line.startsWith("- ")) {
          const itemText = line.slice(2);
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span
                className="w-1.5 h-1.5 rounded-full bg-light-primary shrink-0 mt-2"
                aria-hidden="true"
              />
              <span>{renderFormattedLine(itemText, `b-${idx}`)}</span>
            </div>
          );
        }
        return <p key={idx}>{renderFormattedLine(line, `p-${idx}`)}</p>;
      })}
    </div>
  );
}

export default function BloodDonationChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const idCounterRef = useRef(0);

  const createMessageId = (prefix: string) => {
    idCounterRef.current += 1;
    return `${prefix}-${idCounterRef.current}`;
  };

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, isOpen]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: createMessageId("user"),
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setIsTyping(true);

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    try {
      const response = await fetch(`${apiUrl}/api/chatbot/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result?.success || !result?.reply) {
        throw new Error(
          result?.message || "Unable to fetch a response right now."
        );
      }

      const botMsg: ChatMessage = {
        id: createMessageId("bot"),
        role: "assistant",
        content: result.reply,
        source: result.source,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch {
      const fallbackMsg: ChatMessage = {
        id: createMessageId("err"),
        role: "assistant",
        content: `I couldn't reach the BloodNest AI server just now, so here is a quick reminder:

• **Eligibility:** Healthy adults aged 18–60, weighing >= 50 kg, with a 90-day gap between donations.
• **Preparation:** Stay hydrated and eat a balanced meal 2–3 hours beforehand.
• **Aftercare:** Rest 10–15 minutes, drink extra fluids, and avoid heavy lifting for 24 hours.

*Medical Disclaimer: Please consult a qualified healthcare professional for personal medical advice.*`,
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput("");
  };

  return (
    <div
  className="z-50"
  style={{
    position: "fixed",
    bottom: "20px",
    right: "20px",
    left: "auto",
    top: "auto",
    zIndex: 9999,
  }}
>
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open BloodNest AI Blood Donation Chatbot"
          className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-brand-red to-light-secondary text-light-on-primary px-4 sm:px-5 py-3.5 shadow-xl hover:shadow-2xl hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-[transform,box-shadow] duration-150 cursor-pointer"
        >
          <span className="relative inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-on-primary/20">
            <MessageCircleHeart className="w-4.5 h-4.5" aria-hidden="true" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-success border-2 border-brand-red" />
          </span>
          <div className="hidden sm:block text-left">
            <span className="block font-headline text-[13px] font-bold leading-tight">
              BloodNest AI
            </span>
            <span className="block font-body text-[11px] text-light-on-primary/85 leading-tight">
              Donation Q&amp;A
            </span>
          </div>
        </button>
      ) : (
        <section
  aria-label="BloodNest AI Blood Donation Chatbot"
  className="w-[min(380px,calc(100vw-2rem))] h-[500px] max-h-[75vh] rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-2xl flex flex-col overflow-hidden"
>
          {/* Header */}
          <header className="bg-gradient-to-r from-brand-red via-light-secondary to-[#8E1616] px-4 py-3.5 text-light-on-primary flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-light-on-primary/15 border border-light-on-primary/25 flex items-center justify-center shrink-0">
                <Droplet className="w-4.5 h-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="font-headline text-[15px] font-bold truncate">
                    BloodNest Care AI
                  </h2>
                  <Sparkles
                    className="w-3.5 h-3.5 text-warning-container shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <p className="font-body text-[11px] text-light-on-primary/85 truncate">
                  Eligibility • Prep • Process • Aftercare
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Reset conversation"
                aria-label="Reset conversation"
                className="p-2 rounded-full hover:bg-light-on-primary/15 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chatbot"
                aria-label="Close chatbot"
                className="p-2 rounded-full hover:bg-light-on-primary/15 transition-colors cursor-pointer"
              >
                <X className="w-4.5 h-4.5" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Persistent Medical Disclaimer */}
          <div className="bg-warning-container/70 border-b border-light-outline-variant px-4 py-2 flex items-start gap-2 shrink-0">
            <ShieldAlert
              className="w-4 h-4 text-warning shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="font-body text-[11.5px] leading-[16px] text-on-warning-container">
              Educational guidance only. Always consult a qualified healthcare
              professional for personal medical advice.
            </p>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-light-surface-container-low/60">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${
                    isUser ? "flex-row-reverse" : ""
                  }`}
                >
                  <span
                    className={`w-7.5 h-7.5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      isUser
                        ? "bg-ink-navy text-light-on-primary"
                        : "bg-light-primary-container text-light-primary border border-light-primary/20"
                    }`}
                    aria-hidden="true"
                  >
                    {isUser ? (
                      <User className="w-3.5 h-3.5" />
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                  </span>

                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 shadow-xs ${
                      isUser
                        ? "bg-light-primary text-light-on-primary rounded-tr-xs"
                        : "bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface rounded-tl-xs"
                    }`}
                  >
                    {isUser ? (
                      <p className="font-body text-[13.5px] leading-[20px]">
                        {msg.content}
                      </p>
                    ) : (
                      <FormattedMessageContent text={msg.content} />
                    )}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-start gap-2.5">
                <span className="w-7.5 h-7.5 rounded-full bg-light-primary-container text-light-primary border border-light-primary/20 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="rounded-2xl rounded-tl-xs border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 shadow-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-light-primary animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-light-primary/70 animate-bounce [animation-delay:120ms]" />
                    <span className="w-2 h-2 rounded-full bg-light-primary/40 animate-bounce [animation-delay:240ms]" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick-Topic Chips */}
          <div className="px-3.5 py-2 border-t border-light-outline-variant bg-light-surface flex items-center gap-1.5 overflow-x-auto shrink-0">
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic.label}
                type="button"
                disabled={isTyping}
                onClick={() => void sendQuestion(topic.prompt)}
                className="shrink-0 rounded-full border border-light-primary/25 bg-light-surface-container-low px-3 py-1 font-label text-[11.5px] font-semibold text-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors cursor-pointer disabled:opacity-50"
              >
                {topic.label}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-light-outline-variant bg-light-surface-container-lowest flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about eligibility, prep, aftercare..."
              disabled={isTyping}
              aria-label="Ask a blood donation question"
              className="flex-1 rounded-full border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-[13.5px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-secondary transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
