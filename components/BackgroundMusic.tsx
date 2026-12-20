
import React, { useState, useEffect, useRef } from 'react';
import { Disc, X } from 'lucide-react';
import { CONFIG } from '../data/constants';

interface SpotifyEmbedController {
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  destroy?: () => void;
  addListener: (event: string, callback: (e: { data?: { isPaused?: boolean } }) => void) => void;
}

interface SpotifyIFrameAPI {
  createController: (
    element: HTMLElement,
    options: { width: string; height: string; uri: string },
    callback: (controller: SpotifyEmbedController) => void
  ) => void;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (IFrameAPI: SpotifyIFrameAPI) => void;
    __spotifyIFrameAPI?: SpotifyIFrameAPI;
    __weddingMusicRequested?: boolean;
  }
}

const SPOTIFY_IFRAME_API_URL = 'https://open.spotify.com/embed/iframe-api/v1';

const BackgroundMusic: React.FC = () => {
  const [isOpen, setIsOpen] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 768
  );
  const [isPlaying, setIsPlaying] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SpotifyEmbedController | null>(null);
  const isReadyRef = useRef(false);
  const pendingPlayRef = useRef(false);

  // Track ID from the user's Spotify link
  const trackId = CONFIG.SPOTIFY.BACKGROUND_TRACK_ID;

  useEffect(() => {
    let isMounted = true;

    const triggerPlay = () => {
      pendingPlayRef.current = true;
      window.__weddingMusicRequested = true;
      if (controllerRef.current && isReadyRef.current) {
        try {
          controllerRef.current.play();
          pendingPlayRef.current = false;
        } catch (err) {
          console.warn('Spotify playback trigger failed:', err);
        }
      }
    };

    const initController = (IFrameAPI: SpotifyIFrameAPI) => {
      if (!isMounted || !containerRef.current) return;
      window.__spotifyIFrameAPI = IFrameAPI;

      // Pass a dedicated non-React-managed child element since Spotify replaces it with an <iframe>
      const mountNode = document.createElement('div');
      containerRef.current.innerHTML = '';
      containerRef.current.appendChild(mountNode);

      const options = {
        width: '100%',
        height: '152',
        uri: `spotify:track:${trackId}`
      };

      IFrameAPI.createController(mountNode, options, (EmbedController) => {
        if (!isMounted) {
          EmbedController.destroy?.();
          return;
        }

        controllerRef.current = EmbedController;

        EmbedController.addListener('ready', () => {
          if (!isMounted) return;
          isReadyRef.current = true;
          if (pendingPlayRef.current || window.__weddingMusicRequested) {
            try {
              EmbedController.play();
              pendingPlayRef.current = false;
            } catch (err) {
              console.warn('Spotify ready playback failed:', err);
            }
          }
        });

        EmbedController.addListener('playback_update', (event) => {
          if (!isMounted) return;
          if (typeof event?.data?.isPaused === 'boolean') {
            setIsPlaying(!event.data.isPaused);
          }
        });
      });
    };

    window.addEventListener('wedding:play-music', triggerPlay);

    if (window.__spotifyIFrameAPI) {
      initController(window.__spotifyIFrameAPI);
    } else {
      const prevCallback = window.onSpotifyIframeApiReady;
      window.onSpotifyIframeApiReady = (IFrameAPI) => {
        window.__spotifyIFrameAPI = IFrameAPI;
        prevCallback?.(IFrameAPI);
        initController(IFrameAPI);
      };

      if (!document.getElementById('spotify-iframe-api')) {
        const script = document.createElement('script');
        script.id = 'spotify-iframe-api';
        script.src = SPOTIFY_IFRAME_API_URL;
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      isMounted = false;
      window.removeEventListener('wedding:play-music', triggerPlay);
      isReadyRef.current = false;
      controllerRef.current?.destroy?.();
      controllerRef.current = null;
    };
  }, [trackId]);

  return (
    <div className="fixed z-[100] flex gap-4 
      /* Mobile: Top Right, Button First (via column-reverse), Aligned End */
      top-4 right-4 flex-col-reverse items-end
      /* Desktop: Bottom Left, Player First (via column), Aligned Start */
      md:top-auto md:right-auto md:bottom-6 md:left-6 md:flex-col md:items-start
    ">
      
      {/* The Spotify Player Container (kept sized/mounted so the iFrame API initializes reliably) */}
      <div 
        className={`
          transition-all duration-300 ease-in-out overflow-hidden shadow-2xl rounded-xl border border-gold-400/30 bg-deepGreen-900 w-[280px] md:w-[300px] h-[152px]
          ${isOpen ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none fixed -left-[9999px] top-0'}
          /* Origin changes based on position: Top-Right for mobile, Bottom-Left for desktop */
          origin-top-right md:origin-bottom-left
        `}
        aria-hidden={!isOpen}
      >
        <div
          id="embed-iframe"
          ref={containerRef}
          className="w-full h-[152px]"
          style={{ borderRadius: '12px', overflow: 'hidden' }}
        />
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
                <div className={`absolute inset-0 rounded-full border border-gold-400/50 ${isPlaying ? 'animate-ping opacity-75' : 'opacity-40'}`}></div>
                <Disc className={`w-6 h-6 md:w-8 md:h-8 ${isPlaying ? 'animate-spin-slow' : ''}`} />
                
                {/* Tooltip hint - Only on desktop to avoid clutter on mobile */}
                <span className="hidden md:block absolute left-full ml-4 bg-white/90 text-deepGreen-900 px-3 py-1 rounded text-xs font-bold uppercase tracking-widest whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-sm">
                    {isPlaying ? 'Music Playing' : 'Play Music'}
                </span>
            </>
        )}
      </button>
    </div>
  );
};

export default BackgroundMusic;
