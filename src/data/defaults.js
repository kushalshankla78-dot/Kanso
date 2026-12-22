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
  { id: 'mint', name: 'Emerald', hex: '#30d158', ring: 'ring-emerald-500/40', bg: 'bg-[#30d158]', text: 'text-[#30d158]' },
  { id: 'purple', name: 'Violet', hex: '#bf5af2', ring: 'ring-purple-500/40', bg: 'bg-[#bf5af2]', text: 'text-[#bf5af2]' },
  { id: 'rose', name: 'Coral', hex: '#ff375f', ring: 'ring-rose-500/40', bg: 'bg-[#ff375f]', text: 'text-[#ff375f]' },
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

export function normalizeUrl(rawInput) {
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
  return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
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
