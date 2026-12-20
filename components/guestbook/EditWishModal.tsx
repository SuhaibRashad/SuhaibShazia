
import React, { useRef, useEffect } from 'react';
import { X, Copy, Volume2, Loader, CheckCircle2, PenTool } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface EditWishModalProps {
    isOpen: boolean;
    onClose: () => void;
    wishText: string;
    setWishText: (text: string) => void;
    onSave: () => void;
    isSaving: boolean;
    onPlayAudio: (text: string) => void;
    loadingAudioId: number | string | null;
}

export const EditWishModal: React.FC<EditWishModalProps> = ({
    isOpen, onClose, wishText, setWishText, onSave, isSaving, onPlayAudio, loadingAudioId
}) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const { t, language } = useLanguage();
    const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';
    // Use sans-serif for editing to ensure clarity, unless english then use serif
    const messageFontClass = language === 'en' ? 'font-serif' : 'font-sans';

    useEffect(() => {
        if (isOpen && textareaRef.current) {
            // Auto-resize
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(Math.max(textareaRef.current.scrollHeight, 300), 500)}px`;
        }
    }, [isOpen, wishText]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-deepGreen-900/95 backdrop-blur-md" onClick={onClose} />
            
            <div className="relative w-full max-w-2xl bg-[#FBF9F5] rounded-3xl shadow-2xl overflow-hidden animate-fade-in-up border border-gold-400/30 flex flex-col max-h-[90vh]">
                {/* Header mimicking a letter header */}
                <div className="bg-gold-50 p-6 border-b border-gold-400/20 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gold-400/20 flex items-center justify-center text-gold-600">
                            <PenTool className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className={`${fontClass} text-xl text-deepGreen-900`}>{t('writeOwn')}</h3>
                            <p className="text-xs text-gold-600/70 font-mono uppercase tracking-widest">{t('guestbookSubtext')}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full transition">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Paper-like Editor Area */}
                <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')] relative">
                    <div className="absolute top-0 left-8 bottom-0 w-px bg-red-300/30 pointer-events-none md:block hidden"></div>
                    
                    <textarea 
                        ref={textareaRef}
                        value={wishText}
                        onChange={(e) => setWishText(e.target.value)}
                        className={`w-full bg-transparent border-none p-2 text-deepGreen-900 text-lg md:text-xl ${messageFontClass} leading-loose focus:ring-0 resize-none placeholder-gray-300`}
                        placeholder={t('consultingStars')}
                        spellCheck={false}
                    />
                </div>

                {/* Footer Actions */}
                <div className="p-4 md:p-6 bg-white border-t border-gold-400/10 shrink-0 flex flex-wrap justify-between items-center gap-4">
                    <div className="flex gap-2">
                         <button 
                            onClick={() => navigator.clipboard.writeText(wishText)}
                            className="p-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gold-50 hover:border-gold-400/50 text-gray-500 hover:text-gold-600 transition"
                            title={t('copyText')}
                        >
                            <Copy className="w-5 h-5" />
                        </button>
                        <button 
                            onClick={() => onPlayAudio(wishText)}
                            disabled={!wishText}
                            className="p-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gold-50 hover:border-gold-400/50 text-gray-500 hover:text-gold-600 transition disabled:opacity-50"
                            title={t('readAloud')}
                        >
                             {loadingAudioId === 'preview' ? <Loader className="w-5 h-5 animate-spin" /> : <Volume2 className="w-5 h-5" />}
                        </button>
                    </div>

                    <button 
                        onClick={onSave}
                        disabled={!wishText || isSaving}
                        className={`px-8 py-3 bg-deepGreen-900 text-gold-100 rounded-xl font-bold uppercase tracking-wider hover:bg-deepGreen-800 transition shadow-lg hover:shadow-xl transform active:scale-95 flex items-center gap-2 ${fontClass} disabled:opacity-70 disabled:cursor-not-allowed`}
                    >
                        {isSaving ? <Loader className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                        {isSaving ? t('signing') : t('signGuestbook')}
                    </button>
                </div>
            </div>
        </div>
    );
};
