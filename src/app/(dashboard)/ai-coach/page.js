'use client';
import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useApp } from '@/lib/store';
import { motion } from 'framer-motion';
import { Send, Bot, User, Sparkles, Trash2, Loader2, WifiOff } from 'lucide-react';

// ── Lightweight Markdown Renderer ───────────────────────────────────
function MarkdownRenderer({ content }) {
  const rendered = useMemo(() => {
    if (!content) return [];
    return parseMarkdown(content);
  }, [content]);

  return <div className="md-content">{rendered}</div>;
}

function parseMarkdown(text) {
  const lines = text.split('\n');
  const elements = [];
  let i = 0;
  let listItems = [];
  let listType = null; // 'ul' or 'ol'
  let codeBlock = null;

  const flushList = () => {
    if (listItems.length > 0) {
      const Tag = listType === 'ol' ? 'ol' : 'ul';
      elements.push(
        <Tag key={`list-${elements.length}`} style={{ margin: '0.5rem 0', paddingLeft: '1.5rem' }}>
          {listItems.map((item, idx) => (
            <li key={idx} style={{ marginBottom: '0.25rem' }}>{inlineFormat(item)}</li>
          ))}
        </Tag>
      );
      listItems = [];
      listType = null;
    }
  };

  while (i < lines.length) {
    const line = lines[i];

    // Code blocks
    if (line.trim().startsWith('```')) {
      if (codeBlock === null) {
        flushList();
        codeBlock = { lang: line.trim().slice(3), lines: [] };
      } else {
        elements.push(
          <pre key={`code-${elements.length}`} style={{
            background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem',
            overflowX: 'auto', fontSize: '0.82rem', margin: '0.5rem 0',
            fontFamily: "'Fira Code', 'Cascadia Code', monospace",
          }}>
            <code>{codeBlock.lines.join('\n')}</code>
          </pre>
        );
        codeBlock = null;
      }
      i++;
      continue;
    }

    if (codeBlock !== null) {
      codeBlock.lines.push(line);
      i++;
      continue;
    }

    // Empty lines
    if (line.trim() === '') {
      flushList();
      i++;
      continue;
    }

    // Headers
    const headerMatch = line.match(/^(#{1,4})\s+(.+)/);
    if (headerMatch) {
      flushList();
      const level = headerMatch[1].length;
      const sizes = { 1: '1.2rem', 2: '1.05rem', 3: '0.95rem', 4: '0.88rem' };
      elements.push(
        <div key={`h-${elements.length}`} style={{
          fontSize: sizes[level], fontWeight: 700, marginTop: '0.75rem', marginBottom: '0.35rem',
          color: 'var(--text-primary)',
        }}>
          {inlineFormat(headerMatch[2])}
        </div>
      );
      i++;
      continue;
    }

    // Unordered list items (•, -, *)
    const ulMatch = line.match(/^[\s]*[•\-\*]\s+(.+)/);
    if (ulMatch) {
      if (listType === 'ol') flushList();
      listType = 'ul';
      listItems.push(ulMatch[1]);
      i++;
      continue;
    }

    // Ordered list items
    const olMatch = line.match(/^[\s]*(\d+)[.)]\s+(.+)/);
    if (olMatch) {
      if (listType === 'ul') flushList();
      listType = 'ol';
      listItems.push(olMatch[2]);
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      flushList();
      elements.push(
        <hr key={`hr-${elements.length}`} style={{
          border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.75rem 0',
        }} />
      );
      i++;
      continue;
    }

    // Regular paragraph
    flushList();
    elements.push(
      <p key={`p-${elements.length}`} style={{ margin: '0.35rem 0' }}>
        {inlineFormat(line)}
      </p>
    );
    i++;
  }

  flushList();
  // Flush unclosed code block
  if (codeBlock !== null) {
    elements.push(
      <pre key={`code-${elements.length}`} style={{
        background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem',
        overflowX: 'auto', fontSize: '0.82rem', margin: '0.5rem 0',
      }}>
        <code>{codeBlock.lines.join('\n')}</code>
      </pre>
    );
  }

  return elements;
}

function inlineFormat(text) {
  if (!text) return text;

  // Split by inline code first to avoid formatting inside code
  const codeParts = text.split(/(`[^`]+`)/g);
  return codeParts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} style={{
          background: 'rgba(99,102,241,0.15)', padding: '0.1rem 0.35rem',
          borderRadius: 4, fontSize: '0.84em', fontFamily: "'Fira Code', monospace",
          color: 'var(--accent-primary)',
        }}>
          {part.slice(1, -1)}
        </code>
      );
    }

    // Bold + italic
    let formatted = part;
    const segments = [];
    let lastIdx = 0;

    // Bold: **text** or __text__
    const boldRegex = /\*\*(.+?)\*\*|__(.+?)__/g;
    let m;
    while ((m = boldRegex.exec(formatted)) !== null) {
      if (m.index > lastIdx) {
        segments.push(applyItalic(formatted.slice(lastIdx, m.index), `pre-${i}-${lastIdx}`));
      }
      segments.push(
        <strong key={`b-${i}-${m.index}`}>{applyItalic(m[1] || m[2], `bi-${i}-${m.index}`)}</strong>
      );
      lastIdx = m.index + m[0].length;
    }

    if (segments.length > 0) {
      if (lastIdx < formatted.length) {
        segments.push(applyItalic(formatted.slice(lastIdx), `post-${i}-${lastIdx}`));
      }
      return <span key={i}>{segments}</span>;
    }

    return <span key={i}>{applyItalic(formatted, `plain-${i}`)}</span>;
  });
}

function applyItalic(text, keyPrefix) {
  if (typeof text !== 'string') return text;
  const parts = text.split(/\*(.+?)\*|_(.+?)_/g);
  if (parts.length === 1) return text;

  return parts.map((part, i) => {
    if (part === undefined) return null;
    if (i % 3 === 1 || i % 3 === 2) {
      return <em key={`${keyPrefix}-${i}`}>{part}</em>;
    }
    return part;
  }).filter(Boolean);
}

// ── Suggested Prompts ───────────────────────────────────────────────
const suggestedPrompts = [
  'How should I prepare for a behavioral interview?',
  'What are the best strategies for answering STAR questions?',
  'Help me improve my answer about leadership',
  'What questions should I ask the interviewer?',
  'How do I handle the "tell me about yourself" question?',
  'Tips for negotiating salary after getting an offer',
  'How do I deal with interview anxiety?',
  'Help me prepare for a technical interview',
];

// ── Main Component ──────────────────────────────────────────────────
export default function AiCoachPage() {
  const { state } = useApp();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [streamingIdx, setStreamingIdx] = useState(-1);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  const greeting = useMemo(() => {
    const name = state.user?.name?.split(' ')[0] || 'there';
    return `Hi ${name}! 👋 I'm your AI interview coach. I can help you with interview strategies, answer improvement, practice tips, and more. What would you like to work on today?`;
  }, [state.user?.name]);

  // Load chat history on mount
  useEffect(() => {
    async function loadHistory() {
      try {
        const res = await fetch('/api/ai/coach');
        if (res.ok) {
          const data = await res.json();
          if (data.messages && data.messages.length > 0) {
            setMessages(data.messages);
          } else {
            setMessages([{ role: 'assistant', content: greeting }]);
          }
        } else {
          setMessages([{ role: 'assistant', content: greeting }]);
        }
      } catch {
        setMessages([{ role: 'assistant', content: greeting }]);
      }
      setHistoryLoaded(true);
    }
    if (state.authenticated) {
      loadHistory();
    } else {
      setMessages([{ role: 'assistant', content: greeting }]);
      setHistoryLoaded(true);
    }
  }, [state.authenticated, greeting]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = useCallback(async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');

    const userMsg = { role: 'user', content: msg };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    // Create a placeholder for the streaming assistant message
    const assistantIdx = messages.length + 1; // index after adding user msg
    setMessages(prev => [...prev, { role: 'assistant', content: '' }]);
    setStreamingIdx(assistantIdx);

    try {
      const controller = new AbortController();
      abortRef.current = controller;

      const res = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history: messages.slice(-10) }),
        signal: controller.signal,
      });

      if (res.headers.get('Content-Type')?.includes('text/event-stream')) {
        // Streaming response
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            try {
              const payload = JSON.parse(line.slice(6));
              if (payload.done) break;
              if (payload.token) {
                setMessages(prev => {
                  const updated = [...prev];
                  const lastAssistant = updated[updated.length - 1];
                  if (lastAssistant?.role === 'assistant') {
                    updated[updated.length - 1] = {
                      ...lastAssistant,
                      content: lastAssistant.content + payload.token,
                    };
                  }
                  return updated;
                });
              }
              if (payload.error) {
                console.error('Stream error:', payload.error);
              }
            } catch {
              // ignore malformed JSON
            }
          }
        }
      } else {
        // Non-streaming fallback response
        const data = await res.json();
        const responseText = data.response || data.message || 'I apologize, I am having trouble responding right now. Please try again in a moment.';

        // Simulate typing for non-streamed responses
        const words = responseText.split(' ');
        let accumulated = '';
        for (let i = 0; i < words.length; i++) {
          accumulated += (i > 0 ? ' ' : '') + words[i];
          const snapshot = accumulated;
          setMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: 'assistant', content: snapshot };
            return updated;
          });
          if (i < words.length - 1 && i % 3 === 0) {
            await new Promise(r => setTimeout(r, 15));
          }
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      console.error('Coach fetch error:', err);
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: 'I apologize, I\'m having trouble connecting right now. Please check your internet connection and try again.',
        };
        return updated;
      });
    }

    setLoading(false);
    setStreamingIdx(-1);
    abortRef.current = null;
  }, [input, loading, messages]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = async () => {
    try {
      await fetch('/api/ai/coach', { method: 'DELETE' });
    } catch { /* ignore */ }
    setMessages([{ role: 'assistant', content: greeting }]);
  };

  const isShowingPrompts = historyLoaded && messages.length <= 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      {/* Header */}
      <div className="page-header" style={{ flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">AI Interview Coach</h1>
            <p className="page-subtitle">Get personalized advice powered by your practice data</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={clearChat} disabled={loading}>
            <Trash2 size={14} /> Clear Chat
          </button>
        </div>
      </div>

      {/* Chat Messages */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '1rem' }}>
        {!historyLoaded ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', opacity: 0.5 }}>
            <Loader2 size={24} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
            <span style={{ marginLeft: '0.5rem' }}>Loading conversation…</span>
          </div>
        ) : (
          messages.map((msg, i) => (
            <motion.div
              key={`${i}-${msg.content.length}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              style={{
                display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
                maxWidth: msg.role === 'user' ? '80%' : '90%',
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              {msg.role === 'assistant' && (
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: 'var(--gradient-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <Bot size={18} />
                </div>
              )}
              <div style={{
                padding: '1rem 1.25rem', borderRadius: 'var(--radius-lg)',
                background: msg.role === 'user' ? 'var(--gradient-primary)' : 'var(--bg-secondary)',
                border: msg.role === 'assistant' ? '1px solid var(--border-color)' : 'none',
                lineHeight: 1.7, fontSize: '0.9rem',
                minWidth: msg.role === 'assistant' && streamingIdx === i && !msg.content ? 60 : undefined,
              }}>
                {msg.role === 'assistant' ? (
                  msg.content ? (
                    <MarkdownRenderer content={msg.content} />
                  ) : (
                    <div style={{ display: 'flex', gap: 4, padding: '0.25rem 0' }}>
                      <span className="dot-pulse" style={dotStyle(0)} />
                      <span className="dot-pulse" style={dotStyle(1)} />
                      <span className="dot-pulse" style={dotStyle(2)} />
                    </div>
                  )
                ) : (
                  <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
                )}
              </div>
              {msg.role === 'user' && (
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: 'rgba(99,102,241,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  color: 'var(--accent-primary)',
                }}>
                  <User size={18} />
                </div>
              )}
            </motion.div>
          ))
        )}

        {/* Old loading dots fallback — only if loading and no streaming placeholder */}
        {loading && streamingIdx === -1 && (
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'var(--gradient-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Bot size={18} />
            </div>
            <div style={{
              padding: '1rem', background: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)',
            }}>
              <div className="loading-dots"><span /><span /><span /></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompts */}
      {isShowingPrompts && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: 'var(--space-md)', flexShrink: 0 }}>
          {suggestedPrompts.map((prompt, i) => (
            <button key={i} className="btn btn-ghost btn-sm" style={{ fontSize: '0.8rem' }} onClick={() => sendMessage(prompt)}>
              <Sparkles size={12} /> {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="chat-input-container" style={{ flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
          <textarea
            ref={inputRef}
            className="input textarea"
            style={{ minHeight: 44, maxHeight: 120, resize: 'none', flex: 1 }}
            placeholder="Ask your AI coach a question…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button
            className="btn btn-primary btn-icon"
            disabled={!input.trim() || loading}
            onClick={() => sendMessage()}
            style={{ flexShrink: 0, height: 44, width: 44 }}
          >
            <Send size={18} />
          </button>
        </div>
      </div>

      {/* Inline CSS for dot animation */}
      <style jsx global>{`
        @keyframes dotPulse {
          0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
          40% { opacity: 1; transform: scale(1); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .md-content > *:first-child { margin-top: 0; }
        .md-content > *:last-child { margin-bottom: 0; }
      `}</style>
    </div>
  );
}

function dotStyle(delay) {
  return {
    width: 8, height: 8, borderRadius: '50%',
    background: 'var(--text-secondary)',
    animation: `dotPulse 1.4s ease-in-out ${delay * 0.2}s infinite`,
    display: 'inline-block',
  };
}
