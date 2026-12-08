'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bot, RotateCcw, Send, Sparkles, Terminal, User } from 'lucide-react';
import { AI_EXAMPLE_QUESTIONS } from '../data/portfolioData';
import { buildDemoAnswer, lexicalRetrieveChunks } from '../lib/knowledgeBase';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
}

function renderInlineFormatting(text: string) {
  // Split on [label](url), **bold**, *italic*, `code`, or https:// URLs safely without innerHTML
  const parts = text.split(
    /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|https?:\/\/[^\s)]+)/g
  );
  return parts.map((part, idx) => {
    const mdLinkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (mdLinkMatch) {
      return (
        <a
          key={idx}
          href={mdLinkMatch[2]}
          target="_blank"
          rel="noreferrer"
          className="text-[#C8FF00] underline underline-offset-2 hover:text-[#d8ff4d] break-all"
        >
          {mdLinkMatch[1]}
        </a>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#F5F5F5]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-[#AAAAAA]">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded border border-[#282828] bg-[#0B0B0B] px-1.5 py-0.5 font-mono text-[11px] text-[#C8FF00]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (/^https?:\/\//.test(part)) {
      const cleanUrl = part.replace(/[.,;]+$/, '');
      const trailing = part.slice(cleanUrl.length);
      return (
        <span key={idx}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noreferrer"
            className="text-[#C8FF00] underline underline-offset-2 hover:text-[#d8ff4d] break-all"
          >
            {cleanUrl}
          </a>
          {trailing}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedMessage({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);

  return (
    <div className="space-y-2 text-sm leading-relaxed text-[#D8D8D8]">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (/^#{1,4}\s+/.test(line)) {
          const headingText = line.replace(/^#{1,4}\s+/, '');
          return (
            <p key={idx} className="font-semibold text-[#F5F5F5]">
              {renderInlineFormatting(headingText)}
            </p>
          );
        }

        if (/^[-*•]\s+/.test(line)) {
          const itemText = line.replace(/^[-*•]\s+/, '');
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C8FF00]" />
              <div className="min-w-0">{renderInlineFormatting(itemText)}</div>
            </div>
          );
        }

        return <p key={idx}>{renderInlineFormatting(line)}</p>;
      })}
    </div>
  );
}

const INITIAL_MESSAGE: ChatMessage = {
  role: 'assistant',
  content:
    'Hello — I am ASK HARSHAL AI. Ask me about Harshal Mahajan’s Generative AI projects, MLPilot, Power BI MCP AI Analyst, Basket Lane, RAG architecture, or internship experience.',
  sources: ['Portfolio Knowledge Base'],
};

export function AIAssistantSection() {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'checking' | 'live' | 'demo'>('checking');
  const [retrievalMode, setRetrievalMode] = useState<'checking' | 'semantic' | 'lexical_fallback'>(
    'checking'
  );
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.gemini_configured) {
          setMode('live');
        } else {
          setMode('demo');
        }
        setRetrievalMode(data?.rag_ready ? 'semantic' : 'lexical_fallback');
      })
      .catch(() => {
        setMode('demo');
        setRetrievalMode('lexical_fallback');
      });
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const priorHistory = messages
      .slice(1)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    const userMsg: ChatMessage = { role: 'user', content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: priorHistory,
        }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => null)) as { error?: string } | null;
        if (res.status === 400 || res.status === 429) {
          setMessages((prev) => [
            ...prev,
            {
              role: 'assistant',
              content: errData?.error || 'Unable to process this request right now.',
            },
          ]);
          return;
        }
        throw new Error(errData?.error || 'Chat API error');
      }

      const data = (await res.json()) as {
        reply: string;
        mode?: string;
        retrieval_mode?: string;
        sources?: string[];
      };

      setMode(data.mode === 'live' ? 'live' : 'demo');
      setRetrievalMode(data.retrieval_mode === 'semantic' ? 'semantic' : 'lexical_fallback');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          sources: Array.isArray(data.sources) ? data.sources : [],
        },
      ]);
    } catch {
      setMode('demo');
      setRetrievalMode('lexical_fallback');
      const fallbackChunks = lexicalRetrieveChunks(trimmed, priorHistory, 4);
      const fallbackReply = buildDemoAnswer(trimmed, fallbackChunks, priorHistory);
      const fallbackSources = Array.from(new Set(fallbackChunks.map((c) => c.title)));
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: fallbackReply,
          sources: fallbackSources,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="assistant"
      className="relative border-t border-[#1A1A1A] bg-[#090909] py-16 md:py-24 px-5 md:px-10 lg:pr-52"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-12"
        >
          <div>
            <p className="font-mono text-xs tracking-[0.28em] text-[#C8FF00] mb-4">
              06 // AI PORTFOLIO ASSISTANT
            </p>
            <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#F5F5F5]">
              ASK <span className="text-[#C8FF00]">HARSHAL AI.</span>
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#111111] px-4 py-2 font-mono text-[11px]">
            <span
              className={`h-2 w-2 rounded-full ${
                mode === 'live' && retrievalMode === 'semantic'
                  ? 'bg-[#C8FF00] animate-pulse'
                  : 'bg-amber-400'
              }`}
            />
            <span className="text-[#CCCCCC]">
              {mode === 'live'
                ? retrievalMode === 'semantic'
                  ? 'LIVE GEMINI + VECTOR RAG'
                  : 'LIVE GEMINI (LEXICAL FALLBACK)'
                : mode === 'demo'
                  ? 'DEMO MODE (VERIFIED PORTFOLIO RESPONSES)'
                  : 'CONNECTING...'}
            </span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Suggested Prompts */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-[#1E1E1E] bg-[#111111] p-6">
              <p className="font-mono text-xs tracking-widest text-[#C8FF00] mb-4 flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5" />
                SUGGESTED QUESTIONS
              </p>
              <div className="space-y-2.5">
                {AI_EXAMPLE_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="w-full rounded-xl border border-[#242424] bg-[#0B0B0B] px-3.5 py-2.5 text-left font-mono text-xs text-[#CCCCCC] transition hover:border-[#C8FF00] hover:text-[#C8FF00]"
                  >
                    → {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#1E1E1E] bg-[#111111] p-5 font-mono text-[11px] text-[#888888] leading-relaxed">
              <p className="text-[#F5F5F5] mb-1">GROUNDING POLICY</p>
              Answers are strictly grounded in Harshal Mahajan&apos;s verified resume, projects,
              and internship records. No fabricated metrics or unverified claims.
            </div>
          </div>

          {/* Right: Chat Terminal */}
          <div className="lg:col-span-8 flex flex-col rounded-2xl border border-[#222222] bg-[#0D0D0D] overflow-hidden h-[460px] sm:h-[520px] lg:h-[540px]">
            <div className="flex items-center justify-between border-b border-[#1E1E1E] bg-[#121212] px-5 py-3">
              <div className="flex items-center gap-2 font-mono text-xs text-[#F5F5F5]">
                <Terminal className="h-4 w-4 text-[#C8FF00]" />
                <span>ask-harshal-ai // rag-session</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-[#777777]">Next.js + Gemini</span>
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([INITIAL_MESSAGE]);
                      setInput('');
                    }}
                    disabled={loading}
                    title="Clear conversation"
                    className="inline-flex items-center gap-1 rounded-md border border-[#262626] bg-[#0B0B0B] px-2.5 py-1 font-mono text-[10px] text-[#999999] transition hover:border-[#C8FF00] hover:text-[#C8FF00] disabled:opacity-40"
                  >
                    <RotateCcw className="h-3 w-3" />
                    CLEAR
                  </button>
                )}
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#282828] bg-[#151515] text-[#C8FF00]">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[88%] sm:max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#C8FF00] text-[#090909] font-medium'
                        : 'border border-[#202020] bg-[#131313] text-[#E5E5E5]'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <FormattedMessage content={msg.content} />
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}
                    {msg.sources && msg.sources.length > 0 && msg.role === 'assistant' && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#222222] pt-2">
                        {msg.sources.map((src) => (
                          <span
                            key={src}
                            className="rounded bg-[#0B0B0B] px-2 py-0.5 font-mono text-[10px] text-[#999999]"
                          >
                            {src}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {msg.role === 'user' && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#282828] bg-[#151515] text-[#F5F5F5]">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-3 font-mono text-xs text-[#C8FF00]">
                  <Bot className="h-4 w-4 animate-pulse" />
                  <span>RETRIEVING CONTEXT &amp; GENERATING RESPONSE...</span>
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-3 border-t border-[#1E1E1E] bg-[#111111] p-4"
            >
              <input
                type="text"
                maxLength={1200}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about Harshal's RAG pipeline, MLPilot, Power BI MCP, or internships..."
                className="flex-1 min-w-0 rounded-xl border border-[#262626] bg-[#090909] px-3.5 sm:px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#666666] focus:border-[#C8FF00] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="inline-flex items-center gap-2 rounded-xl bg-[#C8FF00] px-4 py-2.5 font-mono text-xs font-semibold text-[#090909] transition hover:bg-[#d8ff4d] disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
                ASK
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
