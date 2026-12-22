import React, { useState } from 'react';
import { X, KeyRound, Eye, EyeOff, Trash2, Sparkles, Plus, Copy, Check } from 'lucide-react';
import { getDomainLabel } from '../data/defaults';

export default function PasswordModal({
  isOpen,
  onClose,
  theme,
  accent,
  activeUrl,
  passwords,
  onAddPassword,
  onDeletePassword,
  onAutofill,
}) {
  const currentDomain = getDomainLabel(activeUrl);
  const [site, setSite] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [revealedIds, setRevealedIds] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  if (!isOpen) return null;

  const isSitePage = activeUrl && !activeUrl.startsWith('kanso://');

  const handleSave = (e) => {
    e.preventDefault();
    const targetSite = (site || (isSitePage ? currentDomain : '')).trim();
    if (!targetSite || !username.trim() || !password) return;
    onAddPassword({
      id: `pw-${Date.now()}`,
      site: targetSite.replace(/^www\./, ''),
      username: username.trim(),
      password,
    });
    setSite('');
    setUsername('');
    setPassword('');
  };

  const handleCopy = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const matching = isSitePage
    ? passwords.filter((p) => currentDomain.includes(p.site) || p.site.includes(currentDomain))
    : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-lg max-h-[84vh] flex flex-col rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border p-5 space-y-4 overflow-hidden animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4" style={{ color: accent.hex }} />
            <h2 className={`text-sm font-semibold ${theme.textPrimary}`}>Kanso Password Vault</h2>
          </div>
          <button onClick={onClose} className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1-Click Autofill for Current Site */}
        {isSitePage && matching.length > 0 && (
          <div className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2`}>
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${theme.textMuted} block`}>
              Matching logins for {currentDomain}
            </span>
            {matching.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className={`text-xs font-medium truncate ${theme.textPrimary}`}>{item.username}</p>
                  <p className={`text-[10px] ${theme.textMuted}`}>{item.site}</p>
                </div>
                <button
                  onClick={() => {
                    onAutofill(item.username, item.password);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-full text-[11px] font-medium text-white flex items-center gap-1 shrink-0"
                  style={{ backgroundColor: accent.hex }}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Autofill</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add New Password */}
        <form onSubmit={handleSave} className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2`}>
          <span className={`text-[10px] font-semibold uppercase tracking-wider ${theme.textMuted} block`}>
            Save Login
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              value={site}
              onChange={(e) => setSite(e.target.value)}
              placeholder={isSitePage ? currentDomain : 'Website (e.g. github.com)'}
              className={`px-3 py-1.5 rounded-xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
            />
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Email or username"
              className={`px-3 py-1.5 rounded-xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className={`px-3 py-1.5 rounded-xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
            />
          </div>
          <button
            type="submit"
            className="w-full py-1.5 rounded-xl text-xs font-medium text-white flex items-center justify-center gap-1"
            style={{ backgroundColor: accent.hex }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Save to Vault</span>
          </button>
        </form>

        {/* Saved Vault List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {passwords.length === 0 ? (
            <p className={`text-xs text-center py-6 ${theme.textMuted}`}>
              No saved passwords yet. Add a login above for 1-click autofill.
            </p>
          ) : (
            passwords.map((item) => {
              const shown = Boolean(revealedIds[item.id]);
              return (
                <div
                  key={item.id}
                  className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg} flex items-center justify-between gap-2`}
                >
                  <div className="min-w-0">
                    <p className={`text-xs font-semibold truncate ${theme.textPrimary}`}>{item.site}</p>
                    <p className={`text-[11px] truncate ${theme.textMuted}`}>{item.username}</p>
                    <p className={`text-[11px] font-mono ${theme.textMuted}`}>
                      {shown ? item.password : '••••••••••••'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setRevealedIds((r) => ({ ...r, [item.id]: !r[item.id] }))}
                      title={shown ? 'Hide' : 'Show'}
                      className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
                    >
                      {shown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => handleCopy(item.id, item.password)}
                      title="Copy password"
                      className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
                    >
                      {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => onDeletePassword(item.id)}
                      title="Delete"
                      className="p-1.5 rounded-full hover:bg-rose-500/20 text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
