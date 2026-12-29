import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  compact = false,
}) => {
  const isLight = variant === 'light';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Stylized black & crimson red AJ monogram */}
      <div
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
          isLight
            ? 'border-[#C9A24D]/50 bg-[#1B1917]'
            : 'border-[#C9A24D]/60 bg-[#111111]'
        } shadow-sm`}
      >
        <span className="font-serif text-[19px] font-bold tracking-tight leading-none">
          <span className="text-[#FAF8F5]">A</span>
          <span className="text-[#D32F2F]">J</span>
        </span>
        <span className="absolute bottom-1 left-2 right-2 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#C9A24D] to-transparent" />
      </div>

      {!compact && (
        <div className="flex flex-col">
          <span
            className={`font-serif text-[17px] font-bold leading-tight tracking-wide ${
              isLight ? 'text-[#FAF8F5]' : 'text-[#111111]'
            }`}
          >
            AJ <span className="text-[#D32F2F]">Decoration</span>
          </span>
          <span
            className={`text-[10px] font-medium uppercase tracking-[0.22em] ${
              isLight ? 'text-[#C9A24D]' : 'text-[#6E6254]'
            }`}
          >
            AJ Events
          </span>
        </div>
      )}
    </div>
  );
};
