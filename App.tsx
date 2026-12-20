
import React from 'react';
import Hero from './components/Hero';
import Timeline from './components/Timeline';
import AIGuestBook from './components/AIGuestBook';
import MusicRequest from './components/MusicRequest';
import Navigation from './components/Navigation';
import BackgroundMusic from './components/BackgroundMusic';
import BlobCursor from './components/BlobCursor';
import WelcomeModal from './components/WelcomeModal';
import ChatWidget from './components/ChatWidget';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';

const Footer = () => {
    const { t } = useLanguage();
    return (
        <footer className="bg-deepGreen-900 text-gold-200/60 py-12 text-center font-heading text-sm uppercase tracking-widest border-t border-gold-800 mb-16 md:mb-0">
          <p className="mb-2">Suhaib & Shazia</p>
          <p className="text-xs">&copy; 2026. {t('footerWithLove')}</p>
        </footer>
    );
}

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <div className="min-h-screen bg-cream selection:bg-gold-200 selection:text-deepGreen-900 font-body pb-20 md:pb-0 md:cursor-none cursor-default">
        <WelcomeModal />
        <BlobCursor />
        <Navigation />
        <BackgroundMusic />
        <ChatWidget />
        <Hero />
        <Timeline />
        <MusicRequest />
        <AIGuestBook />
        <Footer />
      </div>
    </LanguageProvider>
  );
};

export default App;
