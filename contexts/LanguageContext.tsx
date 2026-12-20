
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, translations } from '../data/locales';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations.en) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  // Load language from query param on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const langParam = params.get('lang');
      if (langParam === 'ta' || langParam === 'ur') {
        setLanguage(langParam as Language);
      }
    }
  }, []);

  const t = (key: keyof typeof translations.en): string => {
    // 1. Try selected language
    const langObj = translations[language];
    if (langObj && langObj[key]) {
      return langObj[key];
    }
    // 2. Fallback to English
    return translations['en'][key] || "";
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
