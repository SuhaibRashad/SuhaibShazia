
import React, { useState } from 'react';

// --- Helper: Image with Skeleton Loader ---
export const BentoImage: React.FC<{ src: string, alt: string, className?: string }> = ({ src, alt, className }) => {
    const [loaded, setLoaded] = useState(false);

    return (
        <div className="w-full h-full relative bg-gray-200">
            {!loaded && (
                <div className="absolute inset-0 bg-gray-300 animate-pulse z-0" />
            )}
            <img 
                src={src} 
                alt={alt} 
                className={`${className} transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setLoaded(true)}
            />
        </div>
    );
};

// --- Magic Bento Gallery Component ---
export const MagicBentoGallery = ({ images, onClick }: { images: string[], onClick?: () => void }) => {
    return (
        <div className="w-full h-full min-h-[500px]" onClick={onClick}>
            {/* Desktop Grid Layout (Hidden on Mobile) */}
            <div className={`hidden md:grid grid-cols-4 grid-rows-2 gap-4 w-full h-full ${onClick ? 'cursor-pointer' : ''}`}>
                {/* Main Feature - Large Square (2x2) */}
                <div 
                  className="col-span-2 row-span-2 relative rounded-3xl overflow-hidden group shadow-lg border-2 border-transparent hover:border-gold-400/50 transition-all duration-300 animate-zoom-in bg-gray-100"
                  style={{ animationDelay: '0.1s' }}
                >
                     <BentoImage 
                        src={images[0]} 
                        alt="Main Feature" 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                     />
                     <div className="absolute inset-0 bg-gradient-to-t from-deepGreen-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6 pointer-events-none">
                        <p className="text-gold-100 font-heading tracking-widest text-sm uppercase">Marriage Hall</p>
                     </div>
                </div>
                
                {/* Vertical Feature - Tall (1x2) */}
                <div 
                  className="col-span-1 row-span-2 relative rounded-3xl overflow-hidden group shadow-lg border-2 border-transparent hover:border-gold-400/50 transition-all duration-300 animate-zoom-in bg-gray-100"
                  style={{ animationDelay: '0.2s' }}
                >
                     <BentoImage 
                        src={images[1]} 
                        alt="Vertical Feature" 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                     />
                     <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition duration-500 pointer-events-none"></div>
                </div>

                {/* Stacked Small Images (1x1 each) */}
                <div 
                  className="col-span-1 row-span-1 relative rounded-3xl overflow-hidden group shadow-lg border-2 border-transparent hover:border-gold-400/50 transition-all duration-300 animate-zoom-in bg-gray-100"
                  style={{ animationDelay: '0.3s' }}
                >
                     <BentoImage 
                        src={images[2]} 
                        alt="Detail 1" 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                     />
                </div>
                <div 
                  className="col-span-1 row-span-1 relative rounded-3xl overflow-hidden group shadow-lg border-2 border-transparent hover:border-gold-400/50 transition-all duration-300 animate-zoom-in bg-gray-100"
                  style={{ animationDelay: '0.4s' }}
                >
                     <BentoImage 
                        src={images[3]} 
                        alt="Detail 2" 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                     />
                </div>
            </div>

            {/* Mobile Carousel Layout (Hidden on Desktop) */}
            <div className="md:hidden flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 no-scrollbar">
                {images.map((img, index) => (
                    <div 
                        key={index} 
                        className="snap-center shrink-0 w-[85vw] h-[50vh] relative rounded-2xl overflow-hidden shadow-lg border border-gold-400/20 animate-zoom-in bg-gray-100"
                        style={{ animationDelay: `${0.1 * (index + 1)}s` }}
                    >
                        <BentoImage 
                            src={img} 
                            alt={`Gallery ${index}`} 
                            className="w-full h-full object-cover" 
                        />
                        {index === 0 && (
                            <div className="absolute inset-0 bg-gradient-to-t from-deepGreen-900/80 via-transparent to-transparent flex items-end p-6 pointer-events-none">
                                <p className="text-gold-100 font-heading tracking-widest text-sm uppercase">Marriage Hall</p>
                            </div>
                        )}
                        <div className="absolute top-2 right-2 bg-black/50 text-gold-100 text-xs px-2 py-1 rounded-full backdrop-blur-sm font-mono z-10">
                            {index + 1} / {images.length}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
