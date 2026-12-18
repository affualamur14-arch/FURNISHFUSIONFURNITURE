import React, {useEffect, useState} from 'react';
import {Product} from '../shared/types';

interface FurnitureVisualProps {
  imageUrl?: string;
  svgVariant: Product['svgVariant'];
  alt: string;
  className?: string;
  showDimensionsOverlay?: boolean;
  dimensionsLabel?: string;
  selectedColorHex?: string;
  selectedColorName?: string;
}

function ArchitecturalIllustration({
  variant,
  accentHex,
}: {
  variant: Product['svgVariant'];
  accentHex?: string;
}) {
  const stroke = '#3E362E';
  const fillWood = accentHex || '#D8C6B0';
  const fillAccent = accentHex || '#B89472';
  const fillSoft = '#EAE3D8';

  switch (variant) {
    case 'mattress':
      return (
        <svg viewBox="0 0 320 220" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="34" y="96" width="252" height="58" rx="6" fill={accentHex || fillSoft} stroke={stroke} strokeWidth="2" />
          <rect x="34" y="84" width="252" height="24" rx="5" fill="#F8F5F0" stroke={stroke} strokeWidth="2" />
          <path d="M40 124H280" stroke={stroke} strokeWidth="1.2" strokeDasharray="4 4" />
          <rect x="46" y="154" width="12" height="22" rx="2" fill={fillWood} stroke={stroke} strokeWidth="1.8" />
          <rect x="262" y="154" width="12" height="22" rx="2" fill={fillWood} stroke={stroke} strokeWidth="1.8" />
          <ellipse cx="92" cy="76" rx="34" ry="11" fill="#FFFFFF" stroke={stroke} strokeWidth="1.8" />
          <ellipse cx="228" cy="76" rx="34" ry="11" fill="#FFFFFF" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case 'bistro':
      return (
        <svg viewBox="0 0 320 220" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="160" cy="86" rx="92" ry="22" fill={fillSoft} stroke={stroke} strokeWidth="2" />
          <path d="M68 86V95C68 107 109 117 160 117C211 117 252 107 252 95V86" fill={fillWood} stroke={stroke} strokeWidth="2" />
          <rect x="142" y="117" width="36" height="58" fill={fillWood} stroke={stroke} strokeWidth="2" />
          <ellipse cx="160" cy="176" rx="48" ry="11" fill={fillAccent} stroke={stroke} strokeWidth="2" />
          <line x1="152" y1="120" x2="152" y2="170" stroke={stroke} strokeWidth="1.2" />
          <line x1="160" y1="120" x2="160" y2="170" stroke={stroke} strokeWidth="1.2" />
          <line x1="168" y1="120" x2="168" y2="170" stroke={stroke} strokeWidth="1.2" />
        </svg>
      );
    case 'task-chair':
      return (
        <svg viewBox="0 0 320 220" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="122" y="34" width="76" height="72" rx="14" fill={accentHex || fillSoft} stroke={stroke} strokeWidth="2" />
          <path d="M134 48H186M134 62H186M134 76H186M134 90H186" stroke={stroke} strokeWidth="1.2" opacity="0.45" />
          <rect x="112" y="114" width="96" height="20" rx="8" fill={accentHex || '#3B3734'} stroke={stroke} strokeWidth="2" />
          <path d="M104 90V116H116M216 90V116H204" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <rect x="155" y="134" width="10" height="32" fill="#4A4540" stroke={stroke} strokeWidth="1.6" />
          <path d="M160 166L112 184M160 166L208 184M160 166V188" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="112" cy="188" r="5" fill={stroke} />
          <circle cx="160" cy="190" r="5" fill={stroke} />
          <circle cx="208" cy="188" r="5" fill={stroke} />
        </svg>
      );
    case 'wardrobe':
      return (
        <svg viewBox="0 0 320 220" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="90" y="24" width="140" height="156" rx="4" fill={fillWood} stroke={stroke} strokeWidth="2" />
          <line x1="160" y1="24" x2="160" y2="180" stroke={stroke} strokeWidth="2" />
          <rect x="100" y="36" width="50" height="108" fill={fillSoft} stroke={stroke} strokeWidth="1.4" opacity="0.88" />
          <rect x="170" y="36" width="50" height="108" fill={fillSoft} stroke={stroke} strokeWidth="1.4" opacity="0.88" />
          <line x1="152" y1="90" x2="152" y2="112" stroke="#8B5E3C" strokeWidth="3" strokeLinecap="round" />
          <line x1="168" y1="90" x2="168" y2="112" stroke="#8B5E3C" strokeWidth="3" strokeLinecap="round" />
          <rect x="100" y="180" width="12" height="18" fill={fillAccent} stroke={stroke} strokeWidth="1.8" />
          <rect x="208" y="180" width="12" height="18" fill={fillAccent} stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case 'coffee-table':
      return (
        <svg viewBox="0 0 320 220" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="160" cy="100" rx="108" ry="26" fill={fillWood} stroke={stroke} strokeWidth="2" />
          <path d="M52 100V110C52 124 100 136 160 136C220 136 268 124 268 110V100" fill={fillAccent} stroke={stroke} strokeWidth="2" />
          <path d="M96 132L86 176H104L116 135Z" fill={fillWood} stroke={stroke} strokeWidth="2" />
          <path d="M224 132L234 176H216L204 135Z" fill={fillWood} stroke={stroke} strokeWidth="2" />
          <ellipse cx="136" cy="94" rx="22" ry="7" fill={fillSoft} stroke={stroke} strokeWidth="1.5" />
          <rect x="176" y="88" width="40" height="12" rx="2" fill="#F8F5F0" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case 'bookshelf':
      return (
        <svg viewBox="0 0 320 220" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <line x1="74" y1="26" x2="74" y2="192" stroke={stroke} strokeWidth="3" />
          <line x1="246" y1="26" x2="246" y2="192" stroke={stroke} strokeWidth="3" />
          <rect x="70" y="38" width="180" height="10" rx="2" fill={fillWood} stroke={stroke} strokeWidth="1.8" />
          <rect x="70" y="82" width="180" height="10" rx="2" fill={fillWood} stroke={stroke} strokeWidth="1.8" />
          <rect x="70" y="126" width="180" height="10" rx="2" fill={fillWood} stroke={stroke} strokeWidth="1.8" />
          <rect x="70" y="170" width="180" height="10" rx="2" fill={fillWood} stroke={stroke} strokeWidth="1.8" />
          <rect x="94" y="54" width="14" height="28" fill={fillAccent} stroke={stroke} strokeWidth="1.4" />
          <rect x="110" y="58" width="12" height="24" fill={fillSoft} stroke={stroke} strokeWidth="1.4" />
          <rect x="124" y="52" width="16" height="30" fill="#8B5E3C" stroke={stroke} strokeWidth="1.4" />
          <circle cx="204" cy="112" r="14" fill={fillSoft} stroke={stroke} strokeWidth="1.5" />
          <rect x="92" y="142" width="38" height="28" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case 'cabinet':
      return (
        <svg viewBox="0 0 320 220" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="64" y="54" width="192" height="102" rx="4" fill={fillWood} stroke={stroke} strokeWidth="2" />
          <rect x="76" y="66" width="80" height="78" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1.5" opacity="0.88" />
          <rect x="164" y="66" width="80" height="78" rx="2" fill={fillSoft} stroke={stroke} strokeWidth="1.5" opacity="0.88" />
          <circle cx="148" cy="105" r="3.5" fill="#8B5E3C" />
          <circle cx="172" cy="105" r="3.5" fill="#8B5E3C" />
          <line x1="82" y1="156" x2="76" y2="188" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <line x1="238" y1="156" x2="244" y2="188" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'outdoor':
      return (
        <svg viewBox="0 0 320 220" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <path d="M72 86H172L162 132H82L72 86Z" fill={accentHex || fillSoft} stroke={stroke} strokeWidth="2" />
          <rect x="78" y="128" width="88" height="22" rx="6" fill="#F8F5F0" stroke={stroke} strokeWidth="2" />
          <path d="M68 106H176M74 150H170" stroke={fillWood} strokeWidth="4" strokeLinecap="round" />
          <line x1="78" y1="150" x2="72" y2="184" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="166" y1="150" x2="172" y2="184" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="226" cy="132" rx="34" ry="10" fill={fillWood} stroke={stroke} strokeWidth="2" />
          <line x1="208" y1="142" x2="202" y2="184" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="244" y1="142" x2="250" y2="184" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'decor':
      return (
        <svg viewBox="0 0 320 220" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <path d="M104 92C104 60 128 38 160 38C192 38 216 60 216 92H104Z" fill={accentHex || '#F7F2EA'} stroke={stroke} strokeWidth="2" />
          <line x1="160" y1="92" x2="160" y2="166" stroke="#8B5E3C" strokeWidth="4" />
          <ellipse cx="160" cy="172" rx="44" ry="10" fill={fillWood} stroke={stroke} strokeWidth="2" />
          <ellipse cx="222" cy="176" rx="46" ry="9" fill={fillSoft} stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 220" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="60" y="72" width="200" height="68" rx="10" fill={accentHex || fillSoft} stroke={stroke} strokeWidth="2" />
          <rect x="72" y="114" width="176" height="30" rx="6" fill={fillWood} stroke={stroke} strokeWidth="2" />
          <line x1="84" y1="144" x2="80" y2="178" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <line x1="236" y1="144" x2="240" y2="178" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}

export function FurnitureArtwork({
  imageUrl,
  svgVariant,
  alt,
  className = '',
  showDimensionsOverlay = false,
  dimensionsLabel,
  selectedColorHex,
  selectedColorName,
}: FurnitureVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const hasPhoto = Boolean(imageUrl) && !imgFailed;

  return (
    <div
      className={`relative overflow-hidden bg-[#F2EDE4] flex items-center justify-center ${className}`}
    >
      {hasPhoto ? (
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F7F3EC] via-[#EFE9DF] to-[#E6DDD0] p-6">
          <ArchitecturalIllustration variant={svgVariant} accentHex={selectedColorHex} />
        </div>
      )}

      {showDimensionsOverlay && dimensionsLabel && (
        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 bg-white/92 backdrop-blur-sm border border-[#DDD4C7] px-3.5 py-2 rounded-lg text-xs text-[#1C1B19] shadow-sm">
          <span className="font-medium uppercase tracking-wider text-[11px] text-[#6B645C]">
            Dimensions
          </span>
          <span className="font-mono tabular-nums font-medium">{dimensionsLabel}</span>
        </div>
      )}

      {selectedColorName && selectedColorHex && !showDimensionsOverlay && (
        <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-white/92 backdrop-blur-sm border border-[#E6DFD5] px-2.5 py-1 rounded-md text-xs text-[#1C1B19] shadow-sm">
          <span
            className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
            style={{backgroundColor: selectedColorHex}}
          />
          <span className="font-medium">{selectedColorName}</span>
        </div>
      )}
    </div>
  );
}
