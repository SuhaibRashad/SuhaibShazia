
import React, { useState } from 'react';
import { Disc, X } from 'lucide-react';
import { CONFIG } from '../data/constants';

const BackgroundMusic: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  // Track ID from the user's link
  const trackId = CONFIG.SPOTIFY.BACKGROUND_TRACK_ID;

  return (
    <div className="fixed z-[100] flex gap-4 
      /* Mobile: Top Right, Button First (via column-reverse), Aligned End */
      top-4 right-4 flex-col-reverse items-end
      /* Desktop: Bottom Left, Player First (via column), Aligned Start */
      md:top-auto md:right-auto md:bottom-6 md:left-6 md:flex-col md:items-start
    ">
      
      {/* The Player Container */}
      <div 
        className={`
          transition-all duration-500 ease-in-out overflow-hidden shadow-2xl rounded-xl border border-gold-400/30 bg-deepGreen-900
          ${isOpen ? 'w-[280px] md:w-[300px] h-[152px] opacity-100 scale-100' : 'w-0 h-0 opacity-0 scale-50'}
          /* Origin changes based on position: Top-Right for mobile, Bottom-Left for desktop */
          origin-top-right md:origin-bottom-left
        `}
      >
        <iframe 
          style={{ borderRadius: '12px' }} 
          src={`https://open.spotify.com/embed/track/${trackId}#0:49?utm_source=generator&theme=0`}
          // src={`https://open.spotify.com/embed/track/${trackId}?utm_source=generator&theme=0`} 
          width="100%" 
          height="152" 
          frameBorder="0" 
          allowFullScreen 
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
          loading="lazy"
          title="Wedding Background Music"
        ></iframe>
      </div>

      {/* The Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`
          group relative flex items-center justify-center w-12 h-12 md:w-14 md:h-14 
          rounded-full bg-deepGreen-900 border-2 border-gold-400 text-gold-100 
          shadow-lg hover:scale-110 transition-transform duration-300
        `}
        aria-label="Toggle Background Music"
      >
        {isOpen ? (
            <X className="w-5 h-5 md:w-6 md:h-6" />
        ) : (
            <>
                <div className="absolute inset-0 rounded-full border border-gold-400/50 animate-ping opacity-75"></div>
                <Disc className="w-6 h-6 md:w-8 md:h-8 animate-spin-slow" />
                
                {/* Tooltip hint - Only on desktop to avoid clutter on mobile */}
                <span className="hidden md:block absolute left-full ml-4 bg-white/90 text-deepGreen-900 px-3 py-1 rounded text-xs font-bold uppercase tracking-widest whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-sm">
                    Play Music
                </span>
            </>
        )}
      </button>
    </div>
  );
};

export default BackgroundMusic;
