
import React from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Wish } from '../AIGuestBook';

interface WishesMarqueeProps {
    wishes: Wish[];
    onViewAll: () => void;
    onSelectWish: (wish: Wish) => void;
    getGradient: (name: string) => string;
}

export const WishesMarquee: React.FC<WishesMarqueeProps> = ({ wishes, onViewAll, onSelectWish, getGradient }) => {
    const { t, language } = useLanguage();
    const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';

    return (
        <div className="mt-20">
            <div className="flex justify-between items-end mb-6 px-4">
                <div>
                    <h3 className={`${fontClass} text-2xl text-gold-100`}>{t('guestbookTitle')}</h3>
                    <p className="text-gold-400/60 text-sm font-mono mt-1">Recent Blessings</p>
                </div>
                <button 
                    onClick={onViewAll}
                    className={`text-gold-400 hover:text-white transition flex items-center gap-2 text-sm uppercase tracking-widest ${fontClass}`}
                >
                    {t('viewAllWishes')} <ArrowRight className="w-4 h-4" />
                </button>
            </div>

            <div className="relative w-full overflow-hidden mask-linear-fade">
                <div className="flex gap-6 animate-marquee hover:pause whitespace-nowrap py-4">
                    {/* Render wishes twice for infinite loop effect */}
                    {[...wishes, ...wishes].map((wish, i) => (
                        <div 
                            key={`${wish.id}-${i}`}
                            onClick={() => onSelectWish(wish)}
                            className="inline-block w-[300px] md:w-[350px] bg-white/5 backdrop-blur-sm border border-gold-400/10 rounded-xl p-5 cursor-pointer hover:bg-white/10 hover:border-gold-400/30 transition-all hover:-translate-y-1 whitespace-normal"
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${getGradient(wish.name)} flex items-center justify-center text-white font-bold text-sm shadow-md border border-white/10`}>
                                    {wish.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h4 className="text-gold-100 font-bold text-sm truncate w-32 md:w-40 font-heading">{wish.name}</h4>
                                    <p className="text-gold-400/50 text-xs uppercase tracking-wider font-mono truncate w-32 md:w-40">{wish.relationship}</p>
                                </div>
                            </div>
                            {/* Use standard text styling to ensure visibility regardless of input language */}
                            <p className="text-gray-100 text-sm line-clamp-3 leading-relaxed font-sans">
                                {wish.message}
                            </p>
                            
                            <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
                                <span className="text-gold-400/40 text-[10px] uppercase tracking-widest font-mono">
                                    {new Date(wish.timestamp).toLocaleDateString()}
                                </span>
                                <div className="flex items-center gap-1 text-gold-400 text-xs font-mono bg-black/20 px-2 py-1 rounded-full">
                                    <Heart className="w-3 h-3 fill-current" /> {wish.likes}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
