import React, { useEffect, useRef, useState } from 'react';
import { BrandIcon } from './BrandIcon';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [fadingOut, setFadingOut] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadingOut(true), 1250);
    const doneTimer = setTimeout(() => onFinish(), 1650);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onFinish]);

  const handleSkip = () => {
    setFadingOut(true);
    setTimeout(onFinish, 220);
  };

  return (
    <div
      onClick={handleSkip}
      onTouchStart={(e) => {
        if (e.touches.length === 1) {
          touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
      }}
      onTouchEnd={(e) => {
        if (!touchStartRef.current) return;
        const dx = Math.abs(e.changedTouches[0].clientX - touchStartRef.current.x);
        const dy = Math.abs(e.changedTouches[0].clientY - touchStartRef.current.y);
        touchStartRef.current = null;
        if (dx > 36 || dy > 36) handleSkip();
      }}
      role="status"
      aria-label="Загрузка АвтоПульт"
      className={`fixed inset-0 z-[100] bg-neutral-950 text-neutral-100 flex flex-col safe-top safe-bottom safe-x cursor-pointer select-none transition-opacity duration-400 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex-1 w-full px-6 py-8 flex flex-col items-center justify-between">
        {/* Top spacer */}
        <div className="h-6" />

        {/* Center animated cluster */}
        <div className="relative flex flex-col items-center text-center max-w-sm">
          {/* Ambient radial instrument glow */}
          <div
            className="absolute -inset-12 rounded-full bg-amber-500/15 blur-3xl animate-pulse pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative mb-6 animate-[ap-pop-in_550ms_cubic-bezier(0.16,1,0.3,1)_both]">
            <div className="p-2 rounded-[2rem] bg-neutral-900/80 border border-amber-500/25 shadow-2xl shadow-amber-500/15">
              <BrandIcon size={96} animatedNeedle={true} />
            </div>
          </div>

          <h1 className="relative text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Авто<span className="text-amber-400">Пульт</span>
          </h1>
          <p className="relative text-xs sm:text-sm text-neutral-400 mt-2 font-medium">
            Всё о вашем автомобиле — в одном месте
          </p>

          {/* Loading sweep bar */}
          <div className="relative w-52 h-1.5 bg-neutral-800 rounded-full overflow-hidden mt-7">
            <div className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-300 rounded-full animate-[ap-splash-bar_1.2s_ease-out_forwards]" />
          </div>

          <span className="text-[11px] text-neutral-500 mt-3 tracking-wide">
            Нажмите на экран, чтобы пропустить
          </span>
        </div>

        {/* Bottom author signature */}
        <div className="text-center space-y-0.5 pb-2">
          <div className="text-[11px] font-semibold text-neutral-400">
            Автор проекта: <span className="text-amber-400">Gas=Eelbrus</span>
          </div>
          <div className="text-[11px] font-mono text-neutral-500">
            chemicall2009@gmail.com
          </div>
        </div>
      </div>
    </div>
  );
};
