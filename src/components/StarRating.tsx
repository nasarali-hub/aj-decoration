import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (rating: number) => void;
  ariaLabel?: string;
}

const SIZE_CLASS = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-7 w-7',
};

export const StarRating: React.FC<StarRatingProps> = ({
  value,
  max = 5,
  size = 'md',
  interactive = false,
  onChange,
  ariaLabel,
}) => {
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const displayValue = hoverValue ?? value;

  if (!interactive) {
    return (
      <div
        className="inline-flex items-center gap-0.5"
        role="img"
        aria-label={ariaLabel || `${value} out of ${max} stars`}
      >
        {Array.from({ length: max }).map((_, idx) => {
          const filled = idx + 1 <= Math.round(value);
          return (
            <Star
              key={idx}
              className={`${SIZE_CLASS[size]} ${
                filled
                  ? 'fill-[#C9A24D] text-[#C9A24D]'
                  : 'fill-transparent text-[#C9A24D]/35'
              }`}
            />
          );
        })}
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1.5"
      role="radiogroup"
      aria-label={ariaLabel || 'Select star rating'}
      onMouseLeave={() => setHoverValue(null)}
    >
      {Array.from({ length: max }).map((_, idx) => {
        const starVal = idx + 1;
        const filled = starVal <= displayValue;
        return (
          <button
            key={starVal}
            type="button"
            role="radio"
            aria-checked={value === starVal}
            aria-label={`${starVal} star${starVal > 1 ? 's' : ''}`}
            onMouseEnter={() => setHoverValue(starVal)}
            onClick={() => onChange?.(starVal)}
            className="rounded-md p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D]"
          >
            <Star
              className={`${SIZE_CLASS[size]} transition-colors ${
                filled
                  ? 'fill-[#C9A24D] text-[#C9A24D]'
                  : 'fill-transparent text-[#C9A24D]/45'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};
