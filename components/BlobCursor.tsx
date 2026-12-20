
import React, { useEffect, useRef } from 'react';

const BlobCursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  
  // Refs for animation loop values to avoid re-renders
  const cursorPos = useRef({ x: 0, y: 0 });
  const followerPos = useRef({ x: 0, y: 0 });
  
  useEffect(() => {
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      cursorPos.current = { x: e.clientX, y: e.clientY };
      const target = e.target as HTMLElement | null;
      const overMagicWand = Boolean(target?.closest('[data-magic-wand="true"]'));

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%) rotate(45deg)`;
        cursorRef.current.style.opacity = overMagicWand ? '0' : '1';
      }
      if (followerRef.current) {
        followerRef.current.style.opacity = overMagicWand ? '0' : '0.8';
      }
    };

    window.addEventListener('mousemove', onMouseMove);

    const loop = () => {
      // Linear interpolation (Lerp) for the follower to create the trail/delay
      const dx = cursorPos.current.x - followerPos.current.x;
      const dy = cursorPos.current.y - followerPos.current.y;
      
      followerPos.current.x += dx * 0.12;
      followerPos.current.y += dy * 0.12;

      if (followerRef.current) {
        followerRef.current.style.transform = `translate(${followerPos.current.x}px, ${followerPos.current.y}px) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* SVG Filter for the Gooey Effect */}
      <svg style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}>
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix 
              in="blur" 
              mode="matrix" 
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10" 
              result="goo" 
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop"/>
          </filter>
        </defs>
      </svg>

      {/* Layer 1: Gooey Trail (Applied Filter) */}
      <div 
        className="fixed inset-0 pointer-events-none z-[9998] overflow-hidden md:block hidden"
        style={{ filter: 'url(#goo)' }}
      >
        {/* Trailing Blob (Gold Glow) - Solid color needed for filter visibility */}
        <div 
          ref={followerRef}
          className="absolute top-0 left-0 w-24 h-24 bg-gold-400 rounded-full opacity-80 transition-opacity duration-150"
          style={{ willChange: 'transform' }}
        />
      </div>

      {/* Layer 2: Sharp Main Cursor (No Filter) */}
      <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden md:block hidden">
        {/* Main Cursor (Deep Green Diamond) */}
        <div 
          ref={cursorRef}
          className="absolute top-0 left-0 w-6 h-6 bg-deepGreen-900 shadow-xl border-2 border-gold-400 transition-opacity duration-150"
          style={{ willChange: 'transform' }}
        />
      </div>
    </>
  );
};

export default BlobCursor;
