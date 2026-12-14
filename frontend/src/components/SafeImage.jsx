import { useState } from 'react';
import { Sprout } from 'lucide-react';

export default function SafeImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#A8B99A]/35 to-[#E8DFC9] text-[#234D35] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sprout className="h-9 w-9 text-[#5B8C51]" />
        <span className="mt-1.5 text-xs font-medium text-[#234D35]/75 px-3 text-center">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
