import React, { useEffect, useState } from 'react';
import { Sparkles, Globe2, ChevronRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { Language } from '../data/locales';

const WelcomeModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [recipientName, setRecipientName] = useState<string | null>(null);
  // Initialize with a valid random index (1-5) immediately to avoid 0-index lookup error
  const [msgIndex, setMsgIndex] = useState(() => Math.floor(Math.random() * 5) + 1);
  const [isVisible, setIsVisible] = useState(false);
  const [showLangSelection, setShowLangSelection] = useState(false);
  
  const { t, setLanguage, language } = useLanguage();
  
  const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';
  const isNative = language !== 'en';

  useEffect(() => {
    // 1. Check for Query Params
    const params = new URLSearchParams(window.location.search);
    const recipient = params.get('to') || params.get('guest') || params.get('recipient');
    const langParam = params.get('lang');
    
    // 2. Set Name
    if (recipient) {
        const formattedName = recipient
            .replace(/[_-]/g, ' ') 
            .replace(/\b\w/g, (char) => char.toUpperCase());
        setRecipientName(formattedName);
    }
    
    setIsOpen(true);

    // 4. Logic: If no lang param, show selection FIRST
    if (!langParam) {
        setShowLangSelection(true);
        setTimeout(() => setIsVisible(true), 50);
    } else {
        // If lang exists, proceed to welcome animation
        startWelcomeSequence();
    }
  }, []);

  const startWelcomeSequence = () => {
    setShowLangSelection(false);
    setTimeout(() => setIsVisible(true), 50);

    // Auto Close after 6 seconds
    const closeTimer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => setIsOpen(false), 1000); 
    }, 6000);

    return () => clearTimeout(closeTimer);
  };

  const selectLanguage = (lang: Language) => {
    setLanguage(lang);

    // Trigger Spotify iFrame EmbedController.play() directly inside this click gesture
    window.__weddingMusicRequested = true;
    window.dispatchEvent(new Event('wedding:play-music'));
    
    try {
        // Optional: Update URL without reload to persist sharing link if they copy it now
        // Wrapped in try-catch to prevent crashes in sandboxed/blob environments
        const url = new URL(window.location.href);
        url.searchParams.set('lang', lang);
        window.history.replaceState({}, '', url.toString());
    } catch (e) {
        console.warn("Could not update URL history (likely due to sandbox restrictions):", e);
    }

    // Fade out lang selection, then show welcome
    setIsVisible(false);
    setTimeout(() => {
        startWelcomeSequence();
    }, 500);
  };

  if (!isOpen) return null;

  return (
    <div 
        className={`
            fixed inset-0 z-[200] flex items-center justify-center
            transition-opacity duration-1000 ease-in-out
            ${isVisible ? 'opacity-100' : 'opacity-0'}
        `}
    >
        {/* Fullscreen Backdrop */}
        <div className="absolute inset-0 bg-cream" />
        
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5 pointer-events-none" 
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%234D1426' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
           }}>
        </div>

        {/* --- LANGUAGE SELECTION SCREEN --- */}
        {showLangSelection ? (
            <div className="relative z-10 w-full max-w-md px-6 flex flex-col items-center gap-8">
                 <div className="text-center animate-fade-in-up">
                    <Globe2 className="w-12 h-12 text-gold-400 mx-auto mb-4 animate-spin-slow" />
                    <h2 className="font-heading text-2xl text-deepGreen-900 mb-2">Welcome</h2>
                    <p className="font-serif italic text-gold-600">Please select your preferred language</p>
                 </div>

                 <div className="grid gap-4 w-full animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    <button 
                        onClick={() => selectLanguage('en')}
                        className="group flex items-center justify-between p-4 bg-white border border-gold-400/20 rounded-xl hover:border-gold-400 shadow-lg hover:shadow-xl transition-all"
                    >
                        <div className="flex items-center gap-4">
                            <span className="text-2xl">🇬🇧</span>
                            <div className="text-left">
                                <span className="block font-heading text-deepGreen-900 font-bold">English</span>
                                <span className="text-xs text-gray-400">Default</span>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gold-400 group-hover:translate-x-1 transition-transform" />
                    </button>

                    <button 
                        onClick={() => selectLanguage('ta')}
                        className="group flex items-center justify-between p-4 bg-white border border-gold-400/20 rounded-xl hover:border-gold-400 shadow-lg hover:shadow-xl transition-all"
                    >
                        <div className="flex items-center gap-4">
                            <span className="text-2xl">🇮🇳</span>
                            <div className="text-left">
                                <span className="block font-tamil text-deepGreen-900 font-bold text-lg">தமிழ்</span>
                                <span className="text-xs text-gray-400">Tamil</span>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gold-400 group-hover:translate-x-1 transition-transform" />
                    </button>

                    <button 
                        onClick={() => selectLanguage('ur')}
                        className="group flex items-center justify-between p-4 bg-white border border-gold-400/20 rounded-xl hover:border-gold-400 shadow-lg hover:shadow-xl transition-all"
                    >
                        <div className="flex items-center gap-4">
                            <span className="text-2xl">🇵🇰</span>
                            <div className="text-left">
                                <span className="block font-urdu text-deepGreen-900 font-bold text-lg pt-1">اردو</span>
                                <span className="text-xs text-gray-400">Urdu</span>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gold-400 group-hover:translate-x-1 transition-transform" />
                    </button>
                 </div>
            </div>
        ) : (
            /* --- WELCOME MESSAGE SCREEN --- */
            <div className="relative z-10 w-full h-[100dvh] flex flex-col items-center justify-between py-6 md:py-12 overflow-hidden">
                {/* Top Section */}
                <div className="flex flex-col items-center w-full px-4 shrink-0">
                    <div className="relative mb-4 md:mb-6">
                        <div className="absolute inset-0 bg-gold-400/20 blur-xl rounded-full animate-pulse-slow"></div>
                        <Sparkles className="w-8 h-8 md:w-12 md:h-12 text-gold-600 relative z-10 animate-spin-slow" />
                    </div>

                    <h2 
                        className={`${fontClass} text-deepGreen-900 ${isNative ? 'text-xs md:text-xl font-bold' : 'text-sm md:text-2xl'} tracking-[0.2em] uppercase text-center animate-fade-in-up opacity-0 leading-relaxed`} 
                        style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}
                    >
                        {t('welcomeTitle')}
                    </h2>

                    <div className="mt-2 md:mt-4 animate-fade-in-up opacity-0" style={{ animationDelay: '0.5s', animationFillMode: 'forwards' }}>
                        <p className={`${fontClass} italic text-gold-600 ${isNative ? 'text-xs md:text-base' : 'text-sm md:text-lg'}`}>{t('welcomeGreeting')}</p>
                    </div>
                </div>

                {/* Middle Section */}
                <div className="flex-1 flex flex-col items-center justify-center w-full px-4 max-w-4xl">
                    <h1 
                        className={`${isNative ? fontClass + ' font-bold' : 'font-script'} ${isNative ? 'text-4xl sm:text-5xl md:text-7xl leading-normal' : 'text-5xl sm:text-6xl md:text-8xl'} text-gold-500 mb-6 md:mb-10 drop-shadow-sm animate-fade-in-up opacity-0 text-center w-full break-words py-2`} 
                        style={{ animationDelay: '0.8s', animationFillMode: 'forwards' }}
                    >
                        {recipientName || t('honoredGuest')}
                    </h1>

                    <p 
                        className={`${fontClass} text-deepGreen-800 ${isNative ? 'text-sm md:text-xl leading-loose' : 'text-base md:text-2xl font-light leading-relaxed'} text-center max-w-xl animate-fade-in-up opacity-0 px-2`} 
                        style={{ animationDelay: '1.2s', animationFillMode: 'forwards' }}
                    >
                        "{t(`welcomeMsg${msgIndex}` as any)}"
                    </p>
                </div>

                {/* Footer Section */}
                <div 
                    className="flex flex-col items-center w-full px-4 shrink-0 animate-fade-in-up opacity-0 mt-4" 
                    style={{ animationDelay: '1.6s', animationFillMode: 'forwards' }}
                >
                    <div className="w-24 h-px bg-gold-400/30 mb-4"></div>
                    <p className={`${fontClass} text-[10px] md:text-xs uppercase tracking-[0.3em] text-gold-600 mb-2`}>{t('withLove')}</p>
                    <span className="font-heading text-lg md:text-3xl text-deepGreen-900 tracking-wider">RSQSI Family</span>
                    <span className="text-deepGreen-700/60 text-[10px] mt-2 font-mono uppercase tracking-widest text-center leading-relaxed px-2">Rashad | Shabnam | Qubaib | Anjummunissa | Ayzal | Suhaib | Imran</span>
                </div>
            </div>
        )}
        
    </div>
  );
};

export default WelcomeModal;