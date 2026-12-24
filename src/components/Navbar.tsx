import React, { useEffect, useRef, useState } from 'react';
import { 
  Car, 
  Wrench, 
  Wallet, 
  CalendarClock, 
  FileText, 
  Calculator, 
  Settings, 
  Plus, 
  ChevronDown,
  Sun,
  Moon,
  Gauge,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { Vehicle } from '../types';
import { useAndroidBack } from '../utils/mobileViewport';
import { BrandIcon } from './BrandIcon';

export type NavTab = 
  | 'dashboard'
  | 'garage'
  | 'maintenance'
  | 'finance'
  | 'calendar'
  | 'documents'
  | 'tools'
  | 'settings';

interface NavbarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  vehicles: Vehicle[];
  activeVehicle: Vehicle | null;
  onSelectVehicle: (vehicleId: string) => void;
  onOpenQuickAction: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  isFullscreen?: boolean;
  isStandalone?: boolean;
  canFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  vehicles,
  activeVehicle,
  onSelectVehicle,
  onOpenQuickAction,
  theme,
  onToggleTheme,
  isFullscreen = false,
  isStandalone = false,
  canFullscreen = false,
  onToggleFullscreen,
}) => {
  const [carDropdownOpen, setCarDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useAndroidBack(carDropdownOpen, () => setCarDropdownOpen(false));

  useEffect(() => {
    const activeEl = mobileTabRefs.current[currentTab];
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [currentTab]);

  useEffect(() => {
    if (!carDropdownOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCarDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCarDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [carDropdownOpen]);

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Главная', icon: <Gauge className="w-4 h-4 shrink-0" /> },
    { id: 'garage', label: 'Гараж', icon: <Car className="w-4 h-4 shrink-0" /> },
    { id: 'maintenance', label: 'Обслуживание', icon: <Wrench className="w-4 h-4 shrink-0" /> },
    { id: 'finance', label: 'Финансы', icon: <Wallet className="w-4 h-4 shrink-0" /> },
    { id: 'calendar', label: 'Календарь', icon: <CalendarClock className="w-4 h-4 shrink-0" /> },
    { id: 'documents', label: 'Документы', icon: <FileText className="w-4 h-4 shrink-0" /> },
    { id: 'tools', label: 'Инструменты', icon: <Calculator className="w-4 h-4 shrink-0" /> },
    { id: 'settings', label: 'Настройки', icon: <Settings className="w-4 h-4 shrink-0" /> },
  ];

  return (
    <header className="sticky top-0 z-30 bg-panel border-b border-edge transition-colors safe-top safe-x">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-4">
          
          {/* Zone 1: Brand Wordmark & Vehicle Selector */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1 xl:flex-initial">
            <button
              type="button"
              onClick={() => onSelectTab('dashboard')}
              className="flex items-center gap-2 group text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg p-0.5 sm:p-1 shrink-0"
              aria-label="АвтоПульт — На главную"
            >
              <BrandIcon size={32} className="shrink-0 drop-shadow-md transition-transform group-hover:scale-105" />
              <span className="hidden min-[460px]:inline text-base sm:text-lg font-bold text-ink tracking-tight whitespace-nowrap">
                АвтоПульт
              </span>
            </button>

            {/* Vehicle Switcher */}
            {activeVehicle && (
              <div className="relative min-w-0 flex-1 max-w-[165px] sm:max-w-[210px] sm:flex-initial" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setCarDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-control hover:bg-edge text-ink border border-edge-strong transition-colors text-xs font-medium cursor-pointer max-w-full"
                  title="Сменить активный автомобиль"
                  aria-expanded={carDropdownOpen}
                >
                  <Car className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="truncate font-semibold min-w-0">
                    {activeVehicle.make} {activeVehicle.model}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-ink-muted shrink-0 transition-transform ${carDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {carDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-64 sm:w-72 max-w-[calc(100vw-1.5rem)] rounded-xl bg-panel border border-edge shadow-2xl p-1.5 z-50">
                    <div className="px-3 py-2 text-[11px] font-semibold text-ink-muted">
                      Автомобили в гараже ({vehicles.length})
                    </div>
                    <div className="space-y-1 max-h-[min(16rem,55dvh)] overflow-y-auto modal-scroll-area">
                      {vehicles.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            onSelectVehicle(v.id);
                            setCarDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                            v.id === activeVehicle.id
                              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
                              : 'text-ink-2 hover:bg-control'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-ink truncate">{v.make} {v.model}</div>
                            <div className="text-[11px] text-ink-muted font-mono tabular-nums truncate">
                              {v.plateNumber || 'Без номера'} · {v.currentMileage.toLocaleString('ru-RU')} км
                            </div>
                          </div>
                          {v.id === activeVehicle.id && (
                            <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold shrink-0 whitespace-nowrap">
                              Активен
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="mt-1 pt-1 border-t border-edge">
                      <button
                        type="button"
                        onClick={() => {
                          setCarDropdownOpen(false);
                          onSelectTab('garage');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-ink-muted hover:text-ink hover:bg-control transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">Перейти в гараж / Добавить авто</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Zone 2: Desktop Navigation Links (1280px+ where all 8 fit cleanly without clipping) */}
          <nav className="hidden xl:flex items-center gap-0.5">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-control text-ink shadow-xs border border-edge-strong'
                      : 'text-ink-muted hover:text-ink hover:bg-control/60'
                  }`}
                >
                  <span className={isActive ? 'text-amber-600 dark:text-amber-400' : 'text-ink-muted'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Actions (Fullscreen, Theme Toggle & Primary CTA Button) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {canFullscreen && !isStandalone && onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                className="p-1.5 sm:p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-control transition-colors cursor-pointer"
                title={isFullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'}
                aria-label={isFullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4 text-amber-600 dark:text-amber-400" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              className="p-1.5 sm:p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-control transition-colors cursor-pointer"
              title={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
              aria-label="Сменить тему"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            <button
              type="button"
              onClick={onOpenQuickAction}
              className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-neutral-950 font-semibold text-xs tracking-tight transition-all shadow-md shadow-amber-500/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5] shrink-0" />
              <span className="hidden sm:inline">Добавить запись</span>
              <span className="sm:hidden">Запись</span>
            </button>
          </div>

        </div>
      </div>

      {/* Tablet/Mobile Sub-Navigation Bar (active below xl 1280px so zero tabs clip silently) */}
      <div className="xl:hidden border-t border-edge bg-well/90 overflow-x-auto scrollbar-none px-3.5 sm:px-6 py-1.5 flex items-center gap-1.5">
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                mobileTabRefs.current[item.id] = el;
              }}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                  : 'text-ink-muted hover:text-ink hover:bg-control'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
