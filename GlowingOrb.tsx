import React from 'react';

export const GlowingOrb: React.FC = React.memo(() => {
  return (
    <div className="relative flex items-center justify-center mb-5 select-none pointer-events-none" aria-hidden="true">
      {/* Soft ambient purple-blue-cyan outer halo */}
      <div
        className="leo-orb-pulse absolute w-28 h-28 rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.34) 0%, rgba(96, 165, 250, 0.25) 50%, rgba(196, 181, 253, 0.08) 78%, transparent 100%)',
        }}
      />

      {/* Main pearlescent sphere matching reference orb */}
      <div
        className="leo-orb-float relative w-[74px] h-[74px] rounded-full"
        style={{
          background:
            'radial-gradient(circle at 30% 28%, rgba(255, 255, 255, 0.96) 0%, rgba(224, 215, 255, 0.92) 26%, rgba(165, 180, 252, 0.88) 56%, rgba(139, 92, 246, 0.78) 84%, rgba(109, 92, 246, 0.88) 100%)',
          boxShadow:
            '0 12px 32px -6px rgba(109, 92, 246, 0.36), 0 0 24px rgba(129, 140, 248, 0.28), inset -8px -10px 18px rgba(99, 102, 241, 0.25), inset 6px 6px 14px rgba(255, 255, 255, 0.92)',
        }}
      >
        {/* Subtle inner cyan/lavender sheen */}
        <div
          className="absolute inset-1 rounded-full opacity-75"
          style={{
            background:
              'radial-gradient(circle at 72% 74%, rgba(103, 232, 249, 0.45) 0%, rgba(192, 132, 252, 0.22) 45%, transparent 72%)',
          }}
        />
        {/* Crisp top-left specular highlight */}
        <div
          className="absolute top-2.5 left-3 w-5 h-3.5 rounded-full blur-[1px]"
          style={{
            background: 'rgba(255, 255, 255, 0.72)',
            transform: 'rotate(-28deg)',
          }}
        />
      </div>
    </div>
  );
});
