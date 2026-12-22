import React from 'react';

export default function AppleSwitch({ checked, onChange, accentHex = '#0a84ff', label, description }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      {(label || description) && (
        <div className="min-w-0">
          {label && <div className="text-xs font-medium">{label}</div>}
          {description && <div className="text-[10px] opacity-60 mt-0.5">{description}</div>}
        </div>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-all duration-300 ease-out focus:outline-none"
        style={{
          backgroundColor: checked ? accentHex : 'rgba(120, 120, 128, 0.32)',
          boxShadow: checked
            ? `inset 0 1px 1px rgba(255,255,255,0.25), 0 0 12px ${accentHex}55`
            : 'inset 0 1px 2px rgba(0,0,0,0.25)',
        }}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
