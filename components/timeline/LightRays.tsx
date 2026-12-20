
import React from 'react';

export const LightRays: React.FC = () => {
    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
             {/* Gradient Mask for fading out edges */}
             <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150%] h-full [mask-image:radial-gradient(ellipse_at_top_center,black_40%,transparent_70%)]">
                 {/* Rotating Conic Gradient to create beams */}
                 <div className="absolute inset-0 animate-spin-slow bg-[conic-gradient(from_0deg_at_50%_-20%,transparent_0deg,rgba(223,194,125,0.12)_40deg,transparent_60deg,rgba(223,194,125,0.12)_120deg,transparent_160deg,transparent_200deg,rgba(223,194,125,0.12)_240deg,transparent_300deg)] opacity-70"></div>
             </div>
        </div>
    );
};
