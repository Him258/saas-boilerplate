import { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Loader2,
  Sparkles,
  ChevronDown,
  Zap,
  Copy,
  CheckCheck,
  RotateCcw,
  Brain,
  Cpu,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../contexts/ThemeContext';
import AppLayout from '../components/AppLayout';

type Provider = 'gemini' | 'openai' | 'claude';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  provider?: Provider;
  tokens?: number;
  timestamp: Date;
}

const PROVIDER_CONFIG: Record<Provider, { name: string; shortName: string; color: string; bg: string; border: string; icon: React.ReactNode; description: string }> = {
  gemini: {
    name: 'Google Gemini',
    shortName: 'Gemini',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    icon: <Brain className="w-4 h-4" />,
    description: 'Fast multimodal reasoning',
  },
  openai: {
    name: 'OpenAI GPT-4',
    shortName: 'GPT-4',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    icon: <Sparkles className="w-4 h-4" />,
    description: 'Industry-leading language model',
  },
  claude: {
    name: 'Anthropic Claude',
    shortName: 'Claude',
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/30',
    icon: <Cpu className="w-4 h-4" />,
    description: 'Constitutional AI & reasoning',
  },
};

const PROMPT_EXAMPLES = [
  'Summarize our Q3 sales pipeline',
  'Draft a follow-up email for a CRM deal',
  'Generate a weekly activity report',
  'Write an onboarding message for new tenants',
];

export default function AIModules() {
  const { user } = useAuthStore();
  const { theme } = useTheme();

  const [provider, setProvider] = useState<Provider>('gemini');
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showProviderMenu, setShowProviderMenu] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(1000);

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isDark = theme === 'dark';
  const cls = {
    subtext: isDark ? 'text-zinc-400' : 'text-zinc-500',
    divider: isDark ? 'border-[#18181b]' : 'border-[#e4e4e7]',
    input: isDark ? 'bg-[#18181b] border-[#27272a] text-white placeholder-zinc-600' : 'bg-zinc-50 border-[#d4d4d8] text-[#09090b] placeholder-zinc-400',
    controlsBar: isDark ? 'bg-[#09090b]/80 border-[#18181b]' : 'bg-white/80 border-[#e4e4e7]',
    userMsg: 'bg-violet-600 text-white',
    aiMsg: isDark ? 'bg-[#18181b] border border-[#27272a] text-zinc-200' : 'bg-zinc-100 border border-zinc-200 text-zinc-700',
    exampleBtn: isDark ? 'bg-[#0c0c0e] border-[#18181b] text-zinc-400 hover:text-white hover:border-violet-500/40' : 'bg-white border-zinc-200 text-zinc-500 hover:text-[#09090b] hover:border-violet-400/40',
    clearBtn: isDark ? 'bg-[#18181b] text-zinc-400 hover:text-white border-[#27272a]' : 'bg-zinc-100 text-zinc-500 hover:text-zinc-700 border-zinc-200',
    providerMenu: isDark ? 'bg-[#18181b] border-[#27272a]' : 'bg-white border-zinc-200',
    controlsPanel: isDark ? 'bg-[#0c0c0e] border-[#18181b]' : 'bg-zinc-50 border-[#e4e4e7]',
    heading: isDark ? 'text-white' : 'text-[#09090b]',
  };

  const roleNames = user?.roles.map((r: any) => r.name).join(', ') || 'No Role';
  const currentProvider = PROVIDER_CONFIG[provider];

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!prompt.trim() || isLoading) return;
    const userMessage: Message = { role: 'user', content: prompt.trim(), timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setPrompt('');
    setIsLoading(true);

    try {
      const token = localStorage.getItem('token') || document.cookie.match(/token=([^;]+)/)?.[1];
      const res = await fetch('http://localhost:5000/api/ai/generate', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ prompt: userMessage.content, provider, temperature, maxTokens }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Error ${res.status}`);
      }

      const data = await res.json();
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: data.data?.text || 'No response text received.',
          provider,
          tokens: data.data?.tokensUsed,
          timestamp: new Date(),
        },
      ]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `⚠️ ${err.message || 'Failed to get response. Check API key configuration.'}`,
          provider,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (content: string, idx: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <AppLayout
      title="AI Modules"
      headerIcon={<Bot className="w-5 h-5 text-violet-400" />}
      headerRight={
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              onClick={() => setMessages([])}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium ${cls.clearBtn} border transition`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
          {/* Provider badge */}
          <div className="relative">
            <button
              onClick={() => setShowProviderMenu(p => !p)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer ${currentProvider.border} ${currentProvider.bg} ${currentProvider.color}`}
            >
              {currentProvider.icon}
              <span className="hidden sm:inline">{currentProvider.name}</span>
              <span className="sm:hidden">{currentProvider.shortName}</span>
              <ChevronDown className="w-3 h-3" />
            </button>
            {showProviderMenu && (
              <div className={`absolute top-full mt-2 right-0 ${cls.providerMenu} border rounded-2xl shadow-2xl p-2 space-y-1 min-w-48 z-50`}>
                {(Object.entries(PROVIDER_CONFIG) as [Provider, typeof PROVIDER_CONFIG[Provider]][]).map(([key, val]) => (
                  <button
                    key={key}
                    onClick={() => { setProvider(key); setShowProviderMenu(false); }}
                    className={`w-full flex items-start gap-3 p-3 rounded-xl transition text-left cursor-pointer ${provider === key ? `${val.bg} ${val.border} border` : isDark ? 'hover:bg-[#27272a]' : 'hover:bg-zinc-50'}`}
                  >
                    <span className={`${val.color} mt-0.5`}>{val.icon}</span>
                    <div>
                      <p className={`text-xs font-semibold ${provider === key ? val.color : cls.heading}`}>{val.name}</p>
                      <p className={`text-[10px] ${cls.subtext}`}>{val.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="text-right hidden md:block">
            <span className={`text-xs block ${cls.subtext}`}>Role</span>
            <span className="text-xs font-bold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">{roleNames}</span>
          </div>
        </div>
      }
    >
      {/* Full-height chat layout */}
      <div className="flex flex-col h-[calc(100vh-56px)] md:h-[calc(100vh-64px)]">
        {/* Chat messages area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          {/* Empty state */}
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full min-h-[50vh] text-center gap-6 px-4">
              <div className="p-5 rounded-3xl bg-violet-600/15 border border-violet-500/20">
                <Bot className="w-10 h-10 md:w-12 md:h-12 text-violet-400" />
              </div>
              <div className="space-y-1">
                <h2 className={`text-xl md:text-2xl font-bold ${cls.heading}`}>AI Assistant</h2>
                <p className={`text-sm ${cls.subtext} max-w-xs md:max-w-sm`}>
                  Ask anything about your workspace — reports, emails, data summaries and more.
                </p>
              </div>
              {/* Prompt examples — 1 col on mobile, 2 on sm+ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl w-full">
                {PROMPT_EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    onClick={() => setPrompt(ex)}
                    className={`text-left p-3.5 rounded-2xl border text-xs font-medium transition cursor-pointer ${cls.exampleBtn}`}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-xl bg-violet-600/20 border border-violet-500/20 flex items-center justify-center mr-2 mt-1 flex-shrink-0">
                  <Bot className="w-3.5 h-3.5 md:w-4 md:h-4 text-violet-400" />
                </div>
              )}
              <div className="max-w-[85%] md:max-w-[70%] space-y-1">
                <div className={`px-3.5 md:px-4 py-2.5 md:py-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? cls.userMsg : cls.aiMsg}`}>
                  {msg.content}
                </div>
                <div className={`flex items-center gap-2 px-1 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <span className={`text-[10px] ${cls.subtext}`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {msg.tokens && (
                    <span className={`text-[10px] ${cls.subtext} flex items-center gap-1`}>
                      <Zap className="w-2.5 h-2.5" /> {msg.tokens} tokens
                    </span>
                  )}
                  {msg.role === 'assistant' && (
                    <button onClick={() => handleCopy(msg.content, idx)} className={`text-[10px] flex items-center gap-1 ${cls.subtext} hover:text-violet-400 transition`}>
                      {copiedIdx === idx ? <CheckCheck className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
                      {copiedIdx === idx ? 'Copied' : 'Copy'}
                    </button>
                  )}
                </div>
              </div>
              {msg.role === 'user' && (
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-xl bg-violet-600/30 border border-violet-500/30 flex items-center justify-center ml-2 mt-1 flex-shrink-0 text-violet-300 font-bold uppercase text-xs">
                  {user?.firstName?.[0] || 'U'}
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="w-7 h-7 md:w-8 md:h-8 rounded-xl bg-violet-600/20 border border-violet-500/20 flex items-center justify-center mr-2 flex-shrink-0">
                <Bot className="w-3.5 h-3.5 md:w-4 md:h-4 text-violet-400" />
              </div>
              <div className={`px-4 py-3 rounded-2xl text-sm ${cls.aiMsg} flex items-center gap-2`}>
                <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
                <span className={cls.subtext}>Thinking...</span>
              </div>
            </div>
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* Controls Bar */}
        <div className={`border-t ${cls.controlsBar} backdrop-blur-md`}>
          {/* Expandable advanced controls */}
          {showControls && (
            <div className={`border-b ${cls.divider} px-4 py-3`}>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <label className={`text-xs ${cls.subtext} whitespace-nowrap`}>
                    Temp: <strong className={cls.heading}>{temperature}</strong>
                  </label>
                  <input type="range" min="0" max="2" step="0.1" value={temperature}
                    onChange={e => setTemperature(parseFloat(e.target.value))} className="w-20 md:w-28 accent-violet-600" />
                </div>
                <div className="flex items-center gap-2">
                  <label className={`text-xs ${cls.subtext} whitespace-nowrap`}>
                    Tokens: <strong className={cls.heading}>{maxTokens}</strong>
                  </label>
                  <input type="range" min="100" max="4000" step="100" value={maxTokens}
                    onChange={e => setMaxTokens(parseInt(e.target.value))} className="w-20 md:w-28 accent-violet-600" />
                </div>
              </div>
            </div>
          )}

          {/* Input row */}
          <div className="flex items-end gap-2 p-3 md:p-4">
            {/* Advanced toggle */}
            <button
              onClick={() => setShowControls(p => !p)}
              title="Advanced controls"
              className={`flex-shrink-0 p-2.5 rounded-xl border transition ${showControls ? 'bg-violet-600/20 border-violet-500/40 text-violet-400' : `${isDark ? 'bg-[#18181b] border-[#27272a] text-zinc-400 hover:text-white' : 'bg-zinc-100 border-zinc-200 text-zinc-500 hover:text-zinc-700'}`}`}
            >
              {showControls ? <X className="w-4 h-4" /> : <SlidersHorizontal className="w-4 h-4" />}
            </button>

            <textarea
              ref={textareaRef}
              rows={2}
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask your AI assistant... (Shift+Enter for new line)"
              className={`flex-1 px-3 md:px-4 py-2.5 md:py-3 rounded-2xl border text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-500/40 transition ${cls.input}`}
            />
            <button
              onClick={handleSend}
              disabled={!prompt.trim() || isLoading}
              className="flex-shrink-0 px-4 md:px-5 py-2.5 md:py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold transition flex items-center gap-2 h-[46px] md:h-[52px] cursor-pointer"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span className="hidden sm:inline text-sm">Send</span>
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
