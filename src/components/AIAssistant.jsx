import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Sparkles,
  Bot,
  User,
  Trash2,
  KeyRound,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
} from 'lucide-react';

const QUICK_PROMPTS = [
  "I'm feeling overwhelmed with deadlines",
  'Break down my upcoming exam into steps',
  'Give me a 2-hour low-energy study plan',
  'Best revision technique for memorization',
];

function renderInlineMarkdown(text) {
  // Split inline code, bold, italic, and https URLs cleanly
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|https:\/\/[^\s)]+)/g);
  return tokens.map((token, idx) => {
    if (!token) return null;
    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded-md bg-slate-100 text-violet-700 font-mono text-[12px] border border-slate-200/70"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length >= 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    if (token.startsWith('https://')) {
      return (
        <a
          key={idx}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="text-violet-600 underline hover:text-violet-700 font-medium break-all"
        >
          {token}
        </a>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be blocked in insecure contexts
    }
  };

  return (
    <div className="my-2.5 rounded-xl overflow-hidden border border-slate-800 bg-slate-900 text-slate-100 shadow-sm">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-slate-800/90 border-b border-slate-700/80 text-[11px] text-slate-300">
        <span className="font-mono uppercase tracking-wider text-slate-400">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-xs font-mono leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function MarkdownMessage({ content }) {
  // Split fenced code blocks first
  const segments = String(content || '').split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {segments.map((segment, segIdx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3);
          const firstNewline = inner.indexOf('\n');
          const language = firstNewline >= 0 ? inner.slice(0, firstNewline).trim() : '';
          const code = (firstNewline >= 0 ? inner.slice(firstNewline + 1) : inner).replace(/\n$/, '');
          return <CodeBlock key={segIdx} language={language} code={code} />;
        }

        const lines = segment.split('\n');
        return (
          <div key={segIdx} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lineIdx} className="h-1" />;

              // Headings
              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={lineIdx} className="font-display text-sm font-bold text-slate-900 pt-1">
                    {renderInlineMarkdown(trimmed.slice(4))}
                  </h4>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h3 key={lineIdx} className="font-display text-base font-bold text-slate-900 pt-1">
                    {renderInlineMarkdown(trimmed.slice(3))}
                  </h3>
                );
              }
              if (trimmed.startsWith('# ')) {
                return (
                  <h3 key={lineIdx} className="font-display text-base font-bold text-slate-900 pt-1">
                    {renderInlineMarkdown(trimmed.slice(2))}
                  </h3>
                );
              }

              // Bullet list
              if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-500 mt-2 shrink-0" />
                    <span className="flex-1">{renderInlineMarkdown(trimmed.slice(2))}</span>
                  </div>
                );
              }

              // Numbered list
              const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
              if (numMatch) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-xs font-bold text-violet-600 mt-0.5 shrink-0 min-w-[16px]">
                      {numMatch[1]}.
                    </span>
                    <span className="flex-1">{renderInlineMarkdown(numMatch[2])}</span>
                  </div>
                );
              }

              return <p key={lineIdx}>{renderInlineMarkdown(trimmed)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

export default function AIAssistant({
  chatHistory,
  onSendMessage,
  onClearChat,
  isTyping,
  hasApiKey,
  onOpenSettings,
  energyLevel,
  pendingCount,
}) {
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isTyping]);

  const handleSend = (text) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed || isTyping) return;
    if (text === undefined) setInput('');
    onSendMessage(trimmed);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft flex flex-col h-[calc(100vh-10.5rem)] lg:h-[calc(100vh-5rem)] min-h-[480px] animate-fade-in overflow-hidden">
      {/* Header + API Status Bar */}
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/50 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-500 text-white flex items-center justify-center shadow-sm shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-bold text-slate-900 truncate">
                Cognify AI Study Mentor
              </h1>
              <p className="text-xs text-slate-500 truncate">
                College tutor &amp; study coach • {pendingCount} pending tasks • {energyLevel} energy
              </p>
            </div>
          </div>

          <button
            onClick={onClearChat}
            title="Reset conversation"
            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors shrink-0"
            aria-label="Clear chat history"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Clear API Status Badge */}
        {hasApiKey ? (
          <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-emerald-50/90 border border-emerald-200 text-emerald-800 text-xs">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Live Gemini AI Active</span>
              <span className="hidden sm:inline font-normal text-emerald-700">
                — Ask any subject question (DSA, DBMS, Python, OS, CN, Maths)
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 underline shrink-0"
            >
              Manage Key
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-900 text-xs">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Offline Mode</strong> — Add Gemini API Key in Settings for full subject
                answers
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold shadow-sm transition-colors shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5" />
              Connect API Key
            </button>
          </div>
        )}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-[#F8FAFC]/60">
        {chatHistory.map((msg) => {
          const isUser = msg.role === 'user';
          const isError = Boolean(msg.isError);
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isUser
                    ? 'bg-indigo-600 text-white'
                    : isError
                    ? 'bg-rose-100 text-rose-600 border border-rose-200'
                    : 'bg-violet-100 text-violet-700 border border-violet-200'
                }`}
              >
                {isUser ? (
                  <User className="w-4 h-4" />
                ) : isError ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
              </div>

              <div
                className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3 shadow-sm ${
                  isUser
                    ? 'bg-indigo-600 text-white rounded-tr-sm'
                    : isError
                    ? 'bg-rose-50/90 border border-rose-200 text-rose-900 rounded-tl-sm'
                    : 'bg-white border border-slate-200/80 text-slate-700 rounded-tl-sm'
                }`}
              >
                {isUser ? (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                ) : (
                  <>
                    <MarkdownMessage content={msg.content} />
                    {(msg.needsApiKey || isError) && (
                      <div className="mt-3 pt-2.5 border-t border-black/10 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={onOpenSettings}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition-colors"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          {isError ? 'Check API Key in Settings' : 'Connect API Key'}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-violet-100 text-violet-700 border border-violet-200 flex items-center justify-center">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl rounded-tl-sm px-4 py-3 text-xs text-slate-500 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" />
              <span
                className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce"
                style={{ animationDelay: '0.15s' }}
              />
              <span
                className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce"
                style={{ animationDelay: '0.3s' }}
              />
              <span className="ml-1">
                {hasApiKey ? 'Asking Gemini tutor...' : 'Checking your workspace...'}
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick Prompt Chips + Input */}
      <div className="p-4 sm:p-5 border-t border-slate-100 bg-white space-y-3">
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handleSend(prompt)}
              disabled={isTyping}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-violet-50 text-violet-700 border border-violet-200/70 hover:bg-violet-100 transition-colors disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              hasApiKey
                ? 'Ask any subject question (e.g., Explain B+ Trees, QuickSort in Python, Deadlocks)...'
                : 'Type any question or connect a Gemini API key above for full subject tutoring...'
            }
            className="flex-1 px-4 py-3 text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
