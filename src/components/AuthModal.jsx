import React, { useState } from 'react';
import { X, UserCheck, LogOut, ShieldCheck, Globe } from 'lucide-react';
import { authLogin, authRegister, getBackendHttp, setBackendHttp } from '../utils/backend';

export default function AuthModal({
  isOpen,
  onClose,
  theme,
  accent,
  currentUser,
  onAuthSuccess,
  onLogout,
  onOpenAdmin,
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [serverUrl, setServerUrl] = useState(() => getBackendHttp());
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setBackendHttp(serverUrl);
    try {
      const data =
        mode === 'register'
          ? await authRegister(name, email, password)
          : await authLogin(email, password);
      onAuthSuccess(data.token, data.user);
      setPassword('');
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-md rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border p-5 space-y-4 animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4" style={{ color: accent.hex }} />
            <h2 className={`text-sm font-semibold ${theme.textPrimary}`}>Kanso Cloud Account</h2>
          </div>
          <button onClick={onClose} className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {currentUser ? (
          <div className="space-y-3">
            <div className={`p-4 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-1.5`}>
              <div className="flex items-center justify-between">
                <span className={`text-sm font-semibold ${theme.textPrimary}`}>{currentUser.name}</span>
                <span
                  className="text-[10px] px-2.5 py-0.5 rounded-full font-semibold uppercase"
                  style={{ backgroundColor: `${accent.hex}33`, color: accent.hex }}
                >
                  {currentUser.role}
                </span>
              </div>
              <p className={`text-xs ${theme.textMuted}`}>{currentUser.email}</p>
              <p className={`text-[10px] font-mono ${theme.textMuted}`}>
                Logins: {currentUser.login_count} • Cloud URL: {getBackendHttp()}
              </p>
            </div>

            {currentUser.role === 'admin' && (
              <button
                onClick={() => {
                  onClose();
                  onOpenAdmin();
                }}
                className="w-full py-2.5 rounded-2xl text-xs font-semibold text-white flex items-center justify-center gap-2 shadow-md"
                style={{ backgroundColor: accent.hex }}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Open Admin Analytics Dashboard</span>
              </button>
            )}

            <button
              onClick={() => {
                onLogout();
                onClose();
              }}
              className={`w-full py-2 rounded-2xl text-xs font-medium border ${theme.border} ${theme.surfaceHover} text-rose-400 flex items-center justify-center gap-1.5`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className={`grid grid-cols-2 p-1 rounded-2xl border ${theme.border} ${theme.surfaceBg}`}>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`py-1.5 rounded-xl text-xs font-medium transition ${
                  mode === 'login' ? 'text-white shadow-sm' : theme.textMuted
                }`}
                style={mode === 'login' ? { backgroundColor: accent.hex } : undefined}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`py-1.5 rounded-xl text-xs font-medium transition ${
                  mode === 'register' ? 'text-white shadow-sm' : theme.textMuted
                }`}
                style={mode === 'register' ? { backgroundColor: accent.hex } : undefined}
              >
                Create Account
              </button>
            </div>

            {mode === 'register' && (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className={`w-full px-3.5 py-2.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
              />
            )}

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className={`w-full px-3.5 py-2.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
            />

            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 8 chars)"
              className={`w-full px-3.5 py-2.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
            />

            <div>
              <label className={`text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1 mb-1 ${theme.textMuted}`}>
                <Globe className="w-3 h-3" />
                <span>Cloud Backend URL</span>
              </label>
              <input
                value={serverUrl}
                onChange={(e) => setServerUrl(e.target.value)}
                placeholder="https://your-kanso-api.onrender.com"
                className={`w-full px-3 py-2 rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-[11px] font-mono outline-none`}
              />
            </div>

            {error && <p className="text-xs text-rose-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-2xl text-xs font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
              style={{ backgroundColor: accent.hex }}
            >
              {loading ? 'Please wait...' : mode === 'register' ? 'Create Account & Sync' : 'Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
