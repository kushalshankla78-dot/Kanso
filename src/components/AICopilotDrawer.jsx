import React, { useState } from 'react';
import { Sparkles, X, Send, FileText, ListChecks, Loader2, Layers, FolderKanban } from 'lucide-react';
import { askRag, synthesizeTabsApi, clusterTabsApi } from '../utils/backend';

export default function AICopilotDrawer({
  theme,
  accent,
  activeTab,
  tabs,
  backendOnline,
  onExtractPageText,
  onExtractAllTabsText,
  geminiKey,
  onOpenSettings,
  onSelectTab,
  onClose,
}) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi! I am Kanso Mind. Open any webpage to ask questions with TF-IDF RAG, synthesize multiple tabs, or auto-cluster open tabs.',
    },
  ]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const runAI = async (userQuestion) => {
    if (!userQuestion.trim() || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: userQuestion }]);
    setPrompt('');
    setLoading(true);

    try {
      const pageText = await onExtractPageText();

      if (backendOnline) {
        const res = await askRag({
          question: userQuestion,
          title: activeTab?.title || 'Webpage',
          url: activeTab?.url || '',
          page_text: pageText || '',
          api_key: geminiKey || '',
        });
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', text: res.answer, meta: `${res.mode} • ${res.chunks_used} chunks` },
        ]);
        return;
      }

      // Direct fallback when Python backend is offline
      const context = pageText
        ? `Page Title: ${activeTab?.title}\nURL: ${activeTab?.url}\n\nContent:\n${pageText.slice(0, 12000)}`
        : 'User is currently on the Kanso New Tab page.';

      if (!geminiKey) {
        const preview = pageText
          ? `Extracted **${pageText.length.toLocaleString()} chars** from *${activeTab?.title}*:\n\n"${pageText.slice(0, 320).trim()}..."\n\n*(Start the Python backend or add a Gemini key in Control Center for full RAG Q&A.)*`
          : 'Start the Python backend (`npm run dev:full`) or add a Gemini key in Control Center!';
        setMessages((prev) => [...prev, { role: 'assistant', text: preview }]);
        return;
      }

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `You are Kanso Mind, a concise, helpful browser AI assistant.\n\n${context}\n\nUser request: ${userQuestion}`,
                  },
                ],
              },
            ],
          }),
        }
      );

      const data = await res.json();
      const reply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        data?.error?.message ||
        'Could not generate a response.';
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `Error: ${err.message || 'Failed to reach AI service.'}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const runMultiTabSynthesis = async () => {
    if (loading) return;
    if (!backendOnline) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Multi-Tab Synthesis requires the Python backend (`npm run dev:full`).' },
      ]);
      return;
    }
    setMessages((prev) => [...prev, { role: 'user', text: 'Synthesize all open tabs in this workspace' }]);
    setLoading(true);
    try {
      const payload = await onExtractAllTabsText();
      const res = await synthesizeTabsApi(payload, geminiKey || '');
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.summary, meta: `${res.tabs_analyzed} tabs synthesized` },
      ]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', text: `Synthesis error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const runClusterTabs = async () => {
    if (loading) return;
    if (!backendOnline) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'ML Tab Clustering requires the Python backend (`npm run dev:full`).' },
      ]);
      return;
    }
    setMessages((prev) => [...prev, { role: 'user', text: 'Auto-cluster my open tabs' }]);
    setLoading(true);
    try {
      const res = await clusterTabsApi(tabs);
      const formatted = (res.groups || [])
        .map((g) => `**${g.group}** (${g.tabs.length}):\n` + g.tabs.map((t) => `• ${t.title}`).join('\n'))
        .join('\n\n');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: formatted || 'Open at least 2 websites to cluster them with TF-IDF + KMeans!',
          meta: 'TF-IDF + KMeans',
        },
      ]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', text: `Cluster error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside
      className={`w-80 shrink-0 flex flex-col rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border overflow-hidden animate-fade-in`}
    >
      {/* Header */}
      <div className={`h-11 px-3.5 flex items-center justify-between border-b ${theme.border}`}>
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4" style={{ color: accent.hex }} />
          <span className={`text-xs font-semibold ${theme.textPrimary}`}>Kanso Mind</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full ${
              backendOnline ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-500/20 text-zinc-400'
            }`}
          >
            {backendOnline ? 'RAG Live' : 'Local'}
          </span>
          <button onClick={onClose} className={`p-1 rounded-lg ${theme.surfaceHover} ${theme.textMuted}`}>
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Action Chips */}
      <div className={`p-2.5 grid grid-cols-2 gap-1.5 border-b ${theme.border}`}>
        <button
          onClick={() => runAI('Summarize this page in 4 concise bullet points.')}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-[11px] border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} ${theme.textPrimary} transition`}
        >
          <FileText className="w-3 h-3" />
          <span>Summarize</span>
        </button>
        <button
          onClick={() => runAI('Extract the key takeaways and action items from this page.')}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-[11px] border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} ${theme.textPrimary} transition`}
        >
          <ListChecks className="w-3 h-3" />
          <span>Key Points</span>
        </button>
        <button
          onClick={runMultiTabSynthesis}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-[11px] border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} ${theme.textPrimary} transition`}
        >
          <Layers className="w-3 h-3" style={{ color: accent.hex }} />
          <span>Synthesize Tabs</span>
        </button>
        <button
          onClick={runClusterTabs}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-[11px] border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} ${theme.textPrimary} transition`}
        >
          <FolderKanban className="w-3 h-3" style={{ color: accent.hex }} />
          <span>Cluster Tabs</span>
        </button>
      </div>

      {!geminiKey && (
        <div className={`mx-3 mt-2.5 p-2.5 rounded-xl border ${theme.border} ${theme.surfaceBg} text-[11px]`}>
          <span className={theme.textMuted}>Add a free Gemini key in </span>
          <button onClick={onOpenSettings} className="underline font-medium" style={{ color: accent.hex }}>
            Control Center
          </button>
          <span className={theme.textMuted}> for full LLM synthesis.</span>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`p-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
              m.role === 'user'
                ? 'ml-6 text-white'
                : `mr-4 border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary}`
            }`}
            style={m.role === 'user' ? { backgroundColor: accent.hex } : undefined}
          >
            {m.text}
            {m.meta && <span className="block text-[9px] opacity-60 mt-1.5 font-mono">{m.meta}</span>}
          </div>
        ))}
        {loading && (
          <div className={`flex items-center gap-2 text-xs ${theme.textMuted} px-1`}>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Running TF-IDF RAG & thinking...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runAI(prompt);
        }}
        className={`p-3 border-t ${theme.border}`}
      >
        <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${theme.border} ${theme.surfaceBg}`}>
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask about this page..."
            className={`w-full bg-transparent outline-none text-xs ${theme.textPrimary} placeholder:text-zinc-500`}
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="p-1.5 rounded-lg text-white disabled:opacity-40 transition"
            style={{ backgroundColor: accent.hex }}
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </aside>
  );
}
