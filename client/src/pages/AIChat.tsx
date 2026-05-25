import { useState, useRef, useEffect } from 'react';
import { Send, User, Lightbulb, Code2, Swords, MessageSquare, Sparkles, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';


interface Message {
  role: 'user' | 'model';
  parts: [{ text: string }];
}

type Mode = 'recommend' | 'review' | 'debrief' | 'general';

const modes: { key: Mode; label: string; icon: any; color: string; bg: string; description: string; placeholder: string; quickPrompts: string[] }[] = [
  {
    key: 'recommend',
    label: 'Problem Recommender',
    icon: Lightbulb,
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10 border-yellow-500/30',
    description: 'AI analyzes your weak tags and suggests problems to solve',
    placeholder: 'e.g. "Suggest DP problems for my level" or "What should I practice next?"',
    quickPrompts: [
      'Analyze my weak areas and suggest 5 problems',
      'What topics should I focus on to reach 1600 CF?',
      'Give me a 1-week practice plan for my level',
      'Suggest hard problems in my weakest topic',
    ],
  },
  {
    key: 'review',
    label: 'Code Review',
    icon: Code2,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/30',
    description: 'Paste a solution, get complexity analysis + improvement feedback',
    placeholder: 'Paste your code here for review...',
    quickPrompts: [
      'Review this Two Sum solution',
      'Optimize my BFS implementation',
      'Is my DP approach correct?',
      'Find bugs in this code',
    ],
  },
  {
    key: 'debrief',
    label: 'Contest Debrief',
    icon: Swords,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/30',
    description: 'AI analyzes your latest CF contest — where you lost time & how to improve',
    placeholder: 'e.g. "Debrief my latest contest" or "Analyze CF Round 920"',
    quickPrompts: [
      'Debrief my latest Codeforces contest',
      'Where did I lose the most time?',
      'What concepts should I study based on my contest?',
      'How can I solve problems faster?',
    ],
  },
  {
    key: 'general',
    label: 'General Chat',
    icon: MessageSquare,
    color: 'text-purple-400',
    bg: 'bg-purple-500/10 border-purple-500/30',
    description: 'Ask anything about coding, algorithms, or career advice',
    placeholder: 'Ask anything...',
    quickPrompts: [
      'Explain segment trees simply',
      'Difference between Dijkstra and Bellman-Ford',
      'How to prepare for FAANG interviews?',
      'Explain time complexity of merge sort',
    ],
  },
];

// Simple markdown-ish renderer
const renderMessage = (text: string) => {
  // Convert **bold** to <strong>
  let html = text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code class="bg-slate-700 px-1.5 py-0.5 rounded text-sm text-emerald-300">$1</code>')
    .replace(/\n/g, '<br/>');

  // Handle code blocks
  html = html.replace(/```(\w+)?<br\/>([\s\S]*?)```/g, (_, _lang, code) => {
    return `<pre class="bg-slate-950 border border-slate-700 rounded-lg p-3 my-2 overflow-x-auto text-sm"><code>${code.replace(/<br\/>/g, '\n')}</code></pre>`;
  });

  return html;
};

export default function AIChat() {
  const [activeMode, setActiveMode] = useState<Mode>('recommend');
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem(`chat_history_${activeMode || 'recommend'}`);
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [userScrolledUp, setUserScrolledUp] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);


  const currentMode = modes.find((m) => m.key === activeMode)!;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!userScrolledUp) {
      scrollToBottom();
    }
  }, [messages, isTyping]);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(`chat_history_${activeMode}`, JSON.stringify(messages));
    } else {
      localStorage.removeItem(`chat_history_${activeMode}`);
    }
  }, [messages, activeMode]);

  const handleChatScroll = () => {
    const el = chatContainerRef.current;
    if (!el) return;
    const isNearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 80;
    setUserScrolledUp(!isNearBottom);
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [input]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    setInput('');

    const userMessage = text.trim();
    const newMessages: Message[] = [
      ...messages,
      { role: 'user', parts: [{ text: userMessage }] },
    ];
    setMessages(newMessages);
    setIsTyping(true);

    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    try {
      const response = await fetch(`${API_BASE}/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          message: userMessage,
          history: messages,
          mode: activeMode,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error('Chat API error:', response.status, errText);
        throw new Error(`Server returned ${response.status}`);
      }

      if (!response.body) throw new Error('No readable stream');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiResponseText = '';

      setMessages((prev) => [...prev, { role: 'model', parts: [{ text: '' }] }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            if (dataStr === '[DONE]') break;

            try {
              const data = JSON.parse(dataStr);
              if (data.text) {
                aiResponseText += data.text;
                setMessages((prev) => {
                  const updated = [...prev];
                  updated[updated.length - 1].parts[0].text = aiResponseText;
                  return updated;
                });
              } else if (data.error) {
                throw new Error(data.error);
              }
            } catch {}
          }
        }
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        { role: 'model', parts: [{ text: `⚠️ Error: ${error.message || 'Something went wrong'}. Please check that your server is running and try again.` }] },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const switchMode = (mode: Mode) => {
    setActiveMode(mode);
    const saved = localStorage.getItem(`chat_history_${mode}`);
    setMessages(saved ? JSON.parse(saved) : []);
    setInput('');
  };

  const handleReset = () => {
    setMessages([]);
    localStorage.removeItem(`chat_history_${activeMode}`);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950">

      {/* Mode Tabs */}
      <div className="border-b border-slate-800 bg-slate-900/50 px-4 pt-3">
        <div className="flex gap-1 overflow-x-auto">
          {modes.map((mode) => (
            <button
              key={mode.key}
              onClick={() => switchMode(mode.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeMode === mode.key
                  ? `bg-slate-950 ${mode.color} border-t-2 ${mode.bg.split(' ')[1] || 'border-blue-400'}`
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              <mode.icon className="w-4 h-4" />
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-h-0">
        <div ref={chatContainerRef} onScroll={handleChatScroll} className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Empty State */}
          <AnimatePresence mode="wait">
            {messages.length === 0 && (
              <motion.div
                key={activeMode}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="h-full flex flex-col items-center justify-center"
              >
                <div className={`w-16 h-16 rounded-2xl ${currentMode.bg} flex items-center justify-center mb-4 border`}>
                  <currentMode.icon className={`w-8 h-8 ${currentMode.color}`} />
                </div>
                <h3 className="text-xl font-bold text-white mb-1">{currentMode.label}</h3>
                <p className="text-slate-400 text-sm mb-6 text-center max-w-md">{currentMode.description}</p>

                {/* Quick Prompts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
                  {currentMode.quickPrompts.map((prompt, i) => (
                    <motion.button
                      key={prompt}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.05 }}
                      onClick={() => sendMessage(prompt)}
                      disabled={isTyping}
                      className={`text-left px-4 py-3 rounded-xl border ${currentMode.bg} hover:bg-opacity-20 transition-all text-sm ${currentMode.color} disabled:opacity-50`}
                    >
                      <Sparkles className="w-3.5 h-3.5 inline mr-2 opacity-60" />
                      {prompt}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Messages */}
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'model' && (
                <div className={`w-8 h-8 rounded-lg ${currentMode.bg} flex items-center justify-center flex-shrink-0 border`}>
                  <currentMode.icon className={`w-4 h-4 ${currentMode.color}`} />
                </div>
              )}

              <div
                className={`px-4 py-3 rounded-2xl max-w-[85%] ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-sm'
                    : 'bg-slate-800/80 text-slate-200 rounded-bl-sm border border-slate-700/50'
                }`}
              >
                {msg.role === 'model' ? (
                  <div
                    className="prose prose-invert prose-sm max-w-none [&>p]:mb-2 [&>ul]:mb-2 [&>ol]:mb-2 [&>pre]:my-3"
                    dangerouslySetInnerHTML={{ __html: renderMessage(msg.parts[0].text) }}
                  />
                ) : (
                  <div className="whitespace-pre-wrap">{msg.parts[0].text}</div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-slate-300" />
                </div>
              )}
            </motion.div>
          ))}

          {/* Typing Indicator */}
          {isTyping && messages.length > 0 && messages[messages.length - 1].parts[0].text === '' && (
            <div className="flex gap-3 items-start">
              <div className={`w-8 h-8 rounded-lg ${currentMode.bg} flex items-center justify-center border`}>
                <currentMode.icon className={`w-4 h-4 ${currentMode.color}`} />
              </div>
              <div className="bg-slate-800/80 rounded-2xl rounded-bl-sm border border-slate-700/50 px-4 py-3 space-y-2 min-w-[200px]">
                <div className="h-3 bg-slate-700 rounded-full w-3/4 animate-pulse" />
                <div className="h-3 bg-slate-700 rounded-full w-1/2 animate-pulse" style={{ animationDelay: '150ms' }} />
                <div className="h-3 bg-slate-700 rounded-full w-2/3 animate-pulse" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}

          {/* Scroll to bottom pill */}
          <AnimatePresence>
            {userScrolledUp && messages.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                style={{ position: 'sticky', bottom: 16, zIndex: 10 }}
                className="flex justify-center"
              >
                <button
                  onClick={() => { scrollToBottom(); setUserScrolledUp(false); }}
                  className="bg-slate-800 border border-slate-700 rounded-full px-4 py-2 text-xs text-slate-300 hover:bg-slate-700 shadow-lg transition-all"
                >
                  ↓ Scroll to bottom
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-900/50 border-t border-slate-800">
          {/* Reset button */}
          {messages.length > 0 && (
            <div className="flex justify-end mb-2">
              <button
                onClick={handleReset}
                className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                New conversation
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="relative flex items-end gap-2">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={currentMode.placeholder}
              disabled={isTyping}
              rows={1}
              className="flex-1 bg-slate-950 border border-slate-800 text-white rounded-xl py-3 px-4 focus:outline-none focus:border-blue-500 transition-colors disabled:opacity-50 resize-none text-sm leading-relaxed"
            />
            <button
              type="submit"
              disabled={isTyping || !input.trim()}
              className={`p-3 rounded-xl text-white transition-all disabled:opacity-30 disabled:bg-slate-800 ${
                activeMode === 'recommend' ? 'bg-yellow-600 hover:bg-yellow-500'
                : activeMode === 'review' ? 'bg-emerald-600 hover:bg-emerald-500'
                : activeMode === 'debrief' ? 'bg-blue-600 hover:bg-blue-500'
                : 'bg-purple-600 hover:bg-purple-500'
              }`}
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
