
import React, { useEffect } from 'react';
import { MapPin, ExternalLink, X, Clock } from 'lucide-react';
import { MagicBentoGallery } from './GalleryComponents';
import { EVENT_ITINERARIES } from '../../data/eventData';
import { useLanguage } from '../../contexts/LanguageContext';

export const GalleryModal: React.FC<{ 
    isOpen: boolean; 
    onClose: () => void; 
    images: string[];
    title: string;
    hallName: string;
    mapUrl: string;
}> = ({ isOpen, onClose, images, title, hallName, mapUrl }) => {
    
    const { t, language } = useLanguage();
    const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop with Glow and Fade In */}
            <div 
                className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gold-400/20 via-deepGreen-900/95 to-deepGreen-950 backdrop-blur-md animate-fade-in transition-opacity duration-300"
                onClick={onClose}
            />
            
            <div className="relative w-full max-w-6xl max-h-[90vh] flex flex-col bg-cream rounded-[2rem] shadow-2xl overflow-hidden animate-fade-in-up border border-gold-400/30">
                <div className="p-6 md:p-8 border-b border-gold-400/10 bg-white/50 backdrop-blur-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
                     <div className="space-y-1">
                        <h2 className={`text-2xl md:text-3xl font-bold text-deepGreen-900 ${fontClass}`}>{title.includes('Nikah') ? t('nikahTitle') : t('valimaTitle')}</h2>
                        <div className="flex items-center gap-2 text-gold-600">
                            <MapPin className="w-5 h-5 flex-shrink-0" />
                            <span className="font-serif text-xl md:text-2xl text-deepGreen-800 italic">{hallName}</span>
                        </div>
                     </div>
                     
                     <div className="flex items-center gap-3">
                         <a 
                            href={mapUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className={`flex items-center gap-2 px-4 py-2 bg-deepGreen-900 text-gold-100 rounded-full text-xs uppercase hover:bg-gold-600 transition shadow-lg ${fontClass}`}
                         >
                            <ExternalLink className="w-4 h-4" /> {t('getDirections')}
                         </a>
                         <button 
                            onClick={onClose} 
                            className="p-3 bg-gray-100 rounded-full hover:bg-red-50 hover:text-red-500 transition shadow-sm"
                         >
                            <X className="w-6 h-6" />
                         </button>
                     </div>
                </div>
                
                <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar bg-cream/50">
                     {/* 1. Images Gallery */}
                     <MagicBentoGallery images={images} />
                     
                     {/* 2. Event Itinerary Schedule */}
                     <div className="mt-8 pt-8 border-t border-gold-400/20">
                        <h3 className={`text-2xl text-deepGreen-900 mb-6 flex items-center gap-3 ${fontClass}`}>
                            <Clock className="w-6 h-6 text-gold-600" /> 
                            {t('eventSchedule')}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {(EVENT_ITINERARIES[title] || []).map((item, idx) => (
                                <div key={idx} className="bg-white p-4 rounded-xl border border-gold-400/10 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow">
                                    <div className={`bg-deepGreen-900 text-gold-100 text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap shrink-0 mt-0.5 ${fontClass}`}>
                                        {item.time}
                                    </div>
                                    <div>
                                        <h4 className={`text-deepGreen-800 font-bold text-lg leading-tight mb-1 ${fontClass}`}>{t(item.activity as any) || item.activity}</h4>
                                        {item.description && <p className="font-serif text-gray-600 text-sm italic">{t(item.description as any) || item.description}</p>}
                                    </div>
                                </div>
                            ))}
                        </div>
                     </div>
                </div>
            </div>
        </div>
    );
};
