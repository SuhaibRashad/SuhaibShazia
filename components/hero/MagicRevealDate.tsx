
import React, { useRef, useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

// Declare global confetti
declare global {
  interface Window {
    confetti: any;
  }
}

class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: string;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 2 + 0.4;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed - 0.8;
    this.life = 1.0;
    this.size = Math.random() * 3 + 1;
    const colors = ['#DFC27D', '#FAF4E4', '#FFFFFF', '#F2E4C1'];
    this.color = colors[Math.floor(Math.random() * colors.length)];
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= 0.025;
    this.size *= 0.95;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.color;
    ctx.globalAlpha = Math.max(0, this.life);
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }
}

export const MagicRevealDate: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const coverCanvasRef = useRef<HTMLCanvasElement>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  const particles = useRef<Particle[]>([]);
  const animationFrameId = useRef<number>(0);
  const confettiIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const lastSizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  });

  const interactionCount = useRef(0);
  const hasStartedScratchingRef = useRef(false);
  const fullyRevealedRef = useRef(false);
  const hasFiredConfetti = useRef(false);

  const { t, language } = useLanguage();
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('dateRevealed') === 'true') {
      setIsRevealed(true);
      fullyRevealedRef.current = true;
      hasFiredConfetti.current = true;
    }

    return () => {
      if (confettiIntervalRef.current) {
        clearInterval(confettiIntervalRef.current);
        confettiIntervalRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const coverCanvas = coverCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!container || !coverCanvas || !fxCanvas) return;

    const getMetrics = () => {
      const rect = container.getBoundingClientRect();
      return {
        width: Math.max(1, Math.round(rect.width)),
        height: Math.max(1, Math.round(rect.height)),
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      };
    };

    const drawCover = (width: number, height: number, dpr: number) => {
      const coverCtx = coverCanvas.getContext('2d');
      if (!coverCtx) return;

      coverCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      coverCtx.globalCompositeOperation = 'source-over';
      coverCtx.clearRect(0, 0, width, height);

      if (fullyRevealedRef.current || localStorage.getItem('dateRevealed') === 'true') {
        fullyRevealedRef.current = true;
        return;
      }

      const gradient = coverCtx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#B3934B');
      gradient.addColorStop(0.2, '#F2E4C1');
      gradient.addColorStop(0.4, '#DFC27D');
      gradient.addColorStop(0.6, '#FAF4E4');
      gradient.addColorStop(0.8, '#DFC27D');
      gradient.addColorStop(1, '#B3934B');

      coverCtx.fillStyle = gradient;
      coverCtx.fillRect(0, 0, width, height);

      for (let i = 0; i < 450; i++) {
        coverCtx.fillStyle = Math.random() > 0.5 ? '#FFF' : '#755D28';
        coverCtx.globalAlpha = 0.28;
        coverCtx.fillRect(Math.random() * width, Math.random() * height, 1.5, 1.5);
      }
      coverCtx.globalAlpha = 1.0;

      const fontName =
        language === 'ur'
          ? '"Noto Nastaliq Urdu"'
          : language === 'ta'
          ? '"Noto Sans Tamil"'
          : '"Cinzel"';
      coverCtx.font = `bold 16px ${fontName}, serif`;
      coverCtx.fillStyle = '#2D0915';
      coverCtx.textAlign = 'center';
      coverCtx.textBaseline = 'middle';
      coverCtx.shadowColor = 'rgba(255,255,255,0.5)';
      coverCtx.shadowBlur = 4;
      coverCtx.fillText(tRef.current('swipeReveal'), width / 2, height / 2);
      coverCtx.shadowBlur = 0;
    };

    const setupCanvases = (forceRedraw: boolean) => {
      const { width, height, dpr } = getMetrics();
      const prev = lastSizeRef.current;
      const sizeChanged =
        width !== prev.width || height !== prev.height || dpr !== prev.dpr;

      if (sizeChanged) {
        lastSizeRef.current = { width, height, dpr };
        coverCanvas.width = width * dpr;
        coverCanvas.height = height * dpr;
        coverCanvas.style.width = `${width}px`;
        coverCanvas.style.height = `${height}px`;

        fxCanvas.width = width * dpr;
        fxCanvas.height = height * dpr;
        fxCanvas.style.width = `${width}px`;
        fxCanvas.style.height = `${height}px`;
      }

      if (forceRedraw || (sizeChanged && !hasStartedScratchingRef.current)) {
        drawCover(width, height, dpr);
      } else if (fullyRevealedRef.current) {
        const coverCtx = coverCanvas.getContext('2d');
        if (coverCtx) {
          coverCtx.setTransform(1, 0, 0, 1, 0, 0);
          coverCtx.clearRect(0, 0, coverCanvas.width, coverCanvas.height);
        }
      }
    };

    // Always redraw cover text when language changes (if not yet fully revealed)
    setupCanvases(!hasStartedScratchingRef.current);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!hasStartedScratchingRef.current && !fullyRevealedRef.current) {
          const { width, height, dpr } = lastSizeRef.current;
          if (width > 0 && height > 0) drawCover(width, height, dpr);
        }
      });
    }

    const resizeObserver = new ResizeObserver(() => {
      setupCanvases(false);
    });
    resizeObserver.observe(container);

    const animate = () => {
      const fxCtx = fxCanvas.getContext('2d');
      if (fxCtx) {
        const { width, height, dpr } = lastSizeRef.current;
        fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        fxCtx.clearRect(0, 0, width, height);

        for (let i = particles.current.length - 1; i >= 0; i--) {
          const p = particles.current[i];
          p.update();
          p.draw(fxCtx);
          if (p.life <= 0) {
            particles.current.splice(i, 1);
          }
        }
      }
      animationFrameId.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(animationFrameId.current);
    };
  }, [language]);

  const triggerConfetti = () => {
    if (window.confetti && !hasFiredConfetti.current) {
      hasFiredConfetti.current = true;
      const duration = 2600;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 999 };
      const randomInRange = (min: number, max: number) =>
        Math.random() * (max - min) + min;

      if (confettiIntervalRef.current) {
        clearInterval(confettiIntervalRef.current);
      }

      confettiIntervalRef.current = setInterval(() => {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) {
          if (confettiIntervalRef.current) {
            clearInterval(confettiIntervalRef.current);
            confettiIntervalRef.current = null;
          }
          return;
        }

        const particleCount = Math.max(8, Math.round(45 * (timeLeft / duration)));
        window.confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.1, 0.35), y: Math.random() * 0.4 },
        });
        window.confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.65, 0.9), y: Math.random() * 0.4 },
        });
      }, 250);
    }
  };

  const checkRevealPercentage = (ctx: CanvasRenderingContext2D) => {
    const coverCanvas = coverCanvasRef.current;
    if (!coverCanvas || fullyRevealedRef.current) return;

    try {
      const w = Math.floor(coverCanvas.width);
      const h = Math.floor(coverCanvas.height);
      if (w <= 0 || h <= 0) return;

      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;
      let transparentPixels = 0;
      let totalSampled = 0;

      // Sample every 16th pixel (stride 64 bytes)
      for (let i = 3; i < data.length; i += 64) {
        totalSampled++;
        if (data[i] < 128) {
          transparentPixels++;
        }
      }

      if (totalSampled > 0 && transparentPixels / totalSampled > 0.42) {
        fullyRevealedRef.current = true;
        setIsRevealed(true);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.restore();
        localStorage.setItem('dateRevealed', 'true');
        triggerConfetti();
      }
    } catch (e) {
      console.warn('Scratch effect check failed:', e);
    }
  };

  const updateWandPosition = (x: number, y: number, visible: boolean) => {
    if (!cursorRef.current) return;
    if (visible) {
      // Position the top-left star tip of the 🪄 emoji directly on the cursor point
      cursorRef.current.style.transform = `translate(${x}px, ${y}px) translate(-18%, -18%)`;
      cursorRef.current.style.opacity = '1';
    } else {
      cursorRef.current.style.opacity = '0';
    }
  };

  const handleInteraction = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    const coverCanvas = coverCanvasRef.current;
    if (!container || !coverCanvas) return;

    const rect = container.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    updateWandPosition(x, y, true);

    if (fullyRevealedRef.current) return;

    try {
      const dpr = lastSizeRef.current.dpr || 1;
      const ctx = coverCanvas.getContext('2d');
      if (ctx) {
        hasStartedScratchingRef.current = true;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'destination-out';

        if (lastPos.current) {
          // Smooth continuous stroke for fast swipes
          ctx.lineWidth = 56;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(lastPos.current.x, lastPos.current.y);
          ctx.lineTo(x, y);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(x, y, 28, 0, Math.PI * 2);
          ctx.fill();
        }

        const speed = lastPos.current
          ? Math.hypot(x - lastPos.current.x, y - lastPos.current.y)
          : 4;
        const count = Math.min(8, Math.max(2, Math.ceil(speed / 2)));
        for (let i = 0; i < count; i++) {
          particles.current.push(new Particle(x, y));
        }

        lastPos.current = { x, y };

        interactionCount.current++;
        if (interactionCount.current % 8 === 0) {
          checkRevealPercentage(ctx);
        }
      }

      if (!isRevealed) setIsRevealed(true);
    } catch {
      // Ignore transient canvas errors
    }
  };

  const handleEndInteraction = () => {
    updateWandPosition(0, 0, false);
    if (lastPos.current && !fullyRevealedRef.current) {
      const ctx = coverCanvasRef.current?.getContext('2d');
      if (ctx) checkRevealPercentage(ctx);
    }
    lastPos.current = null;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    handleInteraction(e.clientX, e.clientY);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    lastPos.current = null;
    handleInteraction(e.clientX, e.clientY);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    lastPos.current = null;
    handleInteraction(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    handleInteraction(touch.clientX, touch.clientY);
  };

  return (
    <div
      ref={containerRef}
      data-magic-wand="true"
      className="relative inline-block rounded-lg cursor-none select-none shadow-2xl group border-4 border-gold-400/30 touch-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleEndInteraction}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleEndInteraction}
      onTouchCancel={handleEndInteraction}
    >
      {/* Floating Magic Wand Cursor (outside overflow-hidden so wand isn't clipped at edges) */}
      <div
        ref={cursorRef}
        className="absolute top-0 left-0 z-50 text-4xl md:text-5xl pointer-events-none opacity-0 transition-opacity duration-100 will-change-transform drop-shadow-lg"
      >
        🪄
      </div>

      {/* Inner clipped frame */}
      <div className="relative overflow-hidden rounded-md">
        <div className="font-serif text-3xl md:text-5xl px-8 py-10 bg-white/95 min-w-[300px] md:min-w-[450px] flex items-center justify-center">
          <span
            className={`
              bg-clip-text text-transparent bg-gradient-to-r from-deepGreen-900 via-gold-600 to-deepGreen-900 
              bg-[length:200%_auto] font-bold tracking-widest
              ${isRevealed ? 'animate-shimmer animate-pulse-gold' : 'text-deepGreen-900'}
            `}
          >
            December 25, 2026
          </span>
        </div>

        <canvas
          ref={coverCanvasRef}
          className="absolute inset-0 z-10 touch-none"
        />
        <canvas
          ref={fxCanvasRef}
          className="absolute inset-0 z-20 pointer-events-none"
        />
      </div>
    </div>
  );
};
