
import React from 'react';
import { Lightbulb, Edit3, CheckCircle2, Volume2, Loader } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface WishEditorProps {
    generatedWish: string;
    setGeneratedWish: (val: string) => void;
    suggestions: string[];
    isSaving: boolean;
    loadingAudioId: number | string | null;
    onSave: () => void;
    onEdit: () => void;
    onPlayAudio: (text: string) => void;
}

export const WishEditor: React.FC<WishEditorProps> = ({
    generatedWish,
    setGeneratedWish,
    suggestions,
    isSaving,
    loadingAudioId,
    onSave,
    onEdit,
    onPlayAudio
}) => {
    const { t, language } = useLanguage();
    const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';
    const messageFontClass = language === 'en' ? 'font-serif italic tracking-wide' : fontClass;

    if (!generatedWish && suggestions.length === 0) return null;

    return (
        <div className="flex flex-col gap-6 animate-fade-in-up">
            {/* Suggestions */}
             {suggestions.length > 0 && (
                <div>
                    <h4 className={`text-gold-400 text-xs uppercase tracking-widest mb-3 flex items-center gap-2 ${fontClass}`}>
                        <Lightbulb className="w-3 h-3" /> {t('inspiration')}
                    </h4>
                    <div className="grid gap-3">
                        {suggestions.map((idea, idx) => (
                            <div 
                                key={idx}
                                onClick={() => setGeneratedWish(idea)}
                                className="bg-white/5 border border-gold-400/10 rounded-xl p-3 cursor-pointer hover:bg-gold-400/10 hover:border-gold-400/40 transition group"
                            >
                                <p className="text-gray-300 text-sm italic line-clamp-2 group-hover:text-gold-100">"{idea}"</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Preview Card */}
            {generatedWish && (
                <div className="bg-cream rounded-2xl p-6 md:p-8 shadow-2xl border-l-4 border-gold-400 relative group animate-fade-in">
                    <p className={`text-deepGreen-900 text-lg md:text-xl leading-loose ${messageFontClass}`}>
                        "{generatedWish}"
                    </p>
                    
                    <div className="flex flex-wrap items-center gap-4 mt-6 pt-4 border-t border-gray-200/50">
                        <button 
                            onClick={onEdit}
                            className={`flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gold-100 text-deepGreen-900 rounded-full text-xs font-bold uppercase tracking-wider transition ${fontClass}`}
                        >
                            <Edit3 className="w-4 h-4" /> Edit
                        </button>

                         <button 
                            onClick={() => onPlayAudio(generatedWish)}
                            disabled={loadingAudioId === 'preview'}
                            className="p-2 text-deepGreen-900/40 hover:text-gold-600 rounded-full transition"
                            title={t('readAloud')}
                        >
                            {loadingAudioId === 'preview' ? <Loader className="w-5 h-5 animate-spin" /> : <Volume2 className="w-5 h-5" />}
                        </button>

                        <div className="flex-1"></div>

                        <button 
                            onClick={onSave}
                            disabled={isSaving}
                            className={`px-6 py-2 bg-deepGreen-900 text-gold-100 rounded-full font-bold uppercase tracking-wider hover:bg-deepGreen-800 transition shadow-lg flex items-center gap-2 ${fontClass} disabled:opacity-50`}
                        >
                            {isSaving ? <Loader className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                            {isSaving ? t('signing') : t('signGuestbook')}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
