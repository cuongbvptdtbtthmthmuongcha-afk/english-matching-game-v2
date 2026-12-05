import { FallbackIconKey } from '../types/game';

interface VocabFallbackSvgProps {
  fallbackKey: FallbackIconKey;
  label: string;
}

export function VocabFallbackSvg({ fallbackKey, label }: VocabFallbackSvgProps) {
  switch (fallbackKey) {
    case 'pencil':
      return (
        <svg viewBox="0 0 120 120" className="w-28 h-28 sm:w-32 sm:h-32" aria-label={label}>
          <g transform="rotate(-35 60 60)">
            <rect x="48" y="20" width="24" height="62" rx="3" fill="#FACC15" stroke="#1E293B" strokeWidth="3.5" />
            <line x1="56" y1="20" x2="56" y2="82" stroke="#CA8A04" strokeWidth="2" />
            <line x1="64" y1="20" x2="64" y2="82" stroke="#CA8A04" strokeWidth="2" />
            <rect x="48" y="14" width="24" height="10" rx="2" fill="#E2E8F0" stroke="#1E293B" strokeWidth="3.5" />
            <path d="M48 14 C48 6 72 6 72 14 Z" fill="#FB7185" stroke="#1E293B" strokeWidth="3.5" />
            <polygon points="48,82 72,82 60,104" fill="#FDE68A" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
            <polygon points="56,96 64,96 60,104" fill="#1E293B" />
          </g>
        </svg>
      );
    case 'pencil-case':
      return (
        <svg viewBox="0 0 120 120" className="w-28 h-28 sm:w-32 sm:h-32" aria-label={label}>
          <rect x="16" y="42" width="88" height="42" rx="14" fill="#38BDF8" stroke="#1E293B" strokeWidth="3.5" />
          <path d="M22 48 L98 48" stroke="#F97316" strokeWidth="8" strokeLinecap="round" />
          <line x1="22" y1="48" x2="98" y2="48" stroke="#1E293B" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="92" cy="48" r="5" fill="#FACC15" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="40" cy="68" r="4" fill="#FACC15" />
          <circle cx="60" cy="64" r="5" fill="#FB923C" />
          <circle cx="78" cy="70" r="4" fill="#FFFFFF" />
        </svg>
      );
    case 'notebook':
      return (
        <svg viewBox="0 0 120 120" className="w-28 h-28 sm:w-32 sm:h-32" aria-label={label}>
          <rect x="28" y="18" width="66" height="84" rx="8" fill="#0EA5E9" stroke="#1E293B" strokeWidth="3.5" />
          <rect x="82" y="22" width="10" height="76" rx="2" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="44" y="34" width="32" height="18" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          {[28, 40, 52, 64, 76, 88].map((y) => (
            <rect key={y} x="20" y={y} width="14" height="5" rx="2.5" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" />
          ))}
        </svg>
      );
    case 'eraser':
      return (
        <svg viewBox="0 0 120 120" className="w-28 h-28 sm:w-32 sm:h-32" aria-label={label}>
          <g transform="rotate(-18 60 60)">
            <rect x="20" y="42" width="52" height="36" rx="6" fill="#F472B6" stroke="#1E293B" strokeWidth="3.5" />
            <rect x="66" y="42" width="34" height="36" rx="6" fill="#38BDF8" stroke="#1E293B" strokeWidth="3.5" />
            <line x1="66" y1="42" x2="66" y2="78" stroke="#1E293B" strokeWidth="3.5" />
          </g>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24" aria-label={label}>
          <rect x="24" y="24" width="72" height="72" rx="14" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3.5" />
          <path d="M44 60 L56 72 L78 48" fill="none" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
