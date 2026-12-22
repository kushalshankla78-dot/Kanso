export { WALLPAPERS, WALLPAPER_CATEGORIES } from './wallpapers';

export const THEMES = {
  liquidDark: {
    id: 'liquidDark',
    name: 'Liquid Dark',
    shellBg: 'bg-[#05070d]',
    sidebarBg: 'bg-zinc-900/40',
    glassClass: 'liquid-glass',
    surfaceBg: 'bg-white/[0.06]',
    surfaceHover: 'hover:bg-white/[0.12]',
    border: 'border-white/[0.07]',
    textPrimary: 'text-white',
    textMuted: 'text-zinc-300/80',
    isLight: false,
  },
  liquidLight: {
    id: 'liquidLight',
    name: 'Liquid Light',
    shellBg: 'bg-[#dfe6f2]',
    sidebarBg: 'bg-white/50',
    glassClass: 'liquid-glass-light',
    surfaceBg: 'bg-white/45',
    surfaceHover: 'hover:bg-white/75',
    border: 'border-slate-900/[0.08]',
    textPrimary: 'text-zinc-900',
    textMuted: 'text-zinc-600',
    isLight: true,
  },
};

export const ACCENTS = [
  { id: 'blue', name: 'Liquid Blue', hex: '#0a84ff', ring: 'ring-blue-500/40', bg: 'bg-[#0a84ff]', text: 'text-[#0a84ff]' },
  { id: 'indigo', name: 'Indigo', hex: '#5e5ce6', ring: 'ring-indigo-500/40', bg: 'bg-[#5e5ce6]', text: 'text-[#5e5ce6]' },
  { id: 'sky', name: 'Sky Cyan', hex: '#32ade6', ring: 'ring-sky-500/40', bg: 'bg-[#32ade6]', text: 'text-[#32ade6]' },
  { id: 'teal', name: 'Ocean Teal', hex: '#00c7be', ring: 'ring-teal-500/40', bg: 'bg-[#00c7be]', text: 'text-[#00c7be]' },
  { id: 'mint', name: 'Emerald', hex: '#30d158', ring: 'ring-emerald-500/40', bg: 'bg-[#30d158]', text: 'text-[#30d158]' },
  { id: 'lime', name: 'Lime Neon', hex: '#84cc16', ring: 'ring-lime-500/40', bg: 'bg-[#84cc16]', text: 'text-[#84cc16]' },
  { id: 'amber', name: 'Amber Gold', hex: '#ff9f0a', ring: 'ring-amber-500/40', bg: 'bg-[#ff9f0a]', text: 'text-[#ff9f0a]' },
  { id: 'orange', name: 'Sunset Orange', hex: '#ff6b35', ring: 'ring-orange-500/40', bg: 'bg-[#ff6b35]', text: 'text-[#ff6b35]' },
  { id: 'rose', name: 'Coral', hex: '#ff375f', ring: 'ring-rose-500/40', bg: 'bg-[#ff375f]', text: 'text-[#ff375f]' },
  { id: 'crimson', name: 'Crimson', hex: '#ef4444', ring: 'ring-red-500/40', bg: 'bg-[#ef4444]', text: 'text-[#ef4444]' },
  { id: 'purple', name: 'Violet', hex: '#bf5af2', ring: 'ring-purple-500/40', bg: 'bg-[#bf5af2]', text: 'text-[#bf5af2]' },
  { id: 'graphite', name: 'Graphite', hex: '#64748b', ring: 'ring-slate-500/40', bg: 'bg-[#64748b]', text: 'text-[#64748b]' },
  { id: 'black', name: 'Obsidian Black', hex: '#18181b', ring: 'ring-zinc-500/40', bg: 'bg-[#18181b]', text: 'text-[#18181b]' },
  { id: 'grey', name: 'Neutral Grey', hex: '#71717a', ring: 'ring-zinc-400/40', bg: 'bg-[#71717a]', text: 'text-[#71717a]' },
  { id: 'white', name: 'Frost White', hex: '#f1f5f9', ring: 'ring-slate-200/60', bg: 'bg-[#f1f5f9]', text: 'text-[#f1f5f9]', isLightAccent: true },
];

export const FONTS = [
  { id: 'syne', name: 'Futuristic', display: 'Syne', ui: 'Plus Jakarta Sans' },
  { id: 'space', name: 'Geometric', display: 'Space Grotesk', ui: 'Space Grotesk' },
  { id: 'outfit', name: 'Liquid Smooth', display: 'Outfit', ui: 'Outfit' },
];

export const DEFAULT_WORKSPACES = [
  { id: 'study', name: 'Study', emoji: '📚', color: '#0a84ff' },
  { id: 'code', name: 'Code', emoji: '⚡', color: '#5e5ce6' },
  { id: 'research', name: 'Research', emoji: '🧠', color: '#30d158' },
  { id: 'chill', name: 'Chill', emoji: '🎧', color: '#bf5af2' },
];

export const PINNED_ESSENTIALS = [
  { id: 'ess-google', title: 'Google', url: 'https://www.google.com', short: 'G' },
  { id: 'ess-github', title: 'GitHub', url: 'https://github.com', short: 'GH' },
  { id: 'ess-gemini', title: 'Gemini', url: 'https://gemini.google.com', short: 'AI' },
  { id: 'ess-yt', title: 'YouTube', url: 'https://www.youtube.com', short: 'YT' },
];

export const DEFAULT_SHORTCUTS = [
  { id: 'sc-google', name: 'Google', url: 'https://www.google.com', desc: 'Search the web' },
  { id: 'sc-github', name: 'GitHub', url: 'https://github.com', desc: 'Code & repositories' },
  { id: 'sc-arxiv', name: 'arXiv', url: 'https://arxiv.org', desc: 'AI & ML research' },
  { id: 'sc-yt', name: 'YouTube', url: 'https://www.youtube.com', desc: 'Videos & lectures' },
];

export const SEARCH_ENGINES = [
  { id: 'google', name: 'Google', url: 'https://www.google.com/search?q=' },
  { id: 'duckduckgo', name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
  { id: 'bing', name: 'Bing', url: 'https://www.bing.com/search?q=' },
  { id: 'perplexity', name: 'Perplexity', url: 'https://www.perplexity.ai/search?q=' },
];

export function normalizeUrl(rawInput, searchEngineId = 'google') {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) return 'kanso://newtab';
  if (trimmed.startsWith('kanso://')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^localhost(:\d+)?(\/.*)?$/i.test(trimmed) || /^\d{1,3}(\.\d{1,3}){3}(:\d+)?/.test(trimmed)) {
    return `http://${trimmed}`;
  }
  if (/^[^\s]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  const engine = SEARCH_ENGINES.find((e) => e.id === searchEngineId) || SEARCH_ENGINES[0];
  return `${engine.url}${encodeURIComponent(trimmed)}`;
}

export function getDomainLabel(url) {
  if (!url || url === 'kanso://newtab') return 'New Tab';
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
