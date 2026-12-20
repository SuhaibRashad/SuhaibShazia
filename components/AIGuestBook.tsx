
import React, { useState, useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { generateWeddingWish, generateWishAudio, generateWishSuggestions } from '../services/geminiService';
import { WishTone, WishLanguage, WishLength } from '../types';
import { GOOGLE_SCRIPT_URL } from '../data/constants';
import { ViewAllModal } from './guestbook/ViewAllModal';
import { WishModal } from './guestbook/WishModal';
import { EditWishModal } from './guestbook/EditWishModal';
import { useLanguage } from '../contexts/LanguageContext';
import { WishGenerator } from './guestbook/WishGenerator';
import { WishEditor } from './guestbook/WishEditor';
import { WishesMarquee } from './guestbook/WishesMarquee';

export interface Wish {
  id: number;
  name: string;
  relationship: string;
  message: string;
  likes: number;
  timestamp: number;
}

// Helper to decode base64 to Uint8Array
function base64ToUint8Array(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Helper to convert PCM Int16 to AudioBuffer
function createAudioBuffer(ctx: AudioContext, data: Uint8Array, sampleRate: number = 24000): AudioBuffer {
    // Ensure even byte length for Int16Array to prevent RangeError
    if (data.length % 2 !== 0) {
        data = data.slice(0, data.length - 1);
    }
    const pcm16 = new Int16Array(data.buffer);
    const frameCount = pcm16.length;
    const audioBuffer = ctx.createBuffer(1, frameCount, sampleRate);
    const channelData = audioBuffer.getChannelData(0);
    
    for (let i = 0; i < frameCount; i++) {
        // Normalize 16-bit integer to float [-1, 1]
        channelData[i] = pcm16[i] / 32768.0;
    }
    return audioBuffer;
}

// Helper to safely get value from row with multiple possible keys
const getRowValue = (row: any, keys: string[]) => {
    if (!row) return "";
    for (const key of keys) {
        // Check exact match
        if (row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== "") {
            return String(row[key]);
        }
        // Check lowercase match just in case
        const lowerKey = key.toLowerCase();
        if (row[lowerKey] !== undefined && row[lowerKey] !== null && String(row[lowerKey]).trim() !== "") {
            return String(row[lowerKey]);
        }
    }
    return "";
};

const AIGuestBook: React.FC = () => {
  // Form State
  const [guestName, setGuestName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [tone, setTone] = useState<WishTone>(WishTone.HEARTFELT);
  const [wishLang, setWishLang] = useState<WishLanguage>(WishLanguage.ENGLISH);
  const [wishLength, setWishLength] = useState<WishLength>(WishLength.MEDIUM);
  const [includedNames, setIncludedNames] = useState('');
  const [side, setSide] = useState<'groom' | 'bride' | ''>('');
  const [error, setError] = useState<string | null>(null);
  
  // UI State
  const [generatedWish, setGeneratedWish] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [showViewAll, setShowViewAll] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedWish, setSelectedWish] = useState<Wish | null>(null);
  
  // Audio State
  const [activeAudioId, setActiveAudioId] = useState<number | string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<number | string | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const audioCache = useRef<{ [key: string]: string }>({}); // Stores base64 raw string

  // Suggestions State
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const { t, language } = useLanguage();
  const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';

  // Cleanup Audio Context on unmount
  useEffect(() => {
      return () => {
          if (audioContextRef.current) {
              audioContextRef.current.close();
          }
      };
  }, []);

  // --- Audio Logic ---
  const stopAudio = () => {
    if (sourceNodeRef.current) {
        try {
            sourceNodeRef.current.stop();
        } catch(e) {}
        sourceNodeRef.current = null;
    }
    setActiveAudioId(null);
    setLoadingAudioId(null);
  };

  const getVoiceForGuest = (name: string, relation: string): string => {
      const text = (name + " " + relation).toLowerCase();
      if (text.includes('father') || text.includes('brother') || text.includes('uncle') || text.includes('grandpa') || text.includes('mr') || text.includes('sir')) {
          return 'Charon';
      }
      if (text.includes('mother') || text.includes('sister') || text.includes('aunt') || text.includes('grandma') || text.includes('mrs') || text.includes('miss')) {
          return 'Kore';
      }
      return name.length % 2 === 0 ? 'Kore' : 'Charon';
  }

  const handlePlayAudio = async (text: string, id: number | string, name: string, relationship: string) => {
    if (activeAudioId === id) {
        stopAudio();
        return;
    }

    stopAudio();
    setLoadingAudioId(id);

    try {
        let base64Audio = audioCache.current[id];

        if (!base64Audio) {
            const voice = getVoiceForGuest(name, relationship);
            const generated = await generateWishAudio(text, voice);
            if (generated) {
                base64Audio = generated;
                audioCache.current[id] = base64Audio;
            } else {
                alert("Could not generate audio at this time. Please try again.");
                setLoadingAudioId(null);
                return;
            }
        }

        // Initialize AudioContext on user gesture if needed
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        
        const ctx = audioContextRef.current;
        if (ctx.state === 'suspended') {
            await ctx.resume();
        }

        const bytes = base64ToUint8Array(base64Audio);
        const buffer = createAudioBuffer(ctx, bytes, 24000);
        
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        
        source.onended = () => {
            setActiveAudioId(null);
            sourceNodeRef.current = null;
        };
        
        sourceNodeRef.current = source;
        source.start();
        setActiveAudioId(id);

    } catch (error) {
        console.error("Playback failed", error);
        alert("Audio playback failed.");
    } finally {
        setLoadingAudioId(null);
    }
  };

  // --- Fetch Wishes ---
  useEffect(() => {
    const fetchWishes = async () => {
      if (!GOOGLE_SCRIPT_URL) return;
      try {
        const response = await fetch(`${GOOGLE_SCRIPT_URL}?sheet=Sheet2`);
        const data = await response.json();
        const rows = Array.isArray(data) ? data : (data.data || []);
        
        const mappedWishes: Wish[] = rows.map((row: any, i: number) => ({
            id: i, 
            name: getRowValue(row, ['Name', 'name', 'Guest', 'guest', 'Author']) || "Guest",
            relationship: getRowValue(row, ['Relationship', 'relationship', 'Relation', 'relation']) || "Well Wisher",
            // Check multiple keys for Message to be robust
            message: getRowValue(row, ['Message', 'message', 'Wishes', 'wishes', 'Body', 'body', 'Msg','Comments']), 
            likes: Number(getRowValue(row, ['Likes', 'likes'])) || 0,
            timestamp: Date.now()
        })).reverse();

        setWishes(mappedWishes);
      } catch (error) {
        console.error("Error fetching wishes", error);
      }
    };
    fetchWishes();
  }, []);

  const validateForm = () => {
      setError(null);
      if (!guestName.trim()) {
          setError("Please enter your name.");
          return false;
      }
      if (!relationship.trim()) {
          setError("Please enter your relationship.");
          return false;
      }
      if (!side) {
          setError("Please select which side you belong to.");
          return false;
      }
      return true;
  };

  const handleGenerate = async () => {
    if (!validateForm()) return;
    setIsGenerating(true);
    setGeneratedWish('');
    
    await new Promise(r => setTimeout(r, 800));

    const wish = await generateWeddingWish(
        guestName, 
        relationship, 
        tone, 
        wishLang,
        wishLength,
        includedNames,
        side
    );
    
    setGeneratedWish(wish);
    setIsGenerating(false);
    
    // Automatically open the editing modal upon generation
    if (wish) {
        setIsEditModalOpen(true);
    }
  };

  const handleManualWrite = () => {
    // We require the user to fill out name/relation/side so the saved wish has metadata
    if (!validateForm()) return;
    setIsEditModalOpen(true);
  };

  const handleGetIdeas = async () => {
      if (!validateForm()) return;
      setLoadingSuggestions(true);
      setSuggestions([]);
      
      const ideas = await generateWishSuggestions(guestName, relationship, includedNames, side);
      setSuggestions(ideas);
      setLoadingSuggestions(false);
  };

  const handleSave = async () => {
    if (!generatedWish || !guestName) return;
    setIsSaving(true);
    
    const newWish: Wish = {
        id: Date.now(),
        name: guestName,
        relationship: relationship,
        message: generatedWish,
        likes: 0,
        timestamp: Date.now()
    };
    setWishes(prev => [newWish, ...prev]);

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                sheet: "Sheet2",
                action: "add",
                Name: guestName,
                Relationship: relationship,
                Message: generatedWish,
                Likes: 0
            })
        });
        
        setGeneratedWish('');
        setSuggestions([]);
        setIsEditModalOpen(false); // Close modal if open
        alert(t('signed'));
    } catch (error) {
        console.error("Error saving wish", error);
    } finally {
        setIsSaving(false);
    }
  };

  const handleLike = async (wish: Wish) => {
      setWishes(prev => prev.map(w => w.id === wish.id ? { ...w, likes: w.likes + 1 } : w));
      if (selectedWish?.id === wish.id) {
          setSelectedWish(prev => prev ? { ...prev, likes: prev.likes + 1 } : null);
      }

      try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                sheet: "Sheet2",
                action: "update",
                Name: wish.name,
                incrementLikes: 1
            })
        });
      } catch (e) {
          console.error("Error liking", e);
      }
  };

  const getGradient = (name: string) => {
    const gradients = [
      'from-pink-500 to-rose-500',
      'from-purple-500 to-indigo-500', 
      'from-cyan-500 to-blue-500',
      'from-emerald-500 to-teal-500',
      'from-orange-500 to-amber-500'
    ];
    return gradients[name.length % gradients.length];
  };

  return (
    <section id="wishes" className="py-24 px-4 bg-deepGreen-900 relative overflow-hidden">
        
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-20 left-20 w-64 h-64 bg-gold-400 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-20 right-20 w-64 h-64 bg-gold-400 rounded-full blur-[100px]"></div>
        </div>

        <div className="max-w-6xl mx-auto relative z-10">
            {/* Header */}
            <div className="text-center mb-16 animate-fade-in-up">
                <h2 className={`${fontClass} text-3xl md:text-5xl text-gold-100 mb-4 flex items-center justify-center gap-3`}>
                    <Sparkles className="w-8 h-8 text-gold-400" />
                    {t('guestbookTitle')}
                </h2>
                <div className="w-24 h-1 bg-gold-400/50 mx-auto rounded-full mb-6"></div>
                <p className={`${fontClass} text-gold-200/80 italic text-lg max-w-2xl mx-auto`}>
                    {t('guestbookSubtext')}
                </p>
            </div>

            {/* Main Layout - Single Column Stack */}
            <div className="flex flex-col gap-12">
                
                {/* 1. Generator Form */}
                <WishGenerator 
                    guestName={guestName} setGuestName={setGuestName}
                    relationship={relationship} setRelationship={setRelationship}
                    side={side} setSide={setSide}
                    includedNames={includedNames} setIncludedNames={setIncludedNames}
                    tone={tone} setTone={setTone}
                    wishLang={wishLang} setWishLang={setWishLang}
                    wishLength={wishLength} setWishLength={setWishLength}
                    error={error}
                    isGenerating={isGenerating}
                    loadingSuggestions={loadingSuggestions}
                    onGetIdeas={handleGetIdeas}
                    onManualWrite={handleManualWrite}
                    onGenerate={handleGenerate}
                />

                {/* 2. Output & Editor Preview */}
                {/* We keep this visible if suggestions are present or user wants to review last generated without modal */}
                <WishEditor 
                    generatedWish={generatedWish}
                    setGeneratedWish={(val) => {
                        setGeneratedWish(val);
                        // If user selects a suggestion, we open the modal to edit/confirm
                        if (val && val !== generatedWish) setIsEditModalOpen(true);
                    }}
                    suggestions={suggestions}
                    isSaving={isSaving}
                    loadingAudioId={loadingAudioId}
                    onSave={handleSave}
                    onEdit={() => setIsEditModalOpen(true)}
                    onPlayAudio={(text) => handlePlayAudio(text, 'preview', guestName || 'Guest', relationship || 'Friend')}
                />
            </div>

            {/* 3. Wishes Marquee */}
            <WishesMarquee 
                wishes={wishes}
                onViewAll={() => setShowViewAll(true)}
                onSelectWish={setSelectedWish}
                getGradient={getGradient}
            />
        </div>

        {/* Modals */}
        <ViewAllModal 
            isOpen={showViewAll} 
            onClose={() => setShowViewAll(false)} 
            wishes={wishes}
            onLike={handleLike}
            getGradient={getGradient}
            activeAudioId={activeAudioId}
            loadingAudioId={loadingAudioId}
            onPlayAudio={handlePlayAudio}
        />

        <WishModal 
            wish={selectedWish} 
            onClose={() => setSelectedWish(null)} 
            onLike={handleLike}
            getGradient={getGradient}
            activeAudioId={activeAudioId}
            loadingAudioId={loadingAudioId}
            onPlayAudio={handlePlayAudio}
        />

        <EditWishModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            wishText={generatedWish}
            setWishText={setGeneratedWish}
            onSave={handleSave}
            isSaving={isSaving}
            onPlayAudio={(text) => handlePlayAudio(text, 'preview', guestName || 'Guest', relationship || 'Friend')}
            loadingAudioId={loadingAudioId}
        />
    </section>
  );
};

export default AIGuestBook;
