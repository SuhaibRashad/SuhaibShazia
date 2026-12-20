
import React, { useState, useEffect } from 'react';
import { Search, X, Loader, StopCircle, Volume2, Heart, Sparkles } from 'lucide-react';
import { Wish } from '../AIGuestBook';
import { useLanguage } from '../../contexts/LanguageContext';

export const ViewAllModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    wishes: Wish[];
    onLike: (wish: Wish) => void;
    getGradient: (name: string) => string;
    activeAudioId: number | string | null;
    loadingAudioId: number | string | null;
    onPlayAudio: (text: string, id: number | string, name: string, relationship: string) => void;
}> = ({ isOpen, onClose, wishes, onLike, getGradient, activeAudioId, loadingAudioId, onPlayAudio }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const { t, language } = useLanguage();
    
    const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';

    useEffect(() => {
        if (isOpen) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = 'unset';
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen]);

    if (!isOpen) return null;

    const filteredWishes = wishes.filter(w => 
        w.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        w.message.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
             {/* Backdrop */}
             <div 
                className="absolute inset-0 bg-deepGreen-950/95 backdrop-blur-md animate-fade-in"
                onClick={onClose}
            />

            <div className="relative w-full max-w-7xl h-[90vh] bg-deepGreen-900 border border-gold-400/20 rounded-[2rem] shadow-2xl flex flex-col overflow-hidden animate-fade-in-up">
                
                {/* Header Section */}
                <div className="p-6 md:p-8 border-b border-gold-400/20 bg-deepGreen-800/80 backdrop-blur-md flex flex-col md:flex-row justify-between items-center gap-6 shrink-0 z-10">
                    <div className="flex items-center gap-3">
                        <div className="bg-gold-400/10 p-3 rounded-xl border border-gold-400/20">
                            <Sparkles className="w-6 h-6 text-gold-400" />
                        </div>
                        <div>
                            <h2 className={`${fontClass} text-2xl md:text-3xl text-gold-100`}>{t('guestbookTitle')}</h2>
                            <p className="font-mono text-xs text-gold-400/60 uppercase tracking-widest">{t('viewAllWishes')} ({filteredWishes.length})</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="relative flex-1 md:w-72 group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gold-400/50 group-hover:text-gold-400 transition" />
                            <input 
                                type="text" 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search guests..."
                                className={`w-full bg-black/20 border border-gold-400/10 rounded-full py-3 pl-10 pr-4 text-gold-100 placeholder-gold-400/20 focus:outline-none focus:border-gold-400/50 focus:bg-black/40 transition text-sm ${fontClass}`}
                            />
                        </div>
                        <button 
                            onClick={onClose}
                            className="p-3 bg-white/5 hover:bg-red-500/10 hover:text-red-400 rounded-full text-gray-400 transition border border-transparent hover:border-red-500/20"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Grid Content */}
                <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar bg-[url('https://www.transparenttextures.com/patterns/black-paper.png')]">
                    {filteredWishes.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gold-400/30">
                            <Search className="w-16 h-16 mb-4 opacity-50" />
                            <p className="font-heading text-xl">No wishes found</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredWishes.map((wish) => {
                                const isPlaying = activeAudioId === wish.id;
                                const isLoading = loadingAudioId === wish.id;
                                
                                return (
                                    <div key={wish.id} className="bg-deepGreen-800/40 backdrop-blur-sm border border-gold-400/10 rounded-2xl p-5 hover:border-gold-400/40 hover:bg-deepGreen-800/80 transition-all duration-300 hover:-translate-y-1 flex flex-col gap-4 shadow-lg group relative overflow-hidden">
                                         
                                         {/* Card Top Glow */}
                                         <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gold-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

                                         <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${getGradient(wish.name)} flex items-center justify-center text-white font-bold text-lg shadow-md ring-2 ring-deepGreen-900 group-hover:scale-110 transition-transform`}>
                                                {wish.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className={`${fontClass} text-gray-100 font-bold truncate text-sm group-hover:text-gold-200 transition`}>{wish.name}</h4>
                                                <span className="text-gold-400/50 text-xs font-mono uppercase tracking-wider">{wish.relationship}</span>
                                            </div>
                                        </div>

                                        <div className="h-px w-full bg-white/5 group-hover:bg-gold-400/20 transition"></div>

                                        {/* Message Body */}
                                        <p className="font-sans text-gray-300 text-sm leading-relaxed flex-1 min-h-[4rem] whitespace-pre-wrap line-clamp-4 group-hover:text-white transition-colors">
                                            "{wish.message}"
                                        </p>

                                        {/* Actions */}
                                        <div className="flex justify-between items-center pt-3 mt-auto">
                                            <button
                                                onClick={() => onPlayAudio(wish.message, wish.id, wish.name, wish.relationship)}
                                                disabled={isLoading}
                                                className={`
                                                    flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-full transition-colors border
                                                    ${isPlaying 
                                                        ? 'bg-gold-400 text-deepGreen-900 border-gold-400' 
                                                        : 'bg-transparent border-gold-400/20 text-gold-400/60 hover:text-gold-200 hover:border-gold-400/50'
                                                    }
                                                `}
                                            >
                                                {isLoading ? (
                                                    <Loader className="w-3 h-3 animate-spin" />
                                                ) : isPlaying ? (
                                                    <StopCircle className="w-3 h-3 fill-current" />
                                                ) : (
                                                    <Volume2 className="w-3 h-3" />
                                                )}
                                                {isPlaying ? 'Stop' : 'Read'}
                                            </button>

                                            <button 
                                                onClick={() => onLike(wish)}
                                                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-400 font-mono bg-black/20 px-3 py-1.5 rounded-full transition-colors group/vote hover:bg-black/40"
                                            >
                                                <Heart className="w-3 h-3 group-hover/vote:fill-current" />
                                                {wish.likes}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};
