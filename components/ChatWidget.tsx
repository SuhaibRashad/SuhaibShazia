
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, Minimize2, Bus, Info, Briefcase, HeartHandshake, Sparkles, Loader2, Users } from 'lucide-react';
import { getWeddingBotResponse } from '../services/geminiService';
import { GOOGLE_SCRIPT_URL } from '../data/constants';
import { useLanguage } from '../contexts/LanguageContext';

interface Message {
  id: number;
  role: 'user' | 'model';
  text: string;
}

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { t, language } = useLanguage();
  const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';

  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: 'model', text: t('chatWelcome') }
  ]);
  
  // Update welcome message when language changes, but only if it's the only message (start state)
  useEffect(() => {
      if (messages.length === 1 && messages[0].role === 'model') {
          setMessages([{ id: 1, role: 'model', text: t('chatWelcome') }]);
      }
  }, [language]); // Depend on language

  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;

    // Add User Message
    const userMsg: Message = { id: Date.now(), role: 'user', text: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
        // Format history for Gemini
        const history = messages.map(m => ({
            role: m.role,
            parts: [{ text: m.text }]
        }));

        // Get AI Response
        const responseText = await getWeddingBotResponse(text, history);

        // Add Bot Message
        const botMsg: Message = { id: Date.now() + 1, role: 'model', text: responseText };
        setMessages(prev => [...prev, botMsg]);
    } catch (error) {
        setMessages(prev => [...prev, { id: Date.now() + 1, role: 'model', text: "I'm having trouble connecting right now. Please try again." }]);
    } finally {
        setIsLoading(false);
    }
  };

  const fetchAttendanceData = async (filterType: 'colleague' | 'relation') => {
    if (!GOOGLE_SCRIPT_URL) {
        return `No ${filterType === 'colleague' ? 'colleagues or friends' : 'relations'} have marked their presence yet. Be the first one!`;
    }

    try {
        const response = await fetch(`${GOOGLE_SCRIPT_URL}?sheet=Sheet3`);
        if (!response.ok) {
            return "I couldn't retrieve the guest list at this moment. Please try again shortly.";
        }
        const result = await response.json();
        const data = Array.isArray(result) ? result : (result.data || []);
        
        // Filter based on type
        const filtered = data.filter((item: any) => {
            const relation = String(item.Relation || '').toLowerCase();
            
            // Explicitly categorize Friends, Office, and Work as Colleagues
            const isColleagueOrFriend = 
                relation.includes('colleague') || 
                relation.includes('work') || 
                relation.includes('office') || 
                relation.includes('friend') || 
                relation.includes('neighbor');

            if (filterType === 'colleague') {
                return isColleagueOrFriend;
            } else {
                // Relations include Family, Cousin, Sibling, Relative, etc.
                // We ensure it is NOT a colleague/friend to prevent overlap
                return !isColleagueOrFriend && (
                    relation.includes('family') || 
                    relation.includes('relative') || 
                    relation.includes('cousin') || 
                    relation.includes('sister') || 
                    relation.includes('brother') || 
                    relation.includes('parent') || 
                    relation.includes('father') || 
                    relation.includes('mother') || 
                    relation.includes('grandparent') || 
                    relation.includes('grandfather') || 
                    relation.includes('grandmother') || 
                    relation.includes('in-law') || 
                    relation.includes('uncle') || 
                    relation.includes('aunt') ||
                    relation.includes('groom') ||
                    relation.includes('bride')
                );
            }
        });

        if (filtered.length === 0) {
            return `No ${filterType === 'colleague' ? 'colleagues or friends' : 'relations'} have marked their presence yet. Be the first one!`;
        }

        let message = `**${filterType === 'colleague' ? '🎓 Colleagues & Friends' : '❤️ Relations & Family'} Attending:**\n\n`;
        
        filtered.forEach((item: any) => {
            // Normalize FamilyMembers (ignore empty or numeric 0 values, collapse newlines)
            const rawMembers = item.FamilyMembers;
            const cleanedMembers =
                rawMembers === null || rawMembers === undefined
                    ? ''
                    : String(rawMembers).replace(/\s*\n\s*/g, ', ').replace(/\s+/g, ' ').trim();
            const count = cleanedMembers && cleanedMembers !== '0' ? ` (+${cleanedMembers})` : '';
            
            const events = [];
            // Check Nikah
            if (item.ToNikkah === "Yes" || item.ToNkkah === "Yes" || item.ToNikah === "Yes") {
                const time = item.NikahArrivalTime ? ` (${item.NikahArrivalTime})` : '';
                events.push(`Nikah${time}`);
            }
            // Check Valima
            if (item.ToValima === "Yes") {
                const time = item.ValimaArrivalTime ? ` (${item.ValimaArrivalTime})` : '';
                events.push(`Valima${time}`);
            }
            
            const eventString = events.length > 0 ? ` @ ${events.join(' & ')}` : '';
            
            message += `• **${item.FamilyName}**${count}${eventString}\n`;
        });

        message += `\n📢 **Note:** Mark your presence to be showcased here!`;
        
        return message;
    } catch (error) {
        console.error("Error fetching data", error);
        return "I couldn't retrieve the guest list at this moment. Please check your internet connection.";
    }
  };

  const handleQuickAction = async (action: string) => {
    // For list-based data, we handle it locally without calling Gemini
    if (action === 'colleagues' || action === 'relations') {
        const label = action === 'colleagues' ? "Show me the colleagues & friends attending." : "Who are the relations attending?";
        
        // Add User Message
        setMessages(prev => [...prev, { id: Date.now(), role: 'user', text: label }]);
        setIsLoading(true);

        const dataResponse = await fetchAttendanceData(action === 'colleagues' ? 'colleague' : 'relation');
        
        setMessages(prev => [...prev, { id: Date.now() + 1, role: 'model', text: dataResponse }]);
        setIsLoading(false);
        return;
    }

    // For text-based queries, we use Gemini
    let query = "";
    switch(action) {
        case 'transport': query = "Share the venue addresses and Google Maps links for Hajee Sir Ismail Sait Masjid / CMA Mahal (Fraser Town, Bengaluru) and Jawhar Elite AR Tower (Periamet, Chennai). Use bullet points."; break;
        case 'details': query = "Give me the full detailed itinerary and schedule for all events."; break;
    }
    handleSend(query);
  };

  // Helper to render text with links and bold formatting
  const renderText = (text: string) => {
    // 1. Split by bold markers (**text**)
    const boldParts = text.split(/(\*\*.*?\*\*)/g);
    
    return boldParts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            // Remove markers and render bold
            return <strong key={i} className="font-bold text-gold-400">{part.slice(2, -2)}</strong>;
        }
        
        // 2. Split remaining text by URLs
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const urlParts = part.split(urlRegex);
        
        return (
            <span key={i}>
                {urlParts.map((subPart, j) => 
                    urlRegex.test(subPart) ? (
                        <a key={j} href={subPart} target="_blank" rel="noopener noreferrer" className="text-gold-400 underline hover:text-white break-all">
                            {subPart}
                        </a>
                    ) : (
                        subPart
                    )
                )}
            </span>
        );
    });
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <div className="fixed bottom-24 right-4 md:bottom-6 md:right-6 z-[100] flex flex-col items-end gap-4">
        
        {isOpen && (
            <div className="w-[90vw] md:w-[350px] h-[500px] bg-deepGreen-900 border border-gold-400/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fade-in-up origin-bottom-right">
                
                {/* Header */}
                <div className="bg-deepGreen-800 p-4 border-b border-gold-400/20 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gold-400 flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-deepGreen-900" />
                        </div>
                        <div>
                            <h3 className={`font-heading text-gold-100 text-sm ${fontClass}`}>{t('weddingHelpBot')}</h3>
                            <p className={`text-[10px] text-gold-400/80 font-mono ${fontClass}`}>{t('askMeAnything')}</p>
                        </div>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="text-gold-200 hover:text-white">
                        <Minimize2 className="w-5 h-5" />
                    </button>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-deepGreen-900/50 custom-scrollbar">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div 
                                className={`
                                    max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${fontClass}
                                    ${msg.role === 'user' 
                                        ? 'bg-gold-400 text-deepGreen-900 rounded-tr-none' 
                                        : 'bg-white/10 text-cream rounded-tl-none border border-gold-400/10'
                                    }
                                `}
                            >
                                {renderText(msg.text)}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="bg-white/10 p-3 rounded-2xl rounded-tl-none flex gap-1">
                                <span className="w-2 h-2 bg-gold-400/50 rounded-full animate-bounce"></span>
                                <span className="w-2 h-2 bg-gold-400/50 rounded-full animate-bounce delay-100"></span>
                                <span className="w-2 h-2 bg-gold-400/50 rounded-full animate-bounce delay-200"></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Quick Actions */}
                <div className="px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar shrink-0 border-t border-gold-400/5 bg-deepGreen-900/80">
                    <button onClick={() => handleQuickAction('relations')} className={`flex items-center gap-1 px-3 py-1.5 bg-white/5 border border-gold-400/20 rounded-full text-xs text-gold-200 hover:bg-gold-400 hover:text-deepGreen-900 transition whitespace-nowrap ${fontClass}`}>
                        <Users className="w-3 h-3" /> {t('qRelations')}
                    </button>
                    <button onClick={() => handleQuickAction('colleagues')} className={`flex items-center gap-1 px-3 py-1.5 bg-white/5 border border-gold-400/20 rounded-full text-xs text-gold-200 hover:bg-gold-400 hover:text-deepGreen-900 transition whitespace-nowrap ${fontClass}`}>
                        <Briefcase className="w-3 h-3" /> {t('qColleagues')}
                    </button>
                        <button onClick={() => handleQuickAction('transport')} className={`flex items-center gap-1 px-3 py-1.5 bg-white/5 border border-gold-400/20 rounded-full text-xs text-gold-200 hover:bg-gold-400 hover:text-deepGreen-900 transition whitespace-nowrap ${fontClass}`}>
                        <Bus className="w-3 h-3" /> {t('qTransport')}
                    </button>
                    <button onClick={() => handleQuickAction('details')} className={`flex items-center gap-1 px-3 py-1.5 bg-white/5 border border-gold-400/20 rounded-full text-xs text-gold-200 hover:bg-gold-400 hover:text-deepGreen-900 transition whitespace-nowrap ${fontClass}`}>
                        <Info className="w-3 h-3" /> {t('qDetails')}
                    </button>
                </div>

                {/* Input Area */}
                <div className="p-3 border-t border-gold-400/20 bg-deepGreen-800 shrink-0">
                    <form 
                        onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                        className="flex gap-2"
                    >
                        <input 
                            type="text" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={t('chatPlaceholder')}
                            className={`flex-1 bg-deepGreen-900 border border-gold-400/20 rounded-full px-4 py-2 text-sm text-white focus:outline-none focus:border-gold-400 transition ${fontClass}`}
                        />
                        <button 
                            type="submit" 
                            disabled={!input.trim() || isLoading}
                            className="p-2 bg-gold-400 rounded-full text-deepGreen-900 hover:bg-white transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                        </button>
                    </form>
                </div>
            </div>
        )}

        {/* Trigger Button */}
        {!isOpen && (
            <button 
                onClick={() => setIsOpen(true)}
                className="w-14 h-14 rounded-full bg-gold-400 text-deepGreen-900 shadow-xl flex items-center justify-center hover:scale-110 hover:bg-white transition-all duration-300 group border-2 border-deepGreen-900 relative"
            >
                <div className="absolute inset-0 rounded-full border border-gold-400 animate-ping opacity-50 delay-1000"></div>
                <MessageCircle className="w-7 h-7 group-hover:rotate-12 transition-transform" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
            </button>
        )}
      </div>
    </>
  );
};

export default ChatWidget;
