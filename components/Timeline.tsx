import React, { useState, useEffect, useMemo } from 'react';
import { DetailedWeddingEvent } from '../types';
import { Calendar, MapPin, Clock, HeartHandshake, HouseHeart, Camera, Map as MapIcon, ArrowRight, Layers, Share2, Navigation } from 'lucide-react';
import { EVENT_ITINERARIES } from '../data/eventData';
import { PRODUCTION_URL, CONFIG } from '../data/constants';
import { LightRays } from './timeline/LightRays';
import { MagicBentoGallery } from './timeline/GalleryComponents';
import { GalleryModal } from './timeline/GalleryModal';
import { MapModal } from './timeline/MapModal';
import { ShareInviteModal } from './timeline/ShareInviteModal';
import { useLanguage } from '../contexts/LanguageContext';

const Timeline: React.FC = () => {
  const [selectedEvent, setSelectedEvent] = useState<DetailedWeddingEvent | null>(null);
  const [mapEvent, setMapEvent] = useState<DetailedWeddingEvent | null>(null);
  const [visibleItems, setVisibleItems] = useState<number[]>([]);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  
  const { t, language } = useLanguage();
  const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';
  const bodyFontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-body';

  // We re-create events array inside component to trigger re-render on language change if we were translating description
  const events: DetailedWeddingEvent[] = [
    {
      title: "Marriage Ceremony (Nikah)",
      displayTitle: t('nikahTitle'), // Localized Title
      date: "2026-12-25",
      displayDate: "Friday, December 25, 2026",
      time: "4:45 PM Onwards",
      location: CONFIG.LOCATIONS.NIKAH.CITY,
      hallName: CONFIG.LOCATIONS.NIKAH.HALL_NAME,
      mapUrl: CONFIG.LOCATIONS.NIKAH.MAP_URL,
      lat: CONFIG.LOCATIONS.NIKAH.LAT,
      lng: CONFIG.LOCATIONS.NIKAH.LNG,
      description: t('nikahDesc'),
      icon: 'ring',
      galleryImages: CONFIG.IMAGES.NIKAH_GALLERY
    },
    {
      title: "Valima Reception",
      displayTitle: t('valimaTitle'), // Localized Title
      date: "2026-12-27",
      displayDate: "Sunday, December 27, 2026",
      time: "12:30 PM Onwards",
      location: CONFIG.LOCATIONS.VALIMA.CITY,
      hallName: CONFIG.LOCATIONS.VALIMA.HALL_NAME,
      mapUrl: CONFIG.LOCATIONS.VALIMA.MAP_URL,
      lat: CONFIG.LOCATIONS.VALIMA.LAT,
      lng: CONFIG.LOCATIONS.VALIMA.LNG,
      description: t('valimaDesc'),
      icon: 'reception',
      galleryImages: CONFIG.IMAGES.VALIMA_GALLERY
    }
  ];
  
  // Logic to determine if we are in a specific invite view
  const inviteType = useMemo(() => {
    // Only access window in client context to avoid SSR issues if any
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const to = (params.get('inviteTo') || '').trim().toLowerCase();
    
    if (to === 'nikah' || to === 'nkkah') return 'nikah';
    if (to === 'valima') return 'valima';
    // 'both' or empty returns null to show the full list (default view)
    return null;
  }, []);

  const specificEvent = useMemo(() => {
    if (!inviteType) return null;
    const searchTitle = inviteType === 'nikah' ? "Marriage Ceremony (Nikah)" : "Valima Reception";
    return events.find(e => e.title === searchTitle) || null;
  }, [inviteType, language]); // added language dependency

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute('data-index'));
            setVisibleItems((prev) => Array.from(new Set([...prev, index])));
          }
        });
      },
      { threshold: 0.2 }
    );

    document.querySelectorAll('.timeline-item').forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [inviteType]); 

  const openGallery = (event: DetailedWeddingEvent) => {
    setSelectedEvent(event);
  };

  const closeGallery = () => {
    setSelectedEvent(null);
  };

  const openMap = (e: React.MouseEvent, event: DetailedWeddingEvent) => {
      e.stopPropagation();
      setMapEvent(event);
  }

  const closeMap = () => {
      setMapEvent(null);
  }

  const handleShareEvent = (e: React.MouseEvent, event: DetailedWeddingEvent) => {
      e.stopPropagation();
      const baseUrl = PRODUCTION_URL;
      const type = event.title.includes('Nikah') ? 'nikah' : 'valima';
      const url = `${baseUrl}/?inviteTo=${type}`;
      
      const shareTitle = `Invitation: ${event.title}`;
      const shareText = `Assalamu Alaikum,\n\nWe cordially invite you to the ${event.title} of Suhaib & Shazia.\n\nYour presence would mean the world to us.`;

      if (navigator.share) {
          navigator.share({
              title: shareTitle,
              text: shareText,
              url: url // By passing url here, we remove it from text to avoid duplication
          }).catch(console.error);
      } else {
          // Fallback to WhatsApp
          const whatsappText = `*Assalamu Alaikum*,%0A%0AWe cordially invite you to the *${event.title}* of *Suhaib & Shazia*.%0A%0AYour presence would mean the world to us.%0A%0A${encodeURIComponent(url)}`;
          window.open(`https://wa.me/?text=${whatsappText}`, '_blank');
      }
  };

  // --- Single Event Focus View ---
  if (specificEvent) {
    return (
        <section className="min-h-screen py-24 px-4 bg-deepGreen-900 relative overflow-hidden flex flex-col items-center justify-center" id="events">
            {/* Dot Grid Background */}
             <div className="absolute inset-0 z-0 opacity-20" 
                style={{
                    backgroundImage: `radial-gradient(#DFC27D 1.5px, transparent 1.5px)`,
                    backgroundSize: '30px 30px'
                }}
             />
             
             <div className="relative z-10 max-w-7xl w-full mx-auto animate-fade-in-up">
                 <div className="text-center mb-12">
                     <p className="font-heading text-gold-400 tracking-[0.3em] uppercase text-sm mb-4">You are cordially invited to</p>
                     <h2 className={`${fontClass} text-4xl md:text-6xl text-gold-100 mb-6`}>
                        {specificEvent.displayTitle || specificEvent.title}
                     </h2>
                     <div className="inline-flex items-center gap-2 px-6 py-2 bg-gold-400/10 border border-gold-400/30 rounded-full">
                         <Calendar className="w-5 h-5 text-gold-400" />
                         <span className="font-heading text-gold-200">{specificEvent.displayDate}</span>
                     </div>
                 </div>

                 <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                     {/* Left: Visual Gallery (Takes up 7 cols on desktop) */}
                     <div className="lg:col-span-7 h-[50vh] lg:h-[600px] bg-cream/5 rounded-3xl p-2 border border-gold-400/20 shadow-2xl backdrop-blur-sm cursor-pointer hover:border-gold-400/40 transition-all" onClick={() => openGallery(specificEvent)}>
                         <MagicBentoGallery images={specificEvent.galleryImages} />
                         <div className="mt-2 text-center md:hidden">
                            <span className={`text-xs text-gold-400/50 uppercase tracking-widest ${fontClass}`}>
                                {t('tapToView')}
                            </span>
                         </div>
                     </div>

                     {/* Right: Details & Actions (Takes up 5 cols on desktop) */}
                     <div className="lg:col-span-5 flex flex-col gap-6">
                         
                         {/* Location Card */}
                         <div className="bg-cream rounded-2xl p-6 shadow-xl border border-gold-400/30 relative overflow-hidden group">
                             <div className="absolute top-0 right-0 w-24 h-24 bg-gold-400/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                             
                             <div className="flex items-start justify-between mb-4 relative z-10">
                                 <div>
                                    <h3 className="font-heading text-deepGreen-900 text-xl font-bold">{specificEvent.hallName}</h3>
                                    <p className="text-deepGreen-800/70 font-serif italic text-sm mt-1">{specificEvent.location}</p>
                                 </div>
                                 <div className="w-10 h-10 bg-deepGreen-900 rounded-full flex items-center justify-center text-gold-400 shadow-md">
                                     <MapPin className="w-5 h-5" />
                                 </div>
                             </div>
                             
                             <button 
                                onClick={(e) => openMap(e, specificEvent)}
                                className={`w-full py-3 bg-deepGreen-900 text-gold-100 ${fontClass} text-xs uppercase tracking-widest rounded-lg hover:bg-gold-600 transition shadow-lg flex items-center justify-center gap-2`}
                             >
                                 <Navigation className="w-4 h-4" /> {t('getDirections')}
                             </button>
                         </div>

                         {/* Itinerary Stack */}
                         <div 
                            className="flex-1 bg-white/5 backdrop-blur-md rounded-2xl border border-gold-400/20 p-6 relative overflow-hidden cursor-pointer hover:bg-white/10 transition group min-h-[300px]"
                            onClick={() => openGallery(specificEvent)}
                         >
                             <h3 className="font-heading text-gold-100 text-lg mb-4 flex items-center gap-2">
                                 <Clock className="w-5 h-5 text-gold-400" /> {t('eventSchedule')}
                             </h3>
                             
                             <div className="space-y-3 relative z-10">
                                 {(EVENT_ITINERARIES[specificEvent.title] || []).slice(0, 4).map((item, idx) => (
                                     <div key={idx} className="bg-cream p-3 rounded-lg border border-gold-400/10 shadow-sm flex items-center gap-3 transform translate-x-0 transition hover:translate-x-1">
                                         <span className="bg-deepGreen-900 text-gold-100 text-[10px] px-2 py-1 rounded font-heading">{item.time}</span>
                                         <span className={`${bodyFontClass} text-deepGreen-900 font-bold text-sm truncate`}>{t(item.activity as any) || item.activity}</span>
                                     </div>
                                 ))}
                                 {(EVENT_ITINERARIES[specificEvent.title] || []).length > 4 && (
                                     <div className="text-center pt-2">
                                         <span className="text-gold-400 text-xs uppercase tracking-widest group-hover:text-gold-200 transition">{t('viewFullItinerary')}</span>
                                     </div>
                                 )}
                             </div>
                             
                             {/* Floating decorative Icon */}
                             <Layers className="absolute bottom-4 right-4 w-12 h-12 text-gold-400/10 group-hover:text-gold-400/20 transition-colors pointer-events-none" />
                         </div>

                     </div>
                 </div>
             </div>

             {/* Modals reuse existing logic */}
             <GalleryModal 
                isOpen={!!selectedEvent} 
                onClose={closeGallery} 
                images={selectedEvent?.galleryImages || []} 
                title={selectedEvent?.title || ''}
                hallName={selectedEvent?.hallName || ''}
                mapUrl={selectedEvent?.mapUrl || ''}
            />
            <MapModal 
                isOpen={!!mapEvent}
                onClose={closeMap}
                hallName={mapEvent?.hallName || ''}
                mapUrl={mapEvent?.mapUrl || ''}
                coordinates={mapEvent?.lat && mapEvent?.lng ? { lat: mapEvent.lat, lng: mapEvent.lng } : undefined}
            />
        </section>
    );
  }

  // --- Default View (Existing Timeline) ---
  return (
    <section className="min-h-screen py-24 px-4 bg-cream relative overflow-hidden" id="events">
      {/* Light Rays Background Effect */}
      <LightRays />

      {/* Decorative floral corners */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-gold-100 rounded-full blur-3xl opacity-40 -translate-x-1/2 -translate-y-1/2 z-0"></div>
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-gold-100 rounded-full blur-3xl opacity-40 translate-x-1/2 translate-y-1/2 z-0"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-16">
            <h2 className={`${fontClass} text-3xl md:text-5xl text-deepGreen-800 mb-4`}>{t('weddingEvents')}</h2>
            <div className="w-24 h-1 bg-gold-400 mx-auto rounded-full"></div>
            <p className="mt-4 text-gray-600 font-serif italic text-lg mb-6">{t('tapToView')}</p>
            
            <button 
                onClick={() => setIsShareModalOpen(true)}
                className={`inline-flex items-center gap-2 px-6 py-2 bg-deepGreen-900 text-gold-100 rounded-full ${fontClass} text-xs uppercase tracking-widest hover:bg-gold-600 transition shadow-lg`}
            >
                <Share2 className="w-4 h-4" /> {t('createInvite')}
            </button>
        </div>

        <div className="relative">
          {/* Vertical Line */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gold-400/30 md:-ml-[1px]"></div>

          {events.map((event, index) => (
            <div 
                key={index} 
                data-index={index}
                className={`timeline-item relative mb-20 last:mb-0 flex flex-col md:flex-row ${index % 2 === 0 ? 'md:flex-row-reverse' : ''} items-center w-full transition-all duration-700 ease-out transform ${visibleItems.includes(index) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
            >
              
              {/* Spacer for desktop alignment */}
              <div className="hidden md:block w-1/2"></div>

              {/* Icon Node */}
              <div className="absolute left-4 md:left-1/2 -translate-x-1/2 flex items-center justify-center w-14 h-14 rounded-full bg-deepGreen-800 border-4 border-gold-200 z-10 shadow-lg">
                {/* Visual Emphasis: Subtle Ring Animation for Nikah */}
                {event.icon === 'ring' && (
                    <div className="absolute inset-0 rounded-full border-2 border-gold-400 animate-ping opacity-75"></div>
                )}
                {event.icon === 'ring' ? <HeartHandshake className="w-6 h-6 text-gold-400 relative z-10" /> : <HouseHeart className="w-6 h-6 text-gold-400 relative z-10" />}
              </div>

              {/* Content Card */}
              {/* Updated class logic: If right-side (Odd index), increase left padding to push away from center line */}
              <div className={`pl-16 md:pl-0 w-full md:w-1/2 ${index % 2 === 0 ? 'md:pr-16 md:pl-8' : 'md:pl-24 md:pr-8'}`}>
                 
                 {/* Card */}
                 <div 
                    onClick={() => openGallery(event)}
                    className={`bg-white p-8 rounded-2xl shadow-xl border border-gold-100 hover:border-gold-400 hover:shadow-2xl transition-all duration-300 relative group overflow-hidden transform hover:-translate-y-2 cursor-pointer`}
                 >
                    {/* Hover Gradient Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-gold-100/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                    <div className="absolute top-0 left-0 w-1 h-full bg-gold-400 transition-all duration-500 group-hover:w-2"></div>
                    
                    {/* Visual hint for gallery */}
                    <div className="absolute top-4 right-4 flex gap-2">
                        <button 
                            onClick={(e) => handleShareEvent(e, event)}
                            className="bg-gold-50 p-2 rounded-full text-gold-600 hover:bg-gold-400 hover:text-white transition-colors shadow-sm"
                            title="Share Event"
                        >
                            <Share2 className="w-4 h-4" />
                        </button>
                        <div className="bg-gold-100 p-2 rounded-full text-gold-600 group-hover:bg-gold-400 group-hover:text-white transition-colors shadow-sm">
                            <Camera className="w-4 h-4" />
                        </div>
                    </div>

                    <h3 className={`${fontClass} text-2xl md:text-3xl text-deepGreen-800 mb-3 pr-8 min-h-[3rem] flex items-center`}>
                        {event.displayTitle || event.title}
                    </h3>
                    <div className="flex items-center text-gold-600 font-bold font-heading mb-4 tracking-wide">
                        <Calendar className="w-4 h-4 mr-2" />
                        {event.displayDate}
                    </div>

                    <p className={`${bodyFontClass} text-gray-600 mb-6 leading-relaxed min-h-[5rem]`}>
                        {event.description}
                    </p>

                    <div className="space-y-3 font-serif text-sm text-deepGreen-800/80 border-t border-gray-100 pt-5">
                        <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-3 text-gold-600" />
                            <span className="font-semibold">{event.time}</span>
                        </div>
                        
                        <div className="flex items-center text-gold-600 mt-2 border-t border-gray-100 pt-2">
                            <MapIcon className="w-4 h-4 mr-3" />
                            <span className="font-bold italic">{event.location}</span>
                        </div>
                    </div>

                    {/* View on Map Button */}
                    <div className="mt-6 flex items-center justify-between">
                         <span className={`text-xs ${fontClass} text-gold-600 uppercase tracking-widest group-hover:text-deepGreen-900 transition-colors flex items-center gap-1`}>
                            {t('viewGallery')} <ArrowRight className="w-3 h-3" />
                         </span>
                         
                         <button 
                            onClick={(e) => openMap(e, event)}
                            className={`inline-flex items-center gap-2 px-4 py-2 bg-cream border border-gold-400/50 rounded-lg text-deepGreen-900 ${fontClass} text-xs uppercase tracking-wider hover:bg-gold-400 hover:text-white transition-colors duration-300 z-10`}
                        >
                            <MapPin className="w-3 h-3" />
                            {t('map')}
                        </button>
                    </div>
                 </div>
              </div>

            </div>
          ))}
        </div>
      </div>

      <GalleryModal 
        isOpen={!!selectedEvent} 
        onClose={closeGallery} 
        images={selectedEvent?.galleryImages || []} 
        title={selectedEvent?.title || ''}
        hallName={selectedEvent?.hallName || ''}
        mapUrl={selectedEvent?.mapUrl || ''}
      />
      
      <MapModal 
        isOpen={!!mapEvent}
        onClose={closeMap}
        hallName={mapEvent?.hallName || ''}
        mapUrl={mapEvent?.mapUrl || ''}
        coordinates={mapEvent?.lat && mapEvent?.lng ? { lat: mapEvent.lat, lng: mapEvent.lng } : undefined}
      />

      <ShareInviteModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} />
    </section>
  );
};

export default Timeline;