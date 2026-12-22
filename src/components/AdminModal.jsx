import React, { useEffect, useState } from 'react';
import { ShieldCheck, X, RefreshCw } from 'lucide-react';
import { fetchAdminOverview } from '../utils/backend';

export default function AdminModal({ isOpen, onClose, theme, accent }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminOverview();
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) load();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border p-5 space-y-4 animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" style={{ color: accent.hex }} />
            <h2 className={`text-sm font-semibold ${theme.textPrimary}`}>Kanso Cloud Admin Analytics</h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={load}
              className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}
              title="Refresh"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button onClick={onClose} className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        {data && (
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {/* Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                ['Users', data.metrics.totalUsers],
                ['Logins', data.metrics.successfulLogins],
                ['Failed', data.metrics.failedLogins],
                ['Events', data.metrics.totalUsageEvents],
                ['Drops', data.metrics.totalDropItems],
              ].map(([label, val]) => (
                <div key={label} className={`p-3 rounded-2xl border ${theme.border} ${theme.surfaceBg}`}>
                  <div className={`text-[10px] uppercase ${theme.textMuted}`}>{label}</div>
                  <div className={`text-lg font-bold mt-0.5 ${theme.textPrimary}`}>{val}</div>
                </div>
              ))}
            </div>

            {/* Users Table */}
            <div>
              <h3 className={`text-[10px] font-semibold uppercase tracking-wider mb-2 ${theme.textMuted}`}>
                Registered Accounts ({data.users.length})
              </h3>
              <div className={`rounded-2xl border ${theme.border} ${theme.surfaceBg} divide-y ${theme.isLight ? 'divide-black/5' : 'divide-white/5'}`}>
                {data.users.map((u) => (
                  <div key={u.id} className="flex items-center justify-between px-3 py-2 text-xs">
                    <div className="min-w-0">
                      <span className={`font-semibold ${theme.textPrimary}`}>{u.name}</span>
                      <span className={`ml-2 text-[11px] ${theme.textMuted}`}>{u.email}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 font-mono text-[10px]">
                      <span className={theme.textMuted}>{u.login_count} logins</span>
                      <span
                        className="px-2 py-0.5 rounded-full uppercase"
                        style={{ backgroundColor: `${accent.hex}25`, color: accent.hex }}
                      >
                        {u.role}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Login Audit */}
            <div>
              <h3 className={`text-[10px] font-semibold uppercase tracking-wider mb-2 ${theme.textMuted}`}>
                Recent Login Audit Log
              </h3>
              <div className={`rounded-2xl border ${theme.border} ${theme.surfaceBg} divide-y ${theme.isLight ? 'divide-black/5' : 'divide-white/5'}`}>
                {data.recentLogins.slice(0, 15).map((l) => (
                  <div key={l.id} className="flex items-center justify-between px-3 py-2 text-[11px]">
                    <span className={`truncate max-w-[200px] ${theme.textPrimary}`}>{l.email}</span>
                    <span className={l.success ? 'text-emerald-400' : 'text-rose-400'}>
                      {l.success ? 'Success' : 'Failed'}
                    </span>
                    <span className={`font-mono text-[10px] ${theme.textMuted}`}>{l.ip_address}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
