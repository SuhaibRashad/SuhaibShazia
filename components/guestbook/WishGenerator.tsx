
import React from 'react';
import { PenTool, User, Users2, Heart, AlertCircle, Loader, Lightbulb, Sparkles, Edit3 } from 'lucide-react';
import { WishTone, WishLanguage, WishLength } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

interface WishGeneratorProps {
    guestName: string;
    setGuestName: (val: string) => void;
    relationship: string;
    setRelationship: (val: string) => void;
    side: 'groom' | 'bride' | '';
    setSide: (val: 'groom' | 'bride' | '') => void;
    includedNames: string;
    setIncludedNames: (val: string) => void;
    tone: WishTone;
    setTone: (val: WishTone) => void;
    wishLang: WishLanguage;
    setWishLang: (val: WishLanguage) => void;
    wishLength: WishLength;
    setWishLength: (val: WishLength) => void;
    error: string | null;
    isGenerating: boolean;
    loadingSuggestions: boolean;
    onGetIdeas: () => void;
    onManualWrite: () => void;
    onGenerate: () => void;
}

export const WishGenerator: React.FC<WishGeneratorProps> = ({
    guestName, setGuestName,
    relationship, setRelationship,
    side, setSide,
    includedNames, setIncludedNames,
    tone, setTone,
    wishLang, setWishLang,
    wishLength, setWishLength,
    error,
    isGenerating,
    loadingSuggestions,
    onGetIdeas,
    onManualWrite,
    onGenerate
}) => {
    const { t, language } = useLanguage();
    const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';

    return (
        <div className="bg-cream/5 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-gold-400/30 shadow-2xl animate-fade-in-up transition-all duration-300 w-full">
            <div className="flex items-center gap-3 mb-6 border-b border-gold-400/20 pb-4">
                <PenTool className="w-6 h-6 text-gold-400" />
                <h3 className={`${fontClass} text-2xl text-gold-100`}>{t('generateWish')}</h3>
            </div>

            <div className="space-y-4">
                {/* Inputs Stacked Vertically for Full Width */}
                <div className="space-y-4">
                    <div>
                        <label className={`block text-xs font-bold text-gold-400 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('yourName')}</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gold-600/50" />
                            <input 
                                type="text" 
                                value={guestName}
                                onChange={(e) => setGuestName(e.target.value)}
                                placeholder={t('namePlaceholder')}
                                className={`w-full bg-deepGreen-800/50 border border-gold-400/20 rounded-lg py-3 pl-10 pr-3 text-gold-100 focus:border-gold-400 focus:outline-none transition ${fontClass}`}
                            />
                        </div>
                    </div>
                    <div>
                        <label className={`block text-xs font-bold text-gold-400 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('relationship')}</label>
                        <div className="relative">
                            <Users2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gold-600/50" />
                            <input 
                                type="text" 
                                value={relationship}
                                onChange={(e) => setRelationship(e.target.value)}
                                placeholder={t('relationPlaceholder')}
                                className={`w-full bg-deepGreen-800/50 border border-gold-400/20 rounded-lg py-3 pl-10 pr-3 text-gold-100 focus:border-gold-400 focus:outline-none transition ${fontClass}`}
                            />
                        </div>
                    </div>
                </div>

                {/* Side Selection */}
                <div>
                        <label className={`block text-xs font-bold text-gold-400 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('whichSide')}</label>
                        <div className="flex gap-4">
                        <button 
                            onClick={() => setSide('groom')}
                            className={`flex-1 py-3 rounded-lg border transition-all duration-300 ${fontClass} ${side === 'groom' ? 'bg-gold-400 text-deepGreen-900 border-gold-400 font-bold' : 'bg-transparent text-gold-200/60 border-gold-400/20 hover:border-gold-400'}`}
                        >
                            {t('groomSide')}
                        </button>
                        <button 
                            onClick={() => setSide('bride')}
                            className={`flex-1 py-3 rounded-lg border transition-all duration-300 ${fontClass} ${side === 'bride' ? 'bg-gold-400 text-deepGreen-900 border-gold-400 font-bold' : 'bg-transparent text-gold-200/60 border-gold-400/20 hover:border-gold-400'}`}
                        >
                            {t('brideSide')}
                        </button>
                        </div>
                </div>

                {/* Included Names */}
                <div>
                    <label className={`block text-xs font-bold text-gold-400 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('includeNames')}</label>
                    <input 
                        type="text" 
                        value={includedNames}
                        onChange={(e) => setIncludedNames(e.target.value)}
                        placeholder={t('includeNamesPlaceholder')}
                        className={`w-full bg-deepGreen-800/50 border border-gold-400/20 rounded-lg p-3 text-gold-100 focus:border-gold-400 focus:outline-none transition text-sm ${fontClass}`}
                    />
                </div>

                {/* Options Grid */}
                <div className="grid grid-cols-3 gap-4">
                        <div>
                        <label className={`block text-xs font-bold text-gold-400 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('messageTone')}</label>
                        <select 
                            value={tone} 
                            onChange={(e) => setTone(e.target.value as WishTone)}
                            className={`w-full bg-deepGreen-800/50 border border-gold-400/20 rounded-lg p-2.5 text-gold-100 text-xs focus:border-gold-400 focus:outline-none ${fontClass}`}
                        >
                            {Object.values(WishTone).map(t => <option key={t} value={t}>{useLanguage().t(`tone_${t}` as any) || t}</option>)}
                        </select>
                        </div>
                        <div>
                        <label className={`block text-xs font-bold text-gold-400 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('language')}</label>
                        <select 
                            value={wishLang} 
                            onChange={(e) => setWishLang(e.target.value as WishLanguage)}
                            className={`w-full bg-deepGreen-800/50 border border-gold-400/20 rounded-lg p-2.5 text-gold-100 text-xs focus:border-gold-400 focus:outline-none ${fontClass}`}
                        >
                            {Object.values(WishLanguage).map(l => <option key={l} value={l}>{useLanguage().t(`wlang_${l}` as any) || l}</option>)}
                        </select>
                        </div>
                        <div>
                        <label className={`block text-xs font-bold text-gold-400 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('length')}</label>
                        <select 
                            value={wishLength} 
                            onChange={(e) => setWishLength(e.target.value as WishLength)}
                            className={`w-full bg-deepGreen-800/50 border border-gold-400/20 rounded-lg p-2.5 text-gold-100 text-xs focus:border-gold-400 focus:outline-none ${fontClass}`}
                        >
                            {Object.values(WishLength).map(l => <option key={l} value={l}>{useLanguage().t(`len_${l}` as any) || l}</option>)}
                        </select>
                        </div>
                </div>
                
                {/* Input Matters Message Block */}
                <div className="bg-gold-400/10 p-4 rounded-lg border border-gold-400/20 flex items-start gap-3 mt-4">
                    <Heart className="w-5 h-5 text-gold-400 flex-shrink-0 mt-0.5" />
                    <p className={`text-sm text-gold-100 italic ${fontClass}`}>
                        {t('inputMatters')}
                    </p>
                </div>

                {/* Inline Error */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 flex items-center gap-2 text-red-200 text-xs animate-fade-in">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </div>
                )}

                <div className="flex flex-col md:flex-row gap-4 pt-2">
                        <button 
                            onClick={onGetIdeas}
                            disabled={isGenerating || loadingSuggestions}
                            className={`flex-1 bg-transparent border border-gold-400 text-gold-400 py-3 rounded-lg font-bold hover:bg-gold-400 hover:text-deepGreen-900 transition flex items-center justify-center gap-2 text-sm md:text-base ${fontClass} disabled:opacity-50 min-h-[50px]`}
                        >
                            {loadingSuggestions ? <Loader className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4" />}
                            {t('getIdeas')}
                        </button>
                        
                        <button 
                            onClick={onManualWrite}
                            disabled={isGenerating || loadingSuggestions}
                            className={`flex-1 bg-transparent border border-gold-400/50 text-gold-200 py-3 rounded-lg font-bold hover:bg-gold-400/20 hover:text-white transition flex items-center justify-center gap-2 text-sm md:text-base ${fontClass} disabled:opacity-50 min-h-[50px]`}
                        >
                            <Edit3 className="w-4 h-4" />
                            {t('writeOwn')}
                        </button>

                        <button 
                            onClick={onGenerate}
                            disabled={isGenerating || loadingSuggestions}
                            className={`flex-[2] bg-gradient-to-r from-gold-400 to-gold-600 text-deepGreen-900 py-3 rounded-lg font-bold hover:shadow-[0_0_20px_rgba(223,194,125,0.4)] transition transform active:scale-95 flex items-center justify-center gap-2 text-sm md:text-base ${fontClass} disabled:opacity-50 min-h-[50px]`}
                        >
                            {isGenerating ? (
                                <>
                                    <Loader className="w-5 h-5 animate-spin" />
                                    {t('consultingStars')}
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-5 h-5" />
                                    {t('generateWish')}
                                </>
                            )}
                        </button>
                </div>
            </div>
        </div>
    );
};
