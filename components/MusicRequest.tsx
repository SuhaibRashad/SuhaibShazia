
import React, { useState, useEffect, useRef } from 'react';
import { Music, Plus, PlayCircle, Mic2, ExternalLink, Link as LinkIcon, FileSpreadsheet, Download, Heart, Loader2, Search, Image as ImageIcon, Sparkles } from 'lucide-react';
import { GOOGLE_SCRIPT_URL, CONFIG } from '../data/constants';
import { useLanguage } from '../contexts/LanguageContext';

interface Song {
  id: number;
  title: string;
  artist: string;
  votes: number;
  link?: string;
}

interface SpotifyTrack {
  id: string;
  name: string;
  artists: { name: string }[];
  album: { images: { url: string }[] };
  external_urls: { spotify: string };
}

const MusicRequest: React.FC = () => {
  const [songName, setSongName] = useState('');
  const [artistName, setArtistName] = useState('');
  const [songLink, setSongLink] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [requests, setRequests] = useState<Song[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { t, language } = useLanguage();
  const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';

  // Spotify Autocomplete State
  const [suggestions, setSuggestions] = useState<SpotifyTrack[]>([]);
  const [isSearchingSpotify, setIsSearchingSpotify] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [spotifyNotice, setSpotifyNotice] = useState<string | null>(null);
  
  // REFS
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isSelectionRef = useRef(false); // Track if update is due to selection
  const spotifyUnavailableRef = useRef(false);

  // --- CONFIGURATION ---
  const SPOTIFY_CLIENT_ID = CONFIG.SPOTIFY.CLIENT_ID;
  const SPOTIFY_CLIENT_SECRET = CONFIG.SPOTIFY.CLIENT_SECRET;

  // --- Helpers for Embeds ---
  const getSpotifyId = (url: string) => {
    if (!url) return null;
    const match = url.match(/track\/([a-zA-Z0-9]+)/);
    return match ? match[1] : null;
  };

  // --- Spotify API Helpers ---
  const parseJsonResponse = async (response: Response) => {
    const contentType = response.headers.get('content-type') || '';
    const text = await response.text();
    if (!response.ok) {
        return { ok: false as const, status: response.status, errorText: text, data: null };
    }
    if (!contentType.includes('application/json')) {
        return { ok: false as const, status: response.status, errorText: text, data: null };
    }
    try {
        return { ok: true as const, status: response.status, errorText: '', data: JSON.parse(text) };
    } catch {
        return { ok: false as const, status: response.status, errorText: text, data: null };
    }
  };

  const getSpotifyToken = async () => {
    if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || spotifyUnavailableRef.current) return null;
    try {
        const response = await fetch('https://accounts.spotify.com/api/token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Authorization': 'Basic ' + btoa(SPOTIFY_CLIENT_ID + ':' + SPOTIFY_CLIENT_SECRET)
            },
            body: 'grant_type=client_credentials'
        });
        const parsed = await parseJsonResponse(response);
        if (!parsed.ok) {
            if (parsed.status === 401 || parsed.status === 403) {
                spotifyUnavailableRef.current = true;
                setSpotifyNotice('Spotify suggestions are currently unavailable. You can still type the song title and paste a link manually.');
            }
            return null;
        }
        return parsed.data?.access_token || null;
    } catch (e) {
        console.warn("Unable to reach Spotify token endpoint", e);
        return null;
    }
  };

  const searchSpotifyTracks = async (query: string) => {
    if (!query || spotifyUnavailableRef.current) return;
    setIsSearchingSpotify(true);
    
    const token = await getSpotifyToken();
    if (!token) {
        setSuggestions([]);
        setShowSuggestions(false);
        setIsSearchingSpotify(false);
        return;
    }

    try {
        const response = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=7`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const parsed = await parseJsonResponse(response);
        if (!parsed.ok) {
            setSuggestions([]);
            setShowSuggestions(false);
            if (parsed.status === 403 || parsed.errorText.toLowerCase().includes('premium')) {
                spotifyUnavailableRef.current = true;
                setSpotifyNotice('Spotify search requires an active Spotify Premium subscription on the app owner account. You can still enter the song title and link manually.');
            } else {
                setSpotifyNotice('Spotify suggestions are currently unavailable. You can still enter the song title and link manually.');
            }
            return;
        }
        setSpotifyNotice(null);
        setSuggestions(parsed.data?.tracks?.items || []);
        setShowSuggestions(true);
    } catch (e) {
        console.warn("Unable to search Spotify", e);
        setSuggestions([]);
        setShowSuggestions(false);
    } finally {
        setIsSearchingSpotify(false);
    }
  };

  // --- Debounced Search Effect ---
  useEffect(() => {
    // Only search if credentials exist, Spotify is available, and user is typing in the song name field
    if (!SPOTIFY_CLIENT_ID || !songName || spotifyUnavailableRef.current) {
        setSuggestions([]);
        return;
    }

    // Stop search if this update was triggered by selecting an item
    if (isSelectionRef.current) {
        isSelectionRef.current = false;
        return;
    }

    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    searchTimeout.current = setTimeout(() => {
        if (songName.length > 2) {
            searchSpotifyTracks(songName);
        }
    }, 500); // 500ms debounce

    return () => {
        if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [songName]);

  // Click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectTrack = (track: SpotifyTrack) => {
    isSelectionRef.current = true; // Flag this as a selection event
    setSongName(track.name);
    // Removed setArtistName to prevent auto-population per request
    setSongLink(track.external_urls.spotify);
    setSuggestions([]); // Clear suggestions explicitly
    setShowSuggestions(false);
  };

  // --- 1. GET Request (Fetch All) ---
  useEffect(() => {
    const fetchSongs = async () => {
      setIsLoading(true);
      if (!GOOGLE_SCRIPT_URL) {
          setIsLoading(false);
          return;
      }
      try {
        const response = await fetch(GOOGLE_SCRIPT_URL);
        const parsed = await parseJsonResponse(response);
        if (!parsed.ok || !parsed.data) {
            return;
        }
        const data = parsed.data;
        
        // Handle response structure (Array of objects)
        const rows = Array.isArray(data) ? data : (data.data || []);
        
        if (rows.length > 0) {
            const mappedSongs: Song[] = rows.map((row: any, index: number) => ({
                id: index + Date.now(), // Unique ID generation
                title: row.Title,
                artist: row.RequestedBy, // Mapping "RequestedBy" from API to "artist" in local state
                votes: row.Reactions || 0,
                link: row.Link === "No Link" ? undefined : row.Link
            }));
            
            setRequests(mappedSongs);
        }
      } catch (error) {
        console.error("Error fetching songs:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSongs();
  }, []);

  // --- 2. POST Request (Add Item) ---
  const saveToGoogleSheet = async (song: Song) => {
    if (!GOOGLE_SCRIPT_URL) return;

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors", 
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "add",
                Title: song.title,
                RequestedBy: song.artist, 
                Link: song.link || "",
                Reactions: song.votes
            })
        });
        console.log("Song added to sheet");
    } catch (error) {
        console.error("Error saving to sheet", error);
    }
  };

  // --- 3. POST Request (Update Item - Increment Vote) ---
  const handleVote = async (song: Song) => {
    // Optimistic UI Update
    setRequests(prev => prev.map(s => 
        s.title === song.title ? { ...s, votes: s.votes + 1 } : s
    ));

    if (!GOOGLE_SCRIPT_URL) return;

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "update",
                Title: song.title,
                incrementReactions: 1
            })
        });
        console.log("Vote recorded");
    } catch (error) {
        console.error("Error recording vote", error);
    }
  };

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (songName) {
      setIsSubmitting(true);
      
      // Default to "Anonymous" if artistName is empty
      const requesterName = artistName.trim() || "Anonymous";

      const newSong = {
        id: Date.now(),
        title: songName,
        artist: requesterName,
        votes: 1,
        link: songLink || undefined
      };
      
      // Optimistic UI update
      setRequests(prev => [...prev, newSong]);

      // Send to API
      await saveToGoogleSheet(newSong);

      setSongName('');
      setArtistName('');
      setSongLink('');
      setIsSubmitting(false);
      alert("Song requested! It has been added to our list.");
    }
  };

  const exportToExcel = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Rank,Song Title,Requested By,Votes,Link\n";

    const sortedRequests = [...requests].sort((a,b) => b.votes - a.votes);
    sortedRequests.forEach((song, index) => {
        const row = [
            index + 1,
            `"${song.title.replace(/"/g, '""')}"`,
            `"${song.artist.replace(/"/g, '""')}"`,
            song.votes,
            `"${song.link || ''}"`
        ].join(",");
        csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Wedding_Playlist_Requests.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const SongSkeleton = () => (
    <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 animate-pulse">
        <div className="flex items-center gap-4 flex-1">
            <div className="w-4 h-4 bg-white/10 rounded"></div>
            <div className="flex-1 space-y-2">
                <div className="h-4 bg-white/10 rounded w-3/4"></div>
                <div className="h-3 bg-white/10 rounded w-1/2"></div>
            </div>
        </div>
        <div className="w-8 h-8 bg-white/10 rounded-full"></div>
    </div>
  );

  // Filter requests based on search query
  const filteredRequests = requests.filter(req => 
    req.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    req.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <section id="music" className="py-24 px-4 bg-cream relative overflow-hidden">
        {/* Background Decorative Element */}
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-96 h-96 bg-gold-200/20 rounded-full blur-3xl -z-10"></div>

        <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
                <h2 className={`${fontClass} text-3xl md:text-5xl text-deepGreen-800 mb-4 flex items-center justify-center gap-3`}>
                    <Music className="w-8 h-8 text-gold-600" />
                    {t('weddingPlaylist')}
                </h2>
                <div className="w-24 h-1 bg-gold-400 mx-auto rounded-full"></div>
                <p className={`${fontClass} mt-4 text-gray-600 italic text-lg opacity-80 max-w-2xl mx-auto`}>
                    {t('musicSubtext')}
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                
                {/* Embedded Playlist Mockup */}
                <div className="bg-deepGreen-900 rounded-xl p-6 shadow-2xl text-white transform hover:scale-[1.01] transition duration-300 flex flex-col h-[500px] md:h-[600px] border border-gold-400/20">
                    <div className="flex items-center justify-between mb-4 flex-shrink-0">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-gradient-to-br from-gold-400 to-gold-600 rounded-lg flex items-center justify-center shadow-lg">
                                <Music className="w-8 h-8 text-deepGreen-900" />
                            </div>
                            <div>
                                <h3 className={`${fontClass} text-xl text-gold-100`}>{t('songRequests')}</h3>
                                <p className="text-sm text-gold-200/60">{t('curatedForDay')}</p>
                            </div>
                        </div>
                        
                        <div className="flex gap-2">
                            <button 
                                onClick={exportToExcel}
                                className="p-2 bg-white/10 rounded-full hover:bg-gold-400 hover:text-deepGreen-900 transition-colors group"
                                title="Download as Excel/CSV"
                            >
                                <FileSpreadsheet className="w-6 h-6" />
                            </button>
                            <div className="p-2">
                                <PlayCircle className="w-10 h-10 text-gold-400 hover:text-gold-200 cursor-pointer transition" />
                            </div>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="mb-4 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gold-400" />
                        <input 
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            disabled={isLoading}
                            placeholder={t('searchRequests')}
                            className="w-full bg-white/10 border border-gold-400/20 rounded-full py-2 pl-10 pr-4 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-gold-400 transition disabled:opacity-50"
                        />
                    </div>

                    <div className="space-y-4 overflow-y-auto pr-2 flex-grow [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gold-400 [&::-webkit-scrollbar-thumb]:rounded-full">
                        {isLoading ? (
                            <>
                                <SongSkeleton />
                                <SongSkeleton />
                                <SongSkeleton />
                                <SongSkeleton />
                            </>
                        ) : filteredRequests.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-40 text-gray-400 text-center">
                                {searchQuery ? (
                                    <>
                                        <Search className="w-12 h-12 mb-2 opacity-20" />
                                        <p className="font-serif italic">{t('noSongsFound')}</p>
                                    </>
                                ) : (
                                    <>
                                        <Music className="w-12 h-12 mb-2 opacity-20" />
                                        <p className="font-serif italic">{t('noSongsRequested')}</p>
                                        <p className="text-xs">{t('beTheFirst')}</p>
                                    </>
                                )}
                            </div>
                        ) : (
                            filteredRequests.sort((a,b) => b.votes - a.votes).map((song, i) => {
                                const spotifyId = song.link ? getSpotifyId(song.link) : null;
                                
                                return (
                                    <div key={song.id} className="flex flex-col p-3 rounded-lg bg-white/5 hover:bg-white/10 transition group border border-transparent hover:border-gold-400/30">
                                        <div className="flex items-center justify-between w-full">
                                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                                <span className="text-gold-400 font-mono w-4 flex-shrink-0 text-center">{i + 1}</span>
                                                <div className="truncate">
                                                    <div className="flex items-center gap-2">
                                                        <p className="font-semibold text-white group-hover:text-gold-200 transition truncate">
                                                            {song.title}
                                                        </p>
                                                        {song.link && !spotifyId && (
                                                            <a 
                                                                href={song.link} 
                                                                target="_blank" 
                                                                rel="noopener noreferrer"
                                                                className="text-gold-400 hover:text-white transition-colors flex-shrink-0"
                                                                title="Open Link"
                                                            >
                                                                <ExternalLink className="w-3 h-3" />
                                                            </a>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-gray-400 truncate">{song.artist}</p>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => handleVote(song)}
                                                className="flex items-center gap-1.5 text-xs text-gold-400/80 hover:text-red-400 font-mono flex-shrink-0 ml-2 bg-black/20 px-2 py-1 rounded-full transition-colors group/vote"
                                                title="Vote for this song"
                                            >
                                                <Heart className="w-3 h-3 group-hover/vote:fill-current" />
                                                {song.votes}
                                            </button>
                                        </div>

                                        {/* Embedded Player */}
                                        {spotifyId && (
                                            <div className="mt-3 w-full animate-fade-in">
                                                <iframe 
                                                    style={{borderRadius: "12px"}} 
                                                    src={`https://open.spotify.com/embed/track/${spotifyId}?utm_source=generator&theme=0`} 
                                                    width="100%" 
                                                    height="80" 
                                                    frameBorder="0" 
                                                    allowFullScreen 
                                                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
                                                    loading="lazy"
                                                ></iframe>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                    
                    <button 
                        onClick={exportToExcel}
                        className={`mt-4 w-full py-2 flex items-center justify-center gap-2 text-xs ${fontClass} uppercase tracking-widest text-gold-400/50 hover:text-gold-400 transition flex-shrink-0`}
                    >
                        <Download className="w-3 h-3" /> {t('downloadCsv')}
                    </button>
                </div>

                {/* Request Form */}
                <div className="bg-white rounded-xl p-8 shadow-xl border border-gold-100 h-auto md:h-[600px] relative overflow-visible flex flex-col justify-center">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gold-400 rounded-t-xl"></div>
                    
                    <div className="flex items-center gap-3 mb-2">
                        <Mic2 className="w-6 h-6 text-gold-600" />
                        <h3 className={`${fontClass} text-2xl text-deepGreen-800`}>{t('requestASong')}</h3>
                    </div>
                    
                    {/* Input Matters Message Block */}
                    <div className="bg-gold-50 p-4 rounded-lg border border-gold-200 mb-6 flex items-start gap-3">
                        <Sparkles className="w-5 h-5 text-gold-600 flex-shrink-0 mt-0.5" />
                        <p className={`text-sm text-deepGreen-900 ${fontClass}`}>
                            {t('inputMatters')}
                        </p>
                    </div>
                    
                    <form onSubmit={handleRequest} className="space-y-4">
                        {/* Song Title with Autocomplete */}
                        <div className="relative" ref={wrapperRef}>
                            <label className={`block text-sm font-bold text-gray-700 mb-1 ${fontClass}`}>{t('songTitleLabel')}</label>
                            <div className="relative">
                                <input 
                                    type="text"
                                    required
                                    value={songName}
                                    onChange={(e) => {
                                        setSongName(e.target.value);
                                        // If user clears input, clear suggestions
                                        if (e.target.value.length === 0) {
                                            setShowSuggestions(false);
                                        }
                                    }}
                                    onFocus={() => {
                                        if (suggestions.length > 0) setShowSuggestions(true);
                                    }}
                                    placeholder={t('songTitlePlaceholder')}
                                    className="w-full border-2 border-gray-100 rounded-lg p-3 pr-10 focus:border-gold-400 focus:outline-none transition"
                                    autoComplete="off"
                                />
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                    {isSearchingSpotify ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Music className="w-4 h-4" />
                                    )}
                                </div>
                            </div>
                            
                            {/* Autocomplete Dropdown */}
                            {showSuggestions && suggestions.length > 0 && (
                                <ul className="absolute z-50 w-full bg-white mt-1 rounded-lg shadow-xl border border-gold-400/20 max-h-60 overflow-y-auto animate-fade-in-up">
                                    {suggestions.map((track) => (
                                        <li 
                                            key={track.id}
                                            onClick={() => selectTrack(track)}
                                            className="p-3 hover:bg-gold-100 cursor-pointer flex items-center gap-3 border-b border-gray-50 last:border-0 transition-colors"
                                        >
                                            <div className="w-10 h-10 bg-gray-200 rounded flex-shrink-0 overflow-hidden">
                                                {track.album.images[2] ? (
                                                    <img src={track.album.images[2].url} alt={track.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-deepGreen-900 text-gold-400">
                                                        <Music className="w-5 h-5" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-deepGreen-900 truncate">{track.name}</p>
                                                <p className="text-xs text-gray-500 truncate">{track.artists.map(a => a.name).join(', ')}</p>
                                            </div>
                                        </li>
                                    ))}
                                    <li className="p-2 text-center text-xs text-gray-400 bg-gray-50">
                                        Powered by Spotify
                                    </li>
                                </ul>
                            )}
                            {spotifyNotice && (
                                <p className="mt-1.5 text-xs text-amber-700/80 italic">
                                    {spotifyNotice}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className={`block text-sm font-bold text-gray-700 mb-1 ${fontClass}`}>{t('artistLabel')}</label>
                            <input 
                                type="text"
                                // Removed required attribute
                                value={artistName}
                                onChange={(e) => setArtistName(e.target.value)}
                                placeholder={t('artistPlaceholder')}
                                className="w-full border-2 border-gray-100 rounded-lg p-3 focus:border-gold-400 focus:outline-none transition"
                            />
                        </div>
                        <div>
                            <label className={`block text-sm font-bold text-gray-700 mb-1 flex items-center gap-2 ${fontClass}`}>
                                {t('linkLabel')} <span className="text-gray-400 font-normal text-xs font-body">(Optional)</span>
                            </label>
                            <div className="relative">
                                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input 
                                    type="url"
                                    value={songLink}
                                    onChange={(e) => setSongLink(e.target.value)}
                                    placeholder="https://open.spotify.com/..."
                                    className="w-full border-2 border-gray-100 rounded-lg p-3 pl-10 focus:border-gold-400 focus:outline-none transition text-sm"
                                />
                            </div>
                        </div>
                        
                        <button 
                            type="submit" 
                            disabled={isSubmitting}
                            className={`w-full bg-deepGreen-900 text-gold-100 py-4 rounded-lg font-bold hover:bg-deepGreen-800 transition flex items-center justify-center gap-2 group mt-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed ${fontClass}`}
                        >
                            {isSubmitting ? (
                                <span className="animate-pulse">{t('sending')}</span>
                            ) : (
                                <>
                                    <Plus className="w-5 h-5 group-hover:rotate-90 transition duration-300" />
                                    {t('addToQueue')}
                                </>
                            )}
                        </button>
                    </form>
                    
                    <p className={`mt-6 text-xs text-center text-gray-400 italic ${fontClass}`}>
                        {t('reviewNote')}
                    </p>
                </div>

            </div>
        </div>
    </section>
  );
};

export default MusicRequest;
