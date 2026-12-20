
import React, { useState, useEffect } from 'react';
import { Share2, X, Send, Copy, Check, Languages } from 'lucide-react';
import { PRODUCTION_URL } from '../../data/constants';
import { Language } from '../../data/locales';
import { useLanguage } from '../../contexts/LanguageContext';

export const ShareInviteModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
    const [name, setName] = useState('');
    const [inviteType, setInviteType] = useState('both');
    const [inviterName, setInviterName] = useState('');
    const [selectedLang, setSelectedLang] = useState<Language>('en');
    const [generatedLink, setGeneratedLink] = useState('');
    const [copied, setCopied] = useState(false);
    
    const { t, language } = useLanguage();
    const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            setName('');
            setInviterName('');
            setInviteType('both');
            setSelectedLang('en');
            setCopied(false);
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [isOpen]);

    // Update link whenever inputs change
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const baseUrl = PRODUCTION_URL;
            const params = new URLSearchParams();
            
            if (name.trim()) {
                const formattedName = name.trim().replace(/\s+/g, '_');
                params.set('to', formattedName);
            }
            if (inviteType !== 'both') params.set('inviteTo', inviteType);
            if (selectedLang !== 'en') params.set('lang', selectedLang);
            
            const queryString = params.toString();
            setGeneratedLink(queryString ? `${baseUrl}/?${queryString}` : baseUrl);
        }
    }, [name, inviteType, selectedLang]);

    const handleCopy = () => {
        navigator.clipboard.writeText(generatedLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleShareWhatsapp = () => {
        const guestGreeting = name.trim() ? `Assalamu Alaikum ${name.trim()},` : "Assalamu Alaikum,";
        const currentInviter = inviterName.trim() || "Suhaib & Shazia";
        
        let msgBody = `"In the name of Allah, the Most Gracious, the Most Merciful"

With hearts full of joy and gratitude, we invite you to celebrate the wedding of:

*Suhaib & Shazia*

Please honor us with your presence and prayers.`;

        // Slight localization for the message body if needed, but keeping it simple english for sharing is safer usually
        // unless explicitly requested to translate the Whatsapp body too. Sticking to English body with localized link.
        
        const message = `${guestGreeting}

${msgBody}

Warm Regards,
*${currentInviter}*

View your personalized invitation here:
${generatedLink}`;
        
        window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-deepGreen-900/90 backdrop-blur-sm" onClick={onClose} />
            
            <div className="relative w-full max-w-md bg-cream rounded-2xl shadow-2xl border border-gold-400/30 overflow-hidden animate-fade-in-up">
                <div className="bg-deepGreen-900 p-6 flex justify-between items-center border-b border-gold-400/20">
                    <div className="flex items-center gap-2">
                        <Share2 className="w-5 h-5 text-gold-400" />
                        <h3 className={`text-xl text-gold-100 ${fontClass}`}>{t('createInvitation')}</h3>
                    </div>
                    <button onClick={onClose} className="text-gold-200 hover:text-white transition">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-5 overflow-y-auto max-h-[70vh] custom-scrollbar">
                    <div>
                        <label className={`block text-xs font-bold text-deepGreen-900 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('guestNameLabel')}</label>
                        <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Janab Aziz Sulthan"
                            className="w-full bg-white border border-gray-200 rounded-lg p-3 text-deepGreen-900 focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 transition"
                        />
                    </div>

                    <div>
                        <label className={`block text-xs font-bold text-deepGreen-900 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('inviterLabel')}</label>
                        <input 
                            type="text" 
                            value={inviterName}
                            onChange={(e) => setInviterName(e.target.value)}
                            placeholder="Suhaib & Shazia"
                            className="w-full bg-white border border-gray-200 rounded-lg p-3 text-deepGreen-900 focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 transition"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={`block text-xs font-bold text-deepGreen-900 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('inviteToLabel')}</label>
                            <select 
                                value={inviteType}
                                onChange={(e) => setInviteType(e.target.value)}
                                className={`w-full bg-white border border-gray-200 rounded-lg p-3 text-deepGreen-900 focus:outline-none focus:border-gold-400 transition text-sm ${fontClass}`}
                            >
                                <option value="both">{t('inviteBoth')}</option>
                                <option value="nikah">{t('inviteNikah')}</option>
                                <option value="valima">{t('inviteValima')}</option>
                            </select>
                        </div>
                        <div>
                            <label className={`block text-xs font-bold text-deepGreen-900 uppercase tracking-wide mb-1.5 flex items-center gap-1 ${fontClass}`}>
                                <Languages className="w-3 h-3" /> {t('language')}
                            </label>
                            <select 
                                value={selectedLang}
                                onChange={(e) => setSelectedLang(e.target.value as Language)}
                                className={`w-full bg-white border border-gray-200 rounded-lg p-3 text-deepGreen-900 focus:outline-none focus:border-gold-400 transition text-sm ${fontClass}`}
                            >
                                <option value="en">{t('wlang_English')}</option>
                                <option value="ta">{t('wlang_Tamil')}</option>
                                <option value="ur">{t('wlang_Urdu')}</option>
                            </select>
                        </div>
                    </div>

                    <div className="bg-gold-50 p-4 rounded-lg border border-gold-400/20">
                        <p className={`text-[10px] text-gray-500 uppercase tracking-wider mb-2 ${fontClass}`}>{t('previewLink')}</p>
                        <div className="bg-white p-2 rounded border border-gray-200 text-xs text-gray-600 truncate font-mono select-all">
                            {generatedLink}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <button 
                            onClick={handleShareWhatsapp}
                            className={`flex items-center justify-center gap-2 bg-[#25D366] text-white py-3 rounded-xl text-xs uppercase tracking-wider hover:bg-[#128C7E] transition shadow-md ${fontClass}`}
                        >
                            <Send className="w-4 h-4" /> WhatsApp
                        </button>
                        <button 
                            onClick={handleCopy}
                            className={`flex items-center justify-center gap-2 bg-deepGreen-900 text-gold-100 py-3 rounded-xl text-xs uppercase tracking-wider hover:bg-deepGreen-800 transition shadow-md ${fontClass}`}
                        >
                            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            {copied ? t('signed') : t('copyText')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
