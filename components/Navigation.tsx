
import React, { useState, useEffect, useRef } from 'react';
import { Home, Calendar, Music, Sparkles } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Navigation: React.FC = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });
  
  const { t, language } = useLanguage();
  const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';

  const navRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  // Scroll Spy Logic
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'events', 'music', 'wishes'];
      // Offset to trigger earlier (center of screen)
      const scrollPosition = window.scrollY + window.innerHeight / 2;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break; 
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Update Sliding Indicator Position
  useEffect(() => {
    const updateIndicator = () => {
        const activeBtn = itemsRef.current[activeSection];
        if (activeBtn && navRef.current) {
          const navRect = navRef.current.getBoundingClientRect();
          const btnRect = activeBtn.getBoundingClientRect();
          
          setIndicatorStyle({
            left: btnRect.left - navRect.left,
            width: btnRect.width,
            opacity: 1
          });
        }
    };

    const timeout = setTimeout(updateIndicator, 50);
    window.addEventListener('resize', updateIndicator);
    
    return () => {
        clearTimeout(timeout);
        window.removeEventListener('resize', updateIndicator);
    };
  }, [activeSection, language]); // Re-calculate when language changes (font width change)

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setActiveSection(id);
  };

  const navItems = [
    { id: 'home', icon: Home, label: t('home') },
    { id: 'events', icon: Calendar, label: t('events') },
    { id: 'music', icon: Music, label: t('music') },
    { id: 'wishes', icon: Sparkles, label: t('wishes') },
  ];

  return (
    // Outer div handles fixed positioning and centering
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-max">
      {/* Inner div handles the entrance animation to avoid transform conflict */}
      <div className="animate-fade-in-up">
        <div 
          ref={navRef}
          className="relative flex items-center gap-2 p-2 bg-deepGreen-900/90 backdrop-blur-xl border border-gold-400/30 rounded-full shadow-2xl"
        >
          {/* Sliding Active Pill */}
          <div 
              className="absolute top-2 h-10 md:h-12 bg-gold-400 rounded-full transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) shadow-[0_0_15px_rgba(223,194,125,0.5)]"
              style={{ 
                  left: indicatorStyle.left, 
                  width: indicatorStyle.width,
                  opacity: indicatorStyle.opacity,
              }}
          />

          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => { itemsRef.current[item.id] = el; }}
                onClick={() => scrollTo(item.id)}
                className={`
                  group relative flex items-center justify-center z-10
                  w-10 h-10 md:w-12 md:h-12 rounded-full transition-all duration-300
                  ${isActive ? 'text-deepGreen-900 scale-110' : 'text-gold-200 hover:text-gold-100'}
                `}
                aria-label={item.label}
              >
                <item.icon className={`
                  w-5 h-5 md:w-6 md:h-6 transition-transform duration-300
                  ${isActive ? 'scale-110' : 'group-hover:scale-125'}
                `} />
                
                {/* Tooltip */}
                <span className={`
                  absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 
                  bg-deepGreen-900 text-gold-100 text-xs ${fontClass} rounded 
                  opacity-0 group-hover:opacity-100 transition-all duration-300
                  pointer-events-none whitespace-nowrap shadow-lg border border-gold-800
                  translate-y-2 group-hover:translate-y-0
                `}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Navigation;
