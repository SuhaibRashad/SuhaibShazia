
import React from 'react';

export const SparkleIcon: React.FC<{ style: React.CSSProperties }> = ({ style }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="absolute animate-sparkle pointer-events-none"
    style={style}
  >
    <path
      d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z"
      fill="#D4AF37"
    />
  </svg>
);

export const SparklesText = ({ text, className }: { text: string; className?: string }) => {
  const sparkles = React.useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 15 + 10}px`,
      delay: `${Math.random() * 2}s`
    }));
  }, []);

  return (
    <div className="relative inline-block group">
      <h1 className={`${className} relative z-10`}>
        {text}
      </h1>
      {sparkles.map((s) => (
        <SparkleIcon
          key={s.id}
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  );
};
