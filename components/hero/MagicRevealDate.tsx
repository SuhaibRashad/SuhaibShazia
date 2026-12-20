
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
    const speed = Math.random() * 2;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed - 1;
    this.life = 1.0;
    this.size = Math.random() * 3 + 1;
    const colors = ['#DFC27D', '#FAF4E4', '#FFFFFF', '#F2E4C1'];
    this.color = colors[Math.floor(Math.random() * colors.length)];
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= 0.02;
    this.size *= 0.95;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.color;
    ctx.globalAlpha = this.life;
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
  const lastPos = useRef<{x: number, y: number} | null>(null);
  
  const interactionCount = useRef(0);
  const hasFiredConfetti = useRef(false);
  
  const { t, language } = useLanguage();

  useEffect(() => {
    // Check localStorage on mount
    if (typeof window !== 'undefined' && localStorage.getItem('dateRevealed') === 'true') {
        setIsRevealed(true);
        hasFiredConfetti.current = true; // Prevent confetti on reload
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const coverCanvas = coverCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!container || !coverCanvas || !fxCanvas) return;

    // We use a redraw function to update text when language changes
    const drawCover = () => {
        const width = container.offsetWidth;
        const height = container.offsetHeight;
        const dpr = window.devicePixelRatio || 1;
        const coverCtx = coverCanvas.getContext('2d');

        if (coverCtx) {
            // Check if already revealed before drawing cover
            if (localStorage.getItem('dateRevealed') === 'true') {
                 coverCtx.clearRect(0, 0, width * dpr, height * dpr);
            } else {
                coverCtx.save();
                coverCtx.scale(dpr, dpr);
                const gradient = coverCtx.createLinearGradient(0, 0, width, height);
                gradient.addColorStop(0, '#B3934B');
                gradient.addColorStop(0.2, '#F2E4C1');
                gradient.addColorStop(0.4, '#DFC27D');
                gradient.addColorStop(0.6, '#FAF4E4');
                gradient.addColorStop(0.8, '#DFC27D');
                gradient.addColorStop(1, '#B3934B');
                
                coverCtx.fillStyle = gradient;
                coverCtx.fillRect(0, 0, width, height);
                
                for(let i=0; i<500; i++) {
                    coverCtx.fillStyle = Math.random() > 0.5 ? '#FFF' : '#755D28';
                    coverCtx.globalAlpha = 0.3;
                    coverCtx.fillRect(Math.random() * width, Math.random() * height, 1, 1);
                }
                coverCtx.globalAlpha = 1.0;

                // Font selection based on language
                const fontName = language === 'ur' ? '"Noto Nastaliq Urdu"' : language === 'ta' ? '"Noto Sans Tamil"' : '"Cinzel"';
                coverCtx.font = `bold 16px ${fontName}, serif`;
                
                coverCtx.fillStyle = '#2D0915';
                coverCtx.textAlign = 'center';
                coverCtx.textBaseline = 'middle';
                coverCtx.shadowColor = 'rgba(255,255,255,0.5)';
                coverCtx.shadowBlur = 4;
                coverCtx.fillText(t('swipeReveal'), width/2, height/2);
                coverCtx.shadowBlur = 0;
                coverCtx.restore();
            }
        }
    };

    const resizeObserver = new ResizeObserver(() => {
        const width = container.offsetWidth;
        const height = container.offsetHeight;
        const dpr = window.devicePixelRatio || 1;

        coverCanvas.width = width * dpr;
        coverCanvas.height = height * dpr;
        coverCanvas.style.width = `${width}px`;
        coverCanvas.style.height = `${height}px`;
        
        fxCanvas.width = width * dpr;
        fxCanvas.height = height * dpr;
        fxCanvas.style.width = `${width}px`;
        fxCanvas.style.height = `${height}px`;

        drawCover();
        
        const fxCtx = fxCanvas.getContext('2d');
        if (fxCtx) fxCtx.scale(dpr, dpr);
    });

    resizeObserver.observe(container);
    
    // Explicitly call drawCover when language changes to update text
    drawCover();

    const animate = () => {
      const fxCtx = fxCanvas.getContext('2d');
      if (!fxCtx) return;
      const width = container.offsetWidth * (window.devicePixelRatio || 1);
      const height = container.offsetHeight * (window.devicePixelRatio || 1);
      
      fxCtx.clearRect(0, 0, width, height);
      
      for (let i = particles.current.length - 1; i >= 0; i--) {
        const p = particles.current[i];
        p.update();
        p.draw(fxCtx);
        if (p.life <= 0) {
          particles.current.splice(i, 1);
        }
      }
      animationFrameId.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
        resizeObserver.disconnect();
        cancelAnimationFrame(animationFrameId.current);
    }
  }, [language]); // Add language dependency

  const triggerConfetti = () => {
    if (window.confetti && !hasFiredConfetti.current) {
        hasFiredConfetti.current = true;
        const duration = 3000;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };
        const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

        const interval: any = setInterval(function() {
        const timeLeft = Date.now() + duration - Date.now(); 

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        window.confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        window.confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);
    }
  };

  const checkRevealPercentage = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      try {
          // Use Math.floor to ensure integer dimensions for image data retrieval
          const w = Math.floor(width);
          const h = Math.floor(height);
          
          if (w <= 0 || h <= 0) return;

          const imageData = ctx.getImageData(0, 0, w, h);
          const data = imageData.data;
          let transparentPixels = 0;
          
          // Optimization: Check every 64th pixel
          for (let i = 3; i < data.length; i += 64) {
              if (data[i] === 0) {
                  transparentPixels++;
              }
          }
          const totalPixelsChecked = data.length / 64;
          const percentage = transparentPixels / totalPixelsChecked;
          
          if (percentage > 0.5) { 
             if (!hasFiredConfetti.current) {
                 triggerConfetti();
                 ctx.clearRect(0, 0, w, h);
                 localStorage.setItem('dateRevealed', 'true'); // Save state
             }
          }
      } catch (e) {
          console.warn("Scratch effect check failed:", e);
      }
  };

  const handleInteraction = (clientX: number, clientY: number) => {
    // If already revealed (persisted), skip interaction
    if (localStorage.getItem('dateRevealed') === 'true') return;

    const container = containerRef.current;
    const coverCanvas = coverCanvasRef.current;
    if (!container || !coverCanvas) return;

    try {
        const rect = container.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        const ctx = coverCanvas.getContext('2d');
        if (ctx) {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(x, y, 30, 0, Math.PI * 2);
            ctx.fill();
            
            const speed = lastPos.current ? Math.hypot(x - lastPos.current.x, y - lastPos.current.y) : 1;
            const count = Math.min(8, Math.ceil(speed));
            
            for(let i=0; i<count; i++) {
                particles.current.push(new Particle(x, y));
            }
            
            lastPos.current = {x, y};

            interactionCount.current++;
            // Check percentage periodically to avoid lag
            if (interactionCount.current % 15 === 0 && !hasFiredConfetti.current) {
                const width = coverCanvas.width;
                const height = coverCanvas.height;
                checkRevealPercentage(ctx, width, height);
            }
        }
        
        if (!isRevealed) setIsRevealed(true);
    } catch (e) {
        // Safe fail for interaction
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${x}px, ${y}px) translate(-10%, -10%)`; 
        cursorRef.current.style.opacity = '1';
    }
    
    handleInteraction(e.clientX, e.clientY);
  };

  const handleMouseLeave = () => {
      if (cursorRef.current) {
          cursorRef.current.style.opacity = '0';
      }
      lastPos.current = null;
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    const container = containerRef.current;
    if (!container) return;
    
    const rect = container.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${x}px, ${y}px) translate(-10%, -10%)`;
        cursorRef.current.style.opacity = '1';
    }

    handleInteraction(touch.clientX, touch.clientY);
  };

  return (
    <div 
      ref={containerRef}
      className="relative inline-block overflow-hidden rounded-lg cursor-none select-none shadow-2xl group border-4 border-gold-400/30"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleMouseLeave}
    >
        <div ref={cursorRef} 
             className="absolute top-0 left-0 z-50 text-5xl pointer-events-none opacity-0 transition-opacity duration-100 will-change-transform"
        >
             🪄
        </div>

        <div className="font-serif text-3xl md:text-5xl px-8 py-10 bg-white/95 min-w-[300px] md:min-w-[450px] flex items-center justify-center">
            <span className={`
                bg-clip-text text-transparent bg-gradient-to-r from-deepGreen-900 via-gold-600 to-deepGreen-900 
                bg-[length:200%_auto] font-bold tracking-widest
                ${isRevealed ? 'animate-shimmer animate-pulse-gold' : 'text-deepGreen-900'}
            `}>
                December 25, 2026
            </span>
        </div>

        <canvas ref={coverCanvasRef} className="absolute inset-0 z-10 touch-none" />
        <canvas ref={fxCanvasRef} className="absolute inset-0 z-20 pointer-events-none" />
    </div>
  );
};
