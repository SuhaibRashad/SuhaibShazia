
import React, { useState, useEffect, useRef } from 'react';
import { Users, X, User, List, Network, Heart, Crown, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { familyData } from '../../data/familyData';
import { FamilyMember } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

export const FamilyNode: React.FC<{ member: FamilyMember, onClick: (m: FamilyMember) => void, isSelected: boolean }> = ({ member, onClick, isSelected }) => {
  const isCouple = member.role === 'self';
  const { t, language } = useLanguage();
  const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';

  // Translate relation if key exists, else fallback to raw English
  const translatedRelation = t(member.relation as any) || member.relation;

  return (
    <button 
      onClick={() => onClick(member)}
      className={`
        relative group flex flex-col items-center justify-center p-4 transition-all duration-300
        ${isSelected ? 'scale-110' : 'hover:scale-105'}
      `}
    >
      {isCouple && (
        <div className="absolute -top-4 z-10 animate-bounce-slow">
            <Crown className="w-8 h-8 text-gold-400 fill-gold-400 drop-shadow-md" />
        </div>
      )}
      
      <div className={`
        relative w-16 h-16 md:w-20 md:h-20 rounded-full border-2 flex items-center justify-center shadow-lg overflow-hidden bg-cream
        ${isSelected || isCouple ? 'border-gold-400 ring-4 ring-gold-400/20' : 'border-deepGreen-800 group-hover:border-gold-400'}
        transition-all duration-300 shrink-0
      `}>
        {member.image ? (
          <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
        ) : (
          <span className={`${fontClass} text-lg md:text-xl font-bold ${isSelected ? 'text-gold-600' : 'text-deepGreen-900'}`}>
            {member.initials}
          </span>
        )}
        
        {/* Shine effect for couple */}
        {isCouple && (
            <div className="absolute inset-0 bg-gradient-to-tr from-gold-400/0 via-gold-400/20 to-gold-400/0 animate-shimmer" style={{ backgroundSize: '200% 100%' }}></div>
        )}
      </div>

      <span className={`
        mt-3 text-xs ${fontClass} font-bold px-3 py-1.5 rounded-full shadow-sm backdrop-blur-sm border whitespace-normal text-center max-w-[120px] leading-tight min-h-[28px] flex items-center justify-center transition-colors
        ${isSelected || isCouple 
            ? 'bg-gold-400 text-deepGreen-900 border-gold-600' 
            : 'bg-white/90 text-deepGreen-900 border-gold-400/10 group-hover:border-gold-400/50'}
      `}>
        {translatedRelation}
      </span>
    </button>
  );
};

export const RelationsMap: React.FC<{ onClickMember: (m: FamilyMember) => void }> = ({ onClickMember }) => {
    const [hoveredNode, setHoveredNode] = useState<string | null>(null);
    const [zoom, setZoom] = useState(1);
    const containerRef = useRef<HTMLDivElement>(null);
    const { t, language } = useLanguage();

    const fontFamily = language === 'ta' ? '"Noto Sans Tamil"' : language === 'ur' ? '"Noto Nastaliq Urdu"' : '"Cinzel"';
    const isNative = language !== 'en';

    // Responsive Initial Zoom - Dynamic Calculation
    useEffect(() => {
        const handleResize = () => {
            const containerWidth = containerRef.current?.offsetWidth || window.innerWidth;
            // The SVG map is approx 1190px wide. We want to fit it with some padding.
            const fitScale = (containerWidth - 20) / 1190; 
            // Clamp scale between 0.3 and 1
            const initialZoom = Math.min(Math.max(fitScale, 0.3), 1);
            setZoom(initialZoom);
        };

        // Small timeout to ensure container is rendered
        setTimeout(handleResize, 100);
        
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.2, 2.5));
    const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.2, 0.3)); 
    const handleReset = () => {
        const containerWidth = containerRef.current?.offsetWidth || window.innerWidth;
        const fitScale = (containerWidth - 20) / 1190;
        setZoom(Math.min(Math.max(fitScale, 0.3), 1));
    };

    const RenderNode = ({ id, x, y, label, scale = 1 }: { id: string, x: number, y: number, label: string, scale?: number }) => {
        const member = familyData.find(m => m.id === id);
        if (!member) return null;
        
        const isGroomSide = member.side === 'groom';
        const isHovered = hoveredNode === id;
        const isCouple = member.role === 'self';
        
        // Dynamic Styles
        const strokeColor = isGroomSide ? '#4D1426' : '#DFC27D'; 
        const gradientId = isGroomSide ? 'url(#groom-gradient)' : 'url(#bride-gradient)';
        const textColor = '#4D1426';

        const baseRadius = 35;
        const radius = baseRadius * scale;
        const fontSize = 14 * scale;

        // Translate the label (relation)
        const displayLabel = t(label as any) || label;
        
        // Adjust for native languages (wider pills, smaller text, no uppercase)
        const pillPadding = isNative ? 70 : 40; // Much wider for native langs
        const labelFontSize = isNative ? "8" : "9";
        const labelDy = language === 'ur' ? '4' : '0'; // Adjust vertical alignment for Urdu

        return (
            <g 
                transform={`translate(${x}, ${y})`} 
                onClick={(e) => { e.stopPropagation(); onClickMember(member); setHoveredNode(id); }}
                onMouseEnter={() => setHoveredNode(id)}
                onMouseLeave={() => setHoveredNode(null)}
                className="cursor-pointer group"
                style={{ transition: 'all 0.3s ease' }}
            >
                {/* Glow effect on hover */}
                <circle 
                    r={radius + 8} 
                    fill="url(#gold-glow)" 
                    opacity={isHovered ? 0.6 : 0} 
                    className="transition-opacity duration-300"
                />
                
                {/* Crown for Couple */}
                {isCouple && (
                   <g transform={`translate(-12, -${radius + 24})`}>
                       <Crown className="w-6 h-6 text-gold-400 fill-gold-400" />
                       <foreignObject width="24" height="24">
                           <Crown className="w-full h-full text-gold-400 fill-gold-400 animate-pulse-slow" />
                       </foreignObject>
                   </g>
                )}

                {/* Outer Ring */}
                <circle 
                    r={radius + 3} 
                    fill="none" 
                    stroke={strokeColor} 
                    strokeWidth={isHovered ? 2 : 1}
                    strokeDasharray="4 2"
                    className={`${isHovered ? 'animate-spin-slow' : ''} opacity-50`}
                />

                {/* Main Node Circle */}
                <circle 
                    r={radius} 
                    fill="#FBF9F5" 
                    stroke={strokeColor} 
                    strokeWidth={2} 
                    className="shadow-md filter drop-shadow-lg"
                />

                {/* Inner Fill for Initials Background */}
                <circle 
                    r={radius - 4} 
                    fill={gradientId}
                    opacity="0.1"
                />
                
                {/* Initials */}
                <text 
                    dy={language === 'ur' ? ".5em" : ".35em"} 
                    textAnchor="middle" 
                    fill={textColor} 
                    fontSize={fontSize} 
                    fontWeight="bold" 
                    fontFamily={fontFamily}
                >
                    {member.initials}
                </text>

                {/* Label Pill */}
                {/* Dynamically adjust width based on language to prevent overflow */}
                <rect 
                    x={-radius - (pillPadding/2)} 
                    y={radius + 10} 
                    width={(radius * 2) + pillPadding} 
                    height={20} 
                    rx="10" 
                    fill="white" 
                    stroke={strokeColor} 
                    strokeWidth="0.5" 
                    filter="url(#drop-shadow)" 
                />
                <text 
                    y={radius + 24} 
                    dy={labelDy}
                    textAnchor="middle" 
                    fill="#4D1426" 
                    fontSize={labelFontSize} 
                    fontWeight="bold" 
                    fontFamily={fontFamily} 
                    letterSpacing={isNative ? "0" : "0.5px"}
                >
                    {isNative ? displayLabel : displayLabel.toUpperCase()}
                </text>
            </g>
        );
    }

    const ConnectionPath = ({ d, color = "#DFC27D", dashed = false, animated = false }: { d: string, color?: string, dashed?: boolean, animated?: boolean }) => (
        <path 
            d={d} 
            stroke={color} 
            strokeWidth="1.5" 
            fill="none" 
            strokeDasharray={dashed ? "5,5" : "none"}
            strokeLinecap="round"
            className={animated ? "animate-pulse-gold" : ""}
            opacity="0.6"
        />
    );

    // Helpers to check if node exists
    const hasNode = (id: string) => familyData.some(m => m.id === id);

    // Find currently hovered member for the tooltip
    const hoveredMember = familyData.find(f => f.id === hoveredNode);
    
    // Translated relation and details for tooltip
    const hoveredRelation = hoveredMember ? (t(hoveredMember.relation as any) || hoveredMember.relation) : "";
    const hoveredDetails = hoveredMember ? (t(('detail_' + hoveredMember.id) as any) || hoveredMember.details) : "";

    return (
        <div ref={containerRef} className="w-full h-full min-h-[500px] bg-[#FBF9F5] relative overflow-hidden flex flex-col" onClick={() => setHoveredNode(null)}>
             {/* Background Pattern */}
             <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0" 
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%234D1426' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}
             ></div>

             {/* Zoom Controls - Fixed Bottom Right */}
             <div className={`absolute right-4 z-40 flex flex-col gap-2 pointer-events-auto transition-all duration-300 ${hoveredMember ? 'bottom-40 md:bottom-4' : 'bottom-4'}`}>
                <button 
                    onClick={handleReset} 
                    className="p-3 bg-white rounded-full shadow-lg border border-gray-200 text-deepGreen-900 hover:bg-gold-100 transition active:scale-95" 
                    title="Fit to Screen"
                >
                    <RotateCcw className="w-5 h-5" />
                </button>
                <button 
                    onClick={handleZoomIn} 
                    className="p-3 bg-deepGreen-900 rounded-full shadow-lg text-gold-100 hover:bg-deepGreen-800 transition active:scale-95" 
                    title="Zoom In"
                >
                    <ZoomIn className="w-5 h-5" />
                </button>
                <button 
                    onClick={handleZoomOut} 
                    className="p-3 bg-deepGreen-900 rounded-full shadow-lg text-gold-100 hover:bg-deepGreen-800 transition active:scale-95" 
                    title="Zoom Out"
                >
                    <ZoomOut className="w-5 h-5" />
                </button>
             </div>

             {/* Tooltip Overlay */}
             {hoveredMember && (
                 <>
                    {/* Desktop Tooltip: Top Right */}
                    <div className="hidden md:block absolute top-4 right-4 z-50 animate-fade-in-up">
                        <div className="bg-white/95 backdrop-blur-md border border-gold-400/30 px-6 py-4 rounded-xl shadow-2xl text-center min-w-[220px] pointer-events-auto">
                            <p className="font-heading text-deepGreen-900 font-bold text-lg">{hoveredMember.name}</p>
                            <p className={`font-mono text-gold-600 text-xs ${isNative ? '' : 'uppercase tracking-wider'} mb-2`}>
                                {hoveredRelation}
                            </p>
                            <div className="h-px w-10 bg-gold-400/20 mx-auto my-2"></div>
                            <p className="font-serif italic text-gray-500 text-sm">"{hoveredDetails}"</p>
                        </div>
                    </div>

                    {/* Mobile Tooltip: Bottom Sheet */}
                    <div className="md:hidden absolute bottom-0 left-0 right-0 z-50 animate-fade-in-up">
                        <div className="bg-white/95 backdrop-blur-md border-t-2 border-gold-400 rounded-t-2xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] p-6 text-center pointer-events-auto">
                             <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4"></div>
                             <p className="font-heading text-deepGreen-900 font-bold text-lg">{hoveredMember.name}</p>
                             <p className={`font-mono text-gold-600 text-xs ${isNative ? '' : 'uppercase tracking-wider'} mb-2`}>
                                {hoveredRelation}
                             </p>
                             <div className="h-px w-16 bg-gold-400/30 mx-auto my-3"></div>
                             <p className="font-serif italic text-gray-600 text-sm">"{hoveredDetails}"</p>
                        </div>
                    </div>
                 </>
             )}
             
             {/* Scrollable Area */}
             <div className="flex-1 overflow-auto custom-scrollbar relative cursor-move p-0 flex items-center justify-center">
                <div 
                    style={{ 
                        transform: `scale(${zoom})`, 
                        transformOrigin: 'center center', 
                        width: '1190px', 
                        height: '860px',
                        minWidth: '1190px', 
                        minHeight: '860px',
                    }}
                    className="transition-transform duration-300 ease-out flex-shrink-0"
                >

                     <svg width="1190" height="860" viewBox="-120 0 1190 860" className="w-full h-full drop-shadow-xl select-none">
                         <defs>
                            <linearGradient id="groom-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#4D1426" />
                                <stop offset="100%" stopColor="#6B1E36" />
                            </linearGradient>
                            <linearGradient id="bride-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#DFC27D" />
                                <stop offset="100%" stopColor="#F2E4C1" />
                            </linearGradient>
                            <filter id="drop-shadow" x="-20%" y="-20%" width="140%" height="140%">
                                <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
                                <feOffset dx="1" dy="1" result="offsetblur"/>
                                <feComponentTransfer>
                                    <feFuncA type="linear" slope="0.3"/>
                                </feComponentTransfer>
                                <feMerge> 
                                    <feMergeNode/>
                                    <feMergeNode in="SourceGraphic"/> 
                                </feMerge>
                            </filter>
                            <radialGradient id="gold-glow">
                                <stop offset="0%" stopColor="#DFC27D" stopOpacity="0.8" />
                                <stop offset="100%" stopColor="#DFC27D" stopOpacity="0" />
                            </radialGradient>
                         </defs>

                         {/* --- CONNECTIONS (Bezier Curves) --- */}
                         
                         {/* GROOM SIDE */}
                         {hasNode('g-father') && (
                             <>
                                {hasNode('g-p-grandpa') && <ConnectionPath d="M150 180 C 150 250, 180 250, 200 320" color="#4D1426" dashed />}
                                {hasNode('g-p-grandma') && <ConnectionPath d="M250 180 C 250 250, 220 250, 200 320" color="#4D1426" dashed />}
                             </>
                         )}

                         {hasNode('g-mother') && (
                             <>
                                {hasNode('g-m-grandpa') && <ConnectionPath d="M350 180 C 350 250, 380 250, 400 320" color="#4D1426" dashed />}
                                {hasNode('g-m-grandma') && <ConnectionPath d="M450 180 C 450 250, 420 250, 400 320" color="#4D1426" dashed />}
                             </>
                         )}

                         {hasNode('g-father') && hasNode('g-mother') && (
                            <path d="M200 320 L 400 320" stroke="#4D1426" strokeWidth="1" opacity="0.4" />
                         )}
                         
                         <ConnectionPath d="M300 320 C 300 400, 300 400, 300 520" color="#4D1426" />
                         {hasNode('g-sib1') && <ConnectionPath d="M300 320 C 300 400, 115 400, 115 520" color="#4D1426" dashed />}
                         {hasNode('g-sib2') && <ConnectionPath d="M300 320 C 300 400, 215 550, 215 675" color="#4D1426" dashed />}

                         {/* Qubaib & Anjummunissa Marriage + Baby Ayzal */}
                         {hasNode('g-sib1') && hasNode('g-sib1-spouse') && (
                             <>
                                <ConnectionPath d="M-45 520 L 115 520" color="#DFC27D" />
                                <foreignObject x="26" y="511" width="18" height="18">
                                    <Heart className="w-full h-full text-gold-400 fill-gold-400" />
                                </foreignObject>
                             </>
                         )}
                         {hasNode('g-sib1-child') && (
                             <ConnectionPath d="M35 529 L 35 675" color="#DFC27D" dashed />
                         )}


                         {/* BRIDE SIDE */}
                         {hasNode('b-father') && (
                             <>
                                {hasNode('b-p-grandpa') && <ConnectionPath d="M600 180 C 600 250, 630 250, 650 320" color="#DFC27D" dashed />}
                                {hasNode('b-p-grandma') && <ConnectionPath d="M700 180 C 700 250, 670 250, 650 320" color="#DFC27D" dashed />}
                             </>
                         )}

                         {hasNode('b-mother') && (
                             <>
                                {hasNode('b-m-grandpa') && <ConnectionPath d="M800 180 C 800 250, 830 250, 850 320" color="#DFC27D" dashed />}
                                {hasNode('b-m-grandma') && <ConnectionPath d="M900 180 C 900 250, 870 250, 850 320" color="#DFC27D" dashed />}
                             </>
                         )}

                         {hasNode('b-father') && hasNode('b-mother') && (
                             <path d="M650 320 L 850 320" stroke="#DFC27D" strokeWidth="1" opacity="0.4" />
                         )}

                         <ConnectionPath d="M750 320 C 750 400, 750 400, 750 520" color="#DFC27D" />
                         {hasNode('b-sib1') && <ConnectionPath d="M750 320 C 750 400, 950 400, 950 520" color="#DFC27D" dashed />}
                         {hasNode('b-sib2') && <ConnectionPath d="M750 320 C 750 400, 850 550, 850 650" color="#DFC27D" dashed />}


                         {/* THE BLESSED UNION */}
                         <path 
                            d="M300 520 C 450 620, 600 620, 750 520" 
                            stroke="url(#bride-gradient)" 
                            strokeWidth="3" 
                            fill="none" 
                            strokeLinecap="round"
                            className="animate-pulse-gold"
                         />
                         
                         <foreignObject x="510" y="575" width="30" height="30">
                            <Heart className="w-full h-full text-gold-400 fill-gold-400 animate-pulse-slow" />
                         </foreignObject>
                         
                         <text x="525" y="625" textAnchor="middle" fill="#B3934B" fontSize="12" fontStyle="italic" fontWeight="bold" fontFamily={fontFamily} letterSpacing="1px">
                            {t('blessedUnion')}
                         </text>


                         {/* --- NODES --- */}
                         
                         {/* LEVEL 1: GRANDPARENTS (Scale 0.75, increased spacing) */}
                         <RenderNode id="g-p-grandpa" x={150} y={180} label="Grandfather" scale={0.75} />
                         <RenderNode id="g-p-grandma" x={250} y={180} label="Grandmother" scale={0.75} />
                         <RenderNode id="g-m-grandpa" x={350} y={180} label="Grandfather" scale={0.75} />
                         <RenderNode id="g-m-grandma" x={450} y={180} label="Grandmother" scale={0.75} />

                         <RenderNode id="b-p-grandpa" x={600} y={180} label="Grandfather" scale={0.75} />
                         <RenderNode id="b-p-grandma" x={700} y={180} label="Grandmother" scale={0.75} />
                         <RenderNode id="b-m-grandpa" x={800} y={180} label="Grandfather" scale={0.75} />
                         <RenderNode id="b-m-grandma" x={900} y={180} label="Grandmother" scale={0.75} />


                         {/* LEVEL 2: PARENTS */}
                         <RenderNode id="g-father" x={200} y={320} label="Father of Groom" />
                         <RenderNode id="g-mother" x={400} y={320} label="Mother of Groom" />
                         
                         <RenderNode id="b-father" x={650} y={320} label="Father of Bride" />
                         <RenderNode id="b-mother" x={850} y={320} label="Mother of Bride" />

                         {/* LEVEL 3: COUPLE, SIBLINGS & BROTHER'S FAMILY */}
                         <RenderNode id="g-sib1-spouse" x={-45} y={520} label="Sister-in-law" scale={0.8} />
                         <RenderNode id="g-sib1" x={115} y={520} label="Brother of Groom" scale={0.85} />
                         <RenderNode id="g-sib1-child" x={35} y={675} label="Niece" scale={0.75} />
                         <RenderNode id="g-sib2" x={215} y={675} label="Brother of Groom" scale={0.85} />

                         <RenderNode id="g-self" x={300} y={520} label="Groom" scale={1.3} />

                         <RenderNode id="b-sib1" x={950} y={520} label="Sister of Bride" scale={0.9} />
                         <RenderNode id="b-sib2" x={850} y={650} label="Sister of Bride" scale={0.9} />

                         <RenderNode id="b-self" x={750} y={520} label="Bride" scale={1.3} />

                         {/* Decorative Corner Flourish */}
                         <path d="M50 800 Q 100 750 150 800" stroke="#DFC27D" strokeWidth="1" fill="none" opacity="0.2" />
                         <path d="M50 800 Q 70 720 120 750" stroke="#DFC27D" strokeWidth="1" fill="none" opacity="0.1" />
                         <path d="M950 100 Q 900 150 850 100" stroke="#4D1426" strokeWidth="1" fill="none" opacity="0.2" />

                     </svg>
                 </div>
             </div>
             
             <div className="absolute bottom-4 left-4 text-[10px] text-gray-400 font-mono pointer-events-none md:block hidden">
                 * {hoveredMember ? hoveredDetails : t('tapDetails')}
             </div>
        </div>
    )
}

export const FamilyTreeModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const [activeTab, setActiveTab] = useState<'groom' | 'bride'>('groom');
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('map'); 
  const { t, language } = useLanguage();
  const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';
  const bodyFontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-serif';

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
  }, [isOpen]);

  if (!isOpen) return null;

  const groomFamily = familyData.filter(m => m.side === 'groom');
  const brideFamily = familyData.filter(m => m.side === 'bride');
  
  const renderTree = (members: FamilyMember[]) => {
    // Hierarchy: Grandparents -> Parents -> Couple & Siblings -> Brother's Family (Spouse & Child)
    const grandparents = members.filter(m => m.role === 'grandparent');
    const parents = members.filter(m => m.role === 'parent');
    const siblingsAndSelf = members.filter(m => m.role === 'self' || m.role === 'sibling');
    const extendedFamily = members.filter(m => m.role === 'spouse' || m.role === 'child');

    return (
      <div className="flex flex-col items-center w-full py-8 relative animate-fade-in">
        
        {/* Grandparents Row */}
        {grandparents.length > 0 && (
            <>
                <h4 className={`${fontClass} text-gold-600/50 text-xs uppercase tracking-[0.2em] mb-4`}>{t('grandparents')}</h4>
                <div className="flex flex-wrap justify-center gap-6 md:gap-10 relative z-10 mb-8">
                {grandparents.map(gp => (
                    <FamilyNode 
                        key={gp.id} 
                        member={gp} 
                        onClick={setSelectedMember} 
                        isSelected={selectedMember?.id === gp.id} 
                    />
                ))}
                </div>
                {/* Connector Line GP -> P */}
                <div className="w-px h-8 bg-gold-400/50 mb-4 -mt-8"></div>
            </>
        )}

        {/* Parents Row */}
        <h4 className={`${fontClass} text-gold-600/50 text-xs uppercase tracking-[0.2em] mb-4`}>{t('parents')}</h4>
        <div className="flex flex-wrap justify-center gap-8 md:gap-16 relative z-10">
           {parents.map(p => (
             <FamilyNode 
                key={p.id} 
                member={p} 
                onClick={setSelectedMember} 
                isSelected={selectedMember?.id === p.id} 
             />
           ))}
        </div>

        {/* Connector Lines */}
        {parents.length > 0 && siblingsAndSelf.length > 0 && (
          <div className="w-full h-12 relative -mt-4 mb-4 pointer-events-none">
             {/* Vertical Line from Parents */}
             <div className="absolute left-1/2 -translate-x-1/2 top-4 w-px h-8 bg-gold-400"></div>
          </div>
        )}

        {/* Couple & Siblings Row */}
        <h4 className={`${fontClass} text-gold-600/50 text-xs uppercase tracking-[0.2em] mb-4`}>{t('coupleSiblings')}</h4>
        <div className="flex flex-wrap justify-center gap-6 relative z-10">
           {siblingsAndSelf.map(o => (
             <FamilyNode 
                key={o.id} 
                member={o} 
                onClick={setSelectedMember} 
                isSelected={selectedMember?.id === o.id} 
             />
           ))}
        </div>

        {/* Brother's Family (Sister-in-law & Niece) */}
        {extendedFamily.length > 0 && (
            <>
                <div className="w-px h-8 bg-gold-400/50 my-4"></div>
                <h4 className={`${fontClass} text-gold-600/50 text-xs uppercase tracking-[0.2em] mb-4`}>{t('brotherFamily')}</h4>
                <div className="flex flex-wrap justify-center gap-6 relative z-10">
                    {extendedFamily.map(e => (
                        <FamilyNode 
                            key={e.id} 
                            member={e} 
                            onClick={setSelectedMember} 
                            isSelected={selectedMember?.id === e.id} 
                        />
                    ))}
                </div>
            </>
        )}
      </div>
    );
  };

  const selectedMemberDetails = selectedMember ? (t(('detail_' + selectedMember.id) as any) || selectedMember.details) : "";

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-deepGreen-900/95 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative w-full max-w-6xl bg-cream rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[85vh] md:h-[90vh] animate-fade-in-up border border-gold-400/30">
        
        {/* Header */}
        <div className="bg-deepGreen-900 p-4 md:p-6 flex justify-between items-center shrink-0 border-b border-gold-400/20">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-gold-400" />
            <h2 className={`${fontClass} text-xl md:text-2xl text-gold-100`}>{t('familyTree')}</h2>
          </div>
          
          <div className="flex items-center gap-3">
             {/* View Switcher Desktop */}
             <div className="hidden md:flex bg-deepGreen-800 rounded-lg p-1 border border-gold-400/30">
                 <button 
                    onClick={() => setViewMode('list')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-heading uppercase transition-all ${viewMode === 'list' ? 'bg-gold-400 text-deepGreen-900' : 'text-gold-200 hover:text-white'}`}
                 >
                    <List className="w-4 h-4" /> {t('listView')}
                 </button>
                 <button 
                    onClick={() => setViewMode('map')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-heading uppercase transition-all ${viewMode === 'map' ? 'bg-gold-400 text-deepGreen-900' : 'text-gold-200 hover:text-white'}`}
                 >
                    <Network className="w-4 h-4" /> {t('mapView')}
                 </button>
             </div>

             <button onClick={onClose} className="p-2 bg-white/10 rounded-full hover:bg-white/20 text-gold-100 transition">
                <X className="w-5 h-5" />
             </button>
          </div>
        </div>

        {/* Mobile View Switcher */}
        <div className="flex md:hidden border-b border-gold-400/20 bg-deepGreen-800 p-2 justify-center gap-4 shrink-0">
             <button 
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-heading uppercase transition-all ${viewMode === 'list' ? 'bg-gold-400 text-deepGreen-900' : 'bg-white/5 text-gold-200'}`}
             >
                <List className="w-3 h-3" /> {t('listView')}
             </button>
             <button 
                onClick={() => setViewMode('map')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-heading uppercase transition-all ${viewMode === 'map' ? 'bg-gold-400 text-deepGreen-900' : 'bg-white/5 text-gold-200'}`}
             >
                <Network className="w-3 h-3" /> {t('mapView')}
             </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden relative bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]">
          
          {viewMode === 'map' ? (
              // MAP VIEW
              <RelationsMap onClickMember={setSelectedMember} />
          ) : (
              // LIST/TREE VIEW
              <div className="overflow-y-auto custom-scrollbar h-full">
                {/* Mobile Tabs for List View */}
                <div className="flex md:hidden border-b border-gold-400/20 bg-white sticky top-0 z-20 shadow-sm">
                    <button 
                        onClick={() => setActiveTab('groom')}
                        className={`flex-1 py-3 ${fontClass} text-xs uppercase tracking-widest ${activeTab === 'groom' ? 'bg-gold-400 text-deepGreen-900' : 'text-gray-500'}`}
                    >
                        {t('groomFamily')}
                    </button>
                    <button 
                        onClick={() => setActiveTab('bride')}
                        className={`flex-1 py-3 ${fontClass} text-xs uppercase tracking-widest ${activeTab === 'bride' ? 'bg-gold-400 text-deepGreen-900' : 'text-gray-500'}`}
                    >
                        {t('brideFamily')}
                    </button>
                </div>

                <div className="flex flex-col md:flex-row min-h-full">
                    {/* Groom Side */}
                    <div className={`md:w-1/2 p-6 md:border-r border-gold-400/20 ${activeTab === 'groom' ? 'block' : 'hidden md:block'}`}>
                        <h3 className={`text-center ${fontClass} text-gold-600 text-xl mb-4 uppercase tracking-widest border-b border-gold-400/10 pb-2`}>{t('groomFamily')}</h3>
                        {renderTree(groomFamily)}
                    </div>

                    {/* Bride Side */}
                    <div className={`md:w-1/2 p-6 ${activeTab === 'bride' ? 'block' : 'hidden md:block'}`}>
                        <h3 className={`text-center ${fontClass} text-gold-600 text-xl mb-4 uppercase tracking-widest border-b border-gold-400/10 pb-2`}>{t('brideFamily')}</h3>
                        {renderTree(brideFamily)}
                    </div>
                </div>
              </div>
          )}
        </div>

        {/* Selected Member Detail Card (Only visible in List view or fallback) */}
        {viewMode === 'list' && (
            <div className="bg-white p-6 border-t border-gold-400/20 shrink-0 min-h-[140px] z-20">
            {selectedMember ? (
                <div className="flex items-center gap-6 animate-fade-in">
                    <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full bg-deepGreen-100 border-2 flex items-center justify-center shrink-0 text-deepGreen-900 font-heading text-xl md:text-2xl font-bold ${selectedMember.role === 'self' ? 'border-gold-400 ring-4 ring-gold-400/20' : 'border-gold-400'}`}>
                    {selectedMember.initials}
                    </div>
                    <div>
                    <h4 className={`${fontClass} text-xl md:text-2xl text-deepGreen-900 flex items-center gap-2`}>
                        {selectedMember.name}
                        {selectedMember.role === 'self' && <Crown className="w-5 h-5 text-gold-400 fill-gold-400" />}
                    </h4>
                    {/* Translate relation in details view */}
                    <p className={`${fontClass} text-gold-600 text-xs md:text-sm uppercase tracking-wider mb-2`}>
                        {t(selectedMember.relation as any) || selectedMember.relation}
                    </p>
                    <p className={`${bodyFontClass} italic text-gray-600 text-sm md:text-base`}>"{selectedMemberDetails}"</p>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <User className="w-8 h-8 mb-2 opacity-50" />
                <p className={`${bodyFontClass} italic text-sm`}>{t('tapDetails')}</p>
                </div>
            )}
            </div>
        )}

      </div>
    </div>
  );
};
