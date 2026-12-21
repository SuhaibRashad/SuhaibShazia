
"use client";
import React, { useState } from 'react';
import { Heart, Users, CalendarCheck } from 'lucide-react';
import { SparklesText } from './hero/SparklesText';
import { MagicRevealDate } from './hero/MagicRevealDate';
import { Countdown } from './hero/Countdown';
import { FamilyTreeModal } from './hero/FamilyTreeModal';
import { AttendanceModal } from './hero/AttendanceModal';
import { CONFIG } from '../data/constants';
import { useLanguage } from '../contexts/LanguageContext';

const Hero: React.FC = () => {
  const [isFamilyModalOpen, setIsFamilyModalOpen] = useState(false);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const { t, language } = useLanguage();

  const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';

  return (
    <section id="home" className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-deepGreen-900 text-gold-100 py-20 px-4">
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23DFC27D' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
           }}>
      </div>
      
      <div className="absolute inset-0">
        <img 
            src={CONFIG.IMAGES.HERO_BACKGROUND}
            alt="Wedding Background" 
            className="w-full h-full object-cover opacity-10"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-deepGreen-900/50 via-deepGreen-900/20 to-deepGreen-900/90"></div>
      </div>

      <div className="relative z-30 text-center animate-fade-in-up w-full max-w-6xl mx-auto flex flex-col items-center">
        <p className={`${fontClass} tracking-[0.1em] text-xs md:text-lg mb-8 text-gold-200 uppercase opacity-90`}>
          {t('invocation')}
        </p>
        
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 lg:gap-12 mb-12 w-full">
            <SparklesText 
                text="Mohamed Suhaib" 
                className="font-script text-6xl md:text-7xl lg:text-8xl text-gold-400 leading-tight drop-shadow-lg"
            />
            
            <div className="flex items-center justify-center gap-3 my-2 md:my-0">
                <div className="h-[1px] w-8 bg-gold-400/50 hidden md:block"></div>
                <Heart className="w-6 h-6 md:w-8 md:h-8 text-gold-400 fill-gold-400 animate-pulse-slow" />
                <div className="h-[1px] w-8 bg-gold-400/50 hidden md:block"></div>
            </div>

            <SparklesText 
                text="Shazia Sulthana" 
                className="font-script text-5xl md:text-7xl lg:text-8xl text-gold-400 leading-tight drop-shadow-lg break-words max-w-full px-2"
            />
        </div>

        <div className="mb-16 flex flex-col items-center w-full">
            <p className={`${fontClass} italic text-gold-100/80 mb-8 text-lg md:text-xl tracking-wide max-w-2xl`}>
                {t('inviteLine')}
            </p>
            <MagicRevealDate />
            <Countdown />
            
            <div className="mt-8 flex flex-wrap justify-center gap-4">
                <button 
                    onClick={() => setIsFamilyModalOpen(true)}
                    className={`px-8 py-3 rounded-full border border-gold-400/50 text-gold-200 ${fontClass} text-xs uppercase tracking-widest hover:bg-gold-400 hover:text-deepGreen-900 hover:border-transparent transition-all duration-300 flex items-center gap-2 group`}
                >
                    <Users className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    {t('viewFamilyTree')}
                </button>

                <button 
                    onClick={() => setIsAttendanceModalOpen(true)}
                    className={`px-8 py-3 rounded-full bg-gold-400/10 border border-gold-400 text-gold-400 ${fontClass} text-xs uppercase tracking-widest hover:bg-gold-400 hover:text-deepGreen-900 transition-all duration-300 flex items-center gap-2 group`}
                >
                    <CalendarCheck className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    {t('markPresence')}
                </button>
            </div>

            <p className="mt-8 text-[10px] md:text-xs font-mono uppercase tracking-[0.18em] text-gold-200/65 text-center max-w-2xl leading-relaxed px-2">
                RSQSI Family — Rashad · Shabnam · Qubaib &amp; Anjummunissa · Baby Ayzal · Suhaib · Imran
            </p>
        </div>

      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-gold-200/50 z-20">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 13l5 5 5-5M7 6l5 5 5-5"/></svg>
      </div>
      
      <FamilyTreeModal isOpen={isFamilyModalOpen} onClose={() => setIsFamilyModalOpen(false)} />
      <AttendanceModal isOpen={isAttendanceModalOpen} onClose={() => setIsAttendanceModalOpen(false)} />
    </section>
  );
};

export default Hero;
