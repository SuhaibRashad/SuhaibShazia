import React, { useEffect } from 'react';
import { Map as MapIcon, Navigation, Castle, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export const MapModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    hallName: string;
    mapUrl: string;
    coordinates?: { lat: number; lng: number };
}> = ({ isOpen, onClose, hallName, mapUrl, coordinates }) => {
    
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

    // Standard Embed View
    // Using coordinates for precision if available
    const embedSrc = coordinates 
        ? `https://maps.google.com/maps?q=${coordinates.lat},${coordinates.lng}&t=&z=15&ie=UTF8&iwloc=&output=embed`
        : `https://maps.google.com/maps?q=${encodeURIComponent(hallName)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

    // Robust Navigation Link
    // Prefer the universal Google Maps Direction API if coordinates exist
    const navigationLink = coordinates 
        ? `https://www.google.com/maps/dir/?api=1&destination=${coordinates.lat},${coordinates.lng}&travelmode=driving`
        : mapUrl;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div 
                className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300"
                onClick={onClose}
            />
            <div className="relative w-full max-w-4xl bg-white rounded-3xl overflow-hidden shadow-2xl animate-fade-in-up flex flex-col md:flex-row h-[80vh] md:h-[600px]">
                
                {/* Sidebar (Desktop) / Top Info (Mobile) */}
                <div className="w-full md:w-1/3 bg-deepGreen-900 p-6 md:p-8 flex flex-col justify-between text-gold-100 relative overflow-hidden shrink-0 h-auto md:h-full">
                     {/* Decorative circle */}
                     <div className="absolute -top-10 -right-10 w-32 h-32 bg-gold-400/20 rounded-full blur-2xl"></div>

                     <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4 md:mb-6">
                             <div className="flex items-center gap-2 text-gold-400">
                                <MapIcon className="w-6 h-6" />
                                <span className={`text-xs uppercase tracking-widest ${fontClass}`}>Location</span>
                             </div>
                             {/* Mobile Close Button */}
                             <button onClick={onClose} className="md:hidden text-gold-200 hover:text-white">
                                <X className="w-5 h-5" />
                             </button>
                        </div>
                        
                        <h3 className={`text-2xl md:text-3xl mb-2 md:mb-4 text-white leading-tight ${fontClass}`}>{hallName}</h3>
                        <p className="font-serif text-gold-100/70 italic text-sm mb-6 hidden md:block">
                            We look forward to seeing you there.
                        </p>
                     </div>

                     <div className="relative z-10 space-y-3 mt-4 md:mt-0">
                        <a 
                            href={navigationLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center justify-center gap-2 w-full py-4 bg-gold-400 text-deepGreen-900 rounded-lg font-bold uppercase text-xs hover:bg-white transition shadow-lg group ${fontClass}`}
                        >
                            <Navigation className="w-4 h-4 group-hover:scale-110 transition-transform" /> {t('getDirections')}
                        </a>

                        <button 
                            onClick={onClose}
                            className={`hidden md:flex items-center justify-center gap-2 w-full py-3 border border-gold-400/30 text-gold-200 rounded-lg uppercase text-xs hover:bg-white/5 transition ${fontClass}`}
                        >
                            {t('closeMap')}
                        </button>
                     </div>
                </div>

                {/* Map Frame */}
                <div className="w-full md:w-2/3 flex-1 md:h-full bg-deepGreen-900 relative group overflow-hidden">
                    <iframe 
                        key={embedSrc}
                        width="100%" 
                        height="100%" 
                        frameBorder="0" 
                        scrolling="no" 
                        marginHeight={0} 
                        marginWidth={0} 
                        src={embedSrc}
                        className="w-full h-full opacity-90 transition-opacity duration-500"
                        // Custom styled map filter
                        style={{ filter: 'grayscale(20%) invert(90%) contrast(85%) brightness(85%) sepia(30%) hue-rotate(180deg)' }}
                        title={hallName}
                    ></iframe>
                    
                    {/* Inner Shadow / Overlay to blend edges */}
                    <div className="absolute inset-0 pointer-events-none bg-deepGreen-900/10 mix-blend-multiply"></div>

                    {/* Custom Palace Marker Overlay */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -mt-8 pointer-events-none flex flex-col items-center drop-shadow-2xl z-10">
                        <div className="relative">
                            <Castle className="w-12 h-12 text-gold-400 fill-deepGreen-900 drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]" />
                            {/* Pulsing ring */}
                            <div className="absolute inset-0 rounded-full border-2 border-gold-400/50 animate-ping opacity-75"></div>
                            {/* Glow */}
                            <div className="absolute inset-0 bg-gold-400/30 blur-xl rounded-full"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
};