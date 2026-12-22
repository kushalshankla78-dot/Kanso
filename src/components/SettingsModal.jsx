import React, { useState } from 'react';
import { X, Sparkles, Key, Image as ImageIcon, Upload, Shuffle } from 'lucide-react';
import { THEMES, ACCENTS, FONTS, WALLPAPERS, WALLPAPER_CATEGORIES } from '../data/defaults';
import AppleSwitch from './AppleSwitch';

export default function SettingsModal({
  isOpen,
  onClose,
  theme,
  accent,
  themeId,
  onSelectTheme,
  accentId,
  onSelectAccent,
  fontId,
  onSelectFont,
  wallpaperId,
  onSelectWallpaper,
  onShuffleWallpaper,
  customWallpaperUrl,
  onChangeCustomWallpaper,
  glassOpacity,
  onChangeGlassOpacity,
  sidebarPinned,
  onToggleSidebarPin,
  ambientGlow,
  onToggleAmbientGlow,
  bookmarksBarOpen,
  onToggleBookmarksBar,
  adBlock,
  onToggleAdBlock,
  splitEnabled,
  onToggleSplit,
  geminiKey,
  onChangeGeminiKey,
}) {
  const [category, setCategory] = useState('All');

  if (!isOpen) return null;

  const activeWp = WALLPAPERS.find((w) => w.id === wallpaperId);
  const filteredWallpapers =
    category === 'All' ? WALLPAPERS : WALLPAPERS.filter((w) => w.category === category);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeCustomWallpaper(reader.result);
        onSelectWallpaper('custom');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl border ${theme.border} ${theme.sidebarBg} ${theme.glassClass} glass-prism-border p-5 space-y-4 animate-slide-up`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: accent.hex }} />
            <h2 className={`text-sm font-semibold ${theme.textPrimary}`}>Kanso Control Center</h2>
          </div>
          <button onClick={onClose} className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.textMuted}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Apple-style Segmented Appearance Control */}
        <div>
          <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted} block mb-2`}>
            Appearance
          </label>
          <div className={`grid grid-cols-2 p-1 rounded-2xl border ${theme.border} ${theme.surfaceBg}`}>
            {Object.values(THEMES).map((t) => {
              const active = themeId === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => onSelectTheme(t.id)}
                  className={`py-2 rounded-xl text-xs font-medium transition-all ${
                    active ? 'text-white shadow-md' : `${theme.textMuted} hover:opacity-90`
                  }`}
                  style={active ? { backgroundColor: accent.hex } : undefined}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimal 100-Theme Wallpaper Picker */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5" style={{ color: accent.hex }} />
              <span className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
                Theme:
              </span>
              <span className={`text-xs font-medium ${theme.textPrimary}`}>
                {wallpaperId === 'custom' ? 'Custom Image' : activeWp?.name || 'Liquid Prism'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onShuffleWallpaper}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium border ${theme.border} ${theme.surfaceBg} ${theme.surfaceHover} ${theme.textPrimary} flex items-center gap-1 transition`}
                title="Random theme from 100 presets"
              >
                <Shuffle className="w-3 h-3" style={{ color: accent.hex }} />
                <span>Shuffle</span>
              </button>

              <label
                className="text-[11px] font-medium cursor-pointer flex items-center gap-1 hover:underline"
                style={{ color: accent.hex }}
              >
                <Upload className="w-3 h-3" />
                <span>Upload</span>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          {/* Minimal Category Pills */}
          <div className="flex items-center gap-1 mb-2.5 overflow-x-auto pb-0.5">
            {WALLPAPER_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 transition ${
                    active
                      ? 'text-white shadow-sm'
                      : `${theme.surfaceBg} ${theme.textMuted} ${theme.surfaceHover}`
                  }`}
                  style={active ? { backgroundColor: accent.hex } : undefined}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Clean Compact Swatch Grid (Zero Clutter) */}
          <div className={`p-2 rounded-2xl border ${theme.border} ${theme.surfaceBg} max-h-36 overflow-y-auto`}>
            <div className="grid grid-cols-5 gap-2">
              {filteredWallpapers.map((wp) => {
                const active = wallpaperId === wp.id;
                return (
                  <button
                    key={wp.id}
                    onClick={() => onSelectWallpaper(wp.id)}
                    title={`${wp.name} (${wp.category})`}
                    className="group flex flex-col items-center gap-1"
                  >
                    <div
                      className={`w-full h-9 rounded-xl border transition-all ${
                        active
                          ? 'ring-2 ring-white scale-105 border-white shadow-md'
                          : `${theme.border} opacity-80 group-hover:opacity-100 group-hover:scale-105`
                      }`}
                      style={{ background: wp.preview }}
                    />
                    <span className={`text-[9px] truncate w-full text-center ${theme.textMuted}`}>
                      {wp.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <input
            value={customWallpaperUrl}
            onChange={(e) => {
              onChangeCustomWallpaper(e.target.value);
              if (e.target.value.trim()) onSelectWallpaper('custom');
            }}
            placeholder="Or paste custom image URL (https://...)"
            className={`w-full mt-2 px-3 py-1.5 rounded-full border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
          />
        </div>

        {/* Accent Color Orbs & Glass Intensity */}
        <div className="grid grid-cols-2 gap-4 items-center">
          <div>
            <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted} block mb-2`}>
              Tint Color
            </label>
            <div className="flex items-center gap-2.5">
              {ACCENTS.map((a) => (
                <button
                  key={a.id}
                  onClick={() => onSelectAccent(a.id)}
                  title={a.name}
                  className={`w-6 h-6 rounded-full transition-transform ${
                    accentId === a.id ? 'ring-2 ring-white scale-110 shadow-lg' : 'opacity-75 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: a.hex }}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted}`}>
                Glass Frost
              </label>
              <span className={`text-[10px] font-mono ${theme.textMuted}`}>{glassOpacity}%</span>
            </div>
            <input
              type="range"
              min="20"
              max="90"
              value={glassOpacity}
              onChange={(e) => onChangeGlassOpacity(Number(e.target.value))}
              className="w-full accent-[#0a84ff] cursor-pointer"
            />
          </div>
        </div>

        {/* Typography Style */}
        <div>
          <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted} block mb-2`}>
            Typography
          </label>
          <div className={`grid grid-cols-3 p-1 rounded-2xl border ${theme.border} ${theme.surfaceBg}`}>
            {FONTS.map((f) => {
              const active = fontId === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => onSelectFont(f.id)}
                  className={`py-1.5 rounded-xl text-xs font-medium transition-all ${
                    active ? 'text-white shadow-sm' : `${theme.textMuted} hover:opacity-90`
                  }`}
                  style={{
                    fontFamily: f.display,
                    ...(active ? { backgroundColor: accent.hex } : {}),
                  }}
                >
                  {f.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Apple-style Toggle Switches */}
        <div className={`p-3.5 rounded-2xl border ${theme.border} ${theme.surfaceBg} space-y-2.5 divide-y ${theme.isLight ? 'divide-black/5' : 'divide-white/5'}`}>
          <AppleSwitch
            label="Auto-Hide Floating Sidebar"
            description="Slide out cleanly when hovering the left edge"
            checked={!sidebarPinned}
            onChange={(autoHide) => onToggleSidebarPin(!autoHide)}
            accentHex={accent.hex}
          />
          <div className="pt-2">
            <AppleSwitch
              label="Liquid Ambient Mesh"
              description="Animated light refraction behind glass surfaces"
              checked={ambientGlow}
              onChange={onToggleAmbientGlow}
              accentHex={accent.hex}
            />
          </div>
          <div className="pt-2">
            <AppleSwitch
              label="Bookmarks Bar"
              description="Pin favorite websites below the TopBar (Ctrl+Shift+B)"
              checked={bookmarksBarOpen}
              onChange={onToggleBookmarksBar}
              accentHex={accent.hex}
            />
          </div>
          <div className="pt-2">
            <AppleSwitch
              label="Ad & Tracker Shield"
              description="Block common ad & analytics scripts automatically"
              checked={adBlock}
              onChange={onToggleAdBlock}
              accentHex={accent.hex}
            />
          </div>
          <div className="pt-2">
            <AppleSwitch
              label="Split-Screen View"
              description="View two tabs side-by-side"
              checked={splitEnabled}
              onChange={onToggleSplit}
              accentHex={accent.hex}
            />
          </div>
        </div>

        {/* Gemini API Key */}
        <div>
          <label className={`text-[11px] font-semibold uppercase tracking-wider ${theme.textMuted} flex items-center gap-1.5 mb-2`}>
            <Key className="w-3 h-3" />
            <span>Gemini API Key (Optional)</span>
          </label>
          <input
            type="password"
            value={geminiKey}
            onChange={(e) => onChangeGeminiKey(e.target.value)}
            placeholder="AIza..."
            className={`w-full px-3 py-2 rounded-2xl border ${theme.border} ${theme.surfaceBg} ${theme.textPrimary} text-xs outline-none`}
          />
        </div>
      </div>
    </div>
  );
}
