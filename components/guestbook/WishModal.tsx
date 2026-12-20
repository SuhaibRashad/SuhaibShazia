
import React, { useEffect } from 'react';
import { Quote, X, Loader, StopCircle, Volume2, Heart } from 'lucide-react';
import { Wish } from '../AIGuestBook';
import { useLanguage } from '../../contexts/LanguageContext';

export const WishModal: React.FC<{ 
    wish: Wish | null; 
    onClose: () => void;
    onLike: (wish: Wish) => void;
    getGradient: (name: string) => string;
    activeAudioId: number | string | null;
    loadingAudioId: number | string | null;
    onPlayAudio: (text: string, id: number | string, name: string, relationship: string) => void;
}> = ({ wish, onClose, onLike, getGradient, activeAudioId, loadingAudioId, onPlayAudio }) => {
    const { language } = useLanguage();
    const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';

    useEffect(() => {
        if (wish) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = 'unset';
        return () => { document.body.style.overflow = 'unset'; };
    }, [wish]);

    if (!wish) return null;

    const isPlaying = activeAudioId === wish.id;
    const isLoading = loadingAudioId === wish.id;

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/90 backdrop-blur-md animate-fade-in"
                onClick={onClose}
            />
            
            {/* Modal Content - Cinematic Style */}
            <div className="relative w-full max-w-lg bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-deepGreen-800 via-deepGreen-900 to-black border border-gold-400/30 rounded-3xl shadow-2xl p-8 animate-fade-in-up flex flex-col gap-6 overflow-hidden">
                
                {/* Decorative Background Elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-gold-400/10 rounded-bl-full pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-gold-400/5 rounded-tr-full pointer-events-none"></div>

                {/* Close Button */}
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 text-gold-400/50 hover:text-white bg-black/20 hover:bg-black/40 rounded-full transition z-20"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Profile Header */}
                <div className="flex flex-col items-center text-center relative z-10">
                     <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${getGradient(wish.name)} flex items-center justify-center text-white font-heading font-bold text-3xl shadow-[0_0_20px_rgba(223,194,125,0.3)] border-4 border-deepGreen-900 ring-1 ring-gold-400 mb-4`}>
                        {wish.name.charAt(0).toUpperCase()}
                    </div>
                    <h3 className={`${fontClass} text-2xl md:text-3xl text-gold-100 mb-1`}>{wish.name}</h3>
                    <div className="inline-block px-3 py-1 bg-gold-400/10 rounded-full border border-gold-400/20">
                        <span className="font-mono text-gold-400 text-xs tracking-wider uppercase">{wish.relationship}</span>
                    </div>
                </div>

                {/* Quote Area */}
                <div className="relative z-10 my-2">
                    <Quote className="absolute -top-4 -left-2 w-8 h-8 text-gold-400/20 rotate-180" />
                    
                    <div className="max-h-[40vh] overflow-y-auto custom-scrollbar px-4 py-2 text-center">
                        <p className="font-sans text-lg md:text-xl text-gray-100 leading-relaxed font-light">
                            {wish.message}
                        </p>
                    </div>
                    
                    <Quote className="absolute -bottom-4 -right-2 w-8 h-8 text-gold-400/20" />
                </div>

                {/* Divider */}
                <div className="w-full h-px bg-gradient-to-r from-transparent via-gold-400/30 to-transparent"></div>

                {/* Footer Controls */}
                <div className="flex justify-center items-center gap-4 relative z-10">
                    <button
                        onClick={() => onPlayAudio(wish.message, wish.id, wish.name, wish.relationship)}
                        disabled={isLoading}
                        className={`
                            flex items-center gap-2 px-6 py-3 rounded-full transition border font-mono text-xs uppercase tracking-wider
                            ${isPlaying 
                                ? 'bg-gold-400 text-deepGreen-900 border-gold-400 hover:bg-gold-300 shadow-[0_0_15px_rgba(223,194,125,0.4)]' 
                                : 'bg-white/5 text-gold-100 border-gold-400/30 hover:bg-gold-400/10 hover:border-gold-400'
                            }
                        `}
                    >
                        {isLoading ? (
                            <Loader className="w-4 h-4 animate-spin" />
                        ) : isPlaying ? (
                            <StopCircle className="w-4 h-4 fill-current" />
                        ) : (
                            <Volume2 className="w-4 h-4" />
                        )}
                        {isPlaying ? 'Stop' : 'Listen'}
                    </button>

                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            onLike(wish);
                        }}
                        className="flex items-center gap-2 px-6 py-3 bg-black/40 rounded-full hover:bg-black/60 transition border border-gold-400/20 hover:border-red-500/50 group"
                    >
                        <Heart className="w-4 h-4 text-gray-400 group-hover:text-red-500 group-hover:fill-red-500 transition duration-300" />
                        <span className="text-gray-300 font-mono text-xs group-hover:text-white">{wish.likes}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};
