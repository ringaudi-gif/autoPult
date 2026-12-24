import React, { useState, useEffect, useMemo } from 'react';
import {
  Calculator,
  Fuel,
  Gauge,
  ArrowRightLeft,
  BookOpen,
  Landmark,
  Search,
  Check,
  Receipt,
  CalendarClock,
  Zap,
  AlertTriangle,
  RefreshCw,
  X,
} from 'lucide-react';
import { AppSettings, Vehicle, Reminder } from '../types';
import { formatCurrency } from '../utils/formatters';
import {
  TRANSPORT_TAX_REGIONS,
  calculateTransportTax,
} from '../utils/transportTax';

export type ToolsTab = 'tax' | 'trip' | 'converter' | 'fluids';

interface ToolsViewProps {
  vehicle: Vehicle;
  settings: AppSettings;
  initialTab?: ToolsTab;
  onUpdateSettings: (newSettings: AppSettings) => void;
  onAddTaxExpense: (data: {
    vehicleId: string;
    date: string;
    mileage: number;
    title: string;
    amount: number;
    comment?: string;
  }) => void;
  onAddTaxReminder: (reminder: Reminder) => void;
}

export const ToolsView: React.FC<ToolsViewProps> = ({
  vehicle,
  settings,
  initialTab = 'tax',
  onUpdateSettings,
  onAddTaxExpense,
  onAddTaxReminder,
}) => {
  const [activeTab, setActiveTab] = useState<ToolsTab>(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Transport Tax Calculator State
  const [regionCode, setRegionCode] = useState<string>(settings.taxRegionCode || '77');
  const [regionSearch, setRegionSearch] = useState<string>('');
  const [taxPowerHp, setTaxPowerHp] = useState<number>(vehicle.enginePower || 249);
  const [monthsOwned, setMonthsOwned] = useState<number>(12);
  const [luxuryMultiplier, setLuxuryMultiplier] = useState<1 | 3>(1);
  const [isElectric, setIsElectric] = useState<boolean>(vehicle.fuelType === 'Электро');
  const [useCustomRate, setUseCustomRate] = useState<boolean>(false);
  const [customRate, setCustomRate] = useState<string>('50');
  const [taxYear, setTaxYear] = useState<number>(new Date().getFullYear());
  const [expenseAddedMsg, setExpenseAddedMsg] = useState<boolean>(false);
  const [reminderAddedMsg, setReminderAddedMsg] = useState<boolean>(false);

  // Sync horsepower and fuel type when switching active vehicle
  useEffect(() => {
    setTaxPowerHp(vehicle.enginePower || 150);
    setIsElectric(vehicle.fuelType === 'Электро');
    setExpenseAddedMsg(false);
    setReminderAddedMsg(false);
  }, [vehicle.id, vehicle.enginePower, vehicle.fuelType]);

  // Filter regions by name, code, or federal district
  const filteredRegions = useMemo(() => {
    const q = regionSearch.trim().toLowerCase();
    if (!q) return TRANSPORT_TAX_REGIONS;
    return TRANSPORT_TAX_REGIONS.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.federalDistrict.toLowerCase().includes(q)
    );
  }, [regionSearch]);

  const handleSelectRegion = (code: string) => {
    setRegionCode(code);
    onUpdateSettings({ ...settings, taxRegionCode: code });
  };

  const taxResult = useMemo(() => {
    return calculateTransportTax({
      regionCode,
      powerHp: taxPowerHp,
      monthsOwned,
      luxuryMultiplier,
      isElectric,
      customRate: useCustomRate ? parseFloat(customRate) || 0 : undefined,
    });
  }, [regionCode, taxPowerHp, monthsOwned, luxuryMultiplier, isElectric, useCustomRate, customRate]);

  const isSelectedInFiltered = filteredRegions.some((r) => r.code === regionCode);

  // Comparison across key regions for current vehicle HP
  const regionComparison = useMemo(() => {
    const sampleCodes = ['95', '66', '54', '23', '61', '77', '78'];
    return sampleCodes
      .map((code) =>
        calculateTransportTax({
          regionCode: code,
          powerHp: taxPowerHp,
          monthsOwned: 12,
          luxuryMultiplier,
          isElectric,
        })
      )
      .sort((a, b) => a.annualTax - b.annualTax);
  }, [taxPowerHp, luxuryMultiplier, isElectric]);

  const handleRecordTaxExpense = () => {
    onAddTaxExpense({
      vehicleId: vehicle.id,
      date: new Date().toISOString().split('T')[0],
      mileage: vehicle.currentMileage,
      title: `Транспортный налог за ${taxYear} г. (${taxResult.region.name})`,
      amount: taxResult.totalTax,
      comment: `${taxPowerHp} л.с. × ${taxResult.effectiveRate} ₽ × ${monthsOwned}/12 мес${luxuryMultiplier === 3 ? ' × коэфф. 3' : ''}`,
    });
    setExpenseAddedMsg(true);
    setTimeout(() => setExpenseAddedMsg(false), 3000);
  };

  const handleCreateTaxReminder = () => {
    const dueYear = taxYear + 1;
    onAddTaxReminder({
      id: `rem-tax-${Date.now()}`,
      vehicleId: vehicle.id,
      title: `Уплатить транспортный налог за ${taxYear} г. (${formatCurrency(taxResult.totalTax, settings.currency)})`,
      type: 'tax',
      dueDate: `${dueYear}-12-01`,
      notes: `Регион: ${taxResult.region.name} (${taxResult.region.code}), ставка ${taxResult.effectiveRate} ₽/л.с. Срок уплаты до 1 декабря ${dueYear} г.`,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    });
    setReminderAddedMsg(true);
    setTimeout(() => setReminderAddedMsg(false), 3000);
  };

  // Trip Calculator State
  const [tripDistance, setTripDistance] = useState<number>(450);
  const [tripConsumption, setTripConsumption] = useState<number>(9.5);
  const [tripFuelPrice, setTripFuelPrice] = useState<number>(75);
  const [tripPassengers, setTripPassengers] = useState<number>(2);

  const neededFuel = (tripDistance * tripConsumption) / 100;
  const tripTotalCost = neededFuel * tripFuelPrice;
  const costPerPerson = tripPassengers > 0 ? tripTotalCost / tripPassengers : tripTotalCost;
  const costPerKm = tripDistance > 0 ? tripTotalCost / tripDistance : 0;

  // Converter States
  const [pressureBar, setPressureBar] = useState<string>('2.4');
  const barNum = parseFloat(pressureBar) || 0;
  const psiNum = (barNum * 14.5038).toFixed(1);
  const kpaNum = (barNum * 100).toFixed(0);
  const atmNum = (barNum * 0.9869).toFixed(2);

  const [consLPer100, setConsLPer100] = useState<string>('8.5');
  const l100Num = parseFloat(consLPer100) || 0;
  const mpgUS = l100Num > 0 ? (235.215 / l100Num).toFixed(1) : '—';
  const mpgUK = l100Num > 0 ? (282.481 / l100Num).toFixed(1) : '—';
  const kmPerL = l100Num > 0 ? (100 / l100Num).toFixed(1) : '—';

  const [powerHp, setPowerHp] = useState<string>(String(vehicle.enginePower || 249));
  const hpNum = parseFloat(powerHp) || 0;
  const kwNum = (hpNum * 0.735499).toFixed(1);

  const bracketGridClass =
    taxResult.region.brackets.length === 5
      ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2'
      : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2';

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-ink tracking-tight">
          Автомобильные инструменты и справочники
        </h1>
        <p className="text-xs text-ink-muted mt-1">
          Расчёт транспортного налога по регионам РФ, калькулятор поездок, конвертеры величин и допуски жидкостей
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-edge pb-3 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab('tax')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 border ${
            activeTab === 'tax'
              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
              : 'border-transparent text-ink-muted hover:text-ink hover:bg-control'
          }`}
        >
          <Landmark className="w-3.5 h-3.5 shrink-0" />
          <span>Транспортный налог (РФ)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('trip')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
            activeTab === 'trip'
              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
              : 'border-transparent text-ink-muted hover:text-ink hover:bg-control'
          }`}
        >
          Калькулятор поездки
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('converter')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
            activeTab === 'converter'
              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
              : 'border-transparent text-ink-muted hover:text-ink hover:bg-control'
          }`}
        >
          Конвертер величин
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('fluids')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
            activeTab === 'fluids'
              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
              : 'border-transparent text-ink-muted hover:text-ink hover:bg-control'
          }`}
        >
          Справочник допусков и жидкостей
        </button>
      </div>

      {/* Tab 1: Transport Tax Calculator */}
      {activeTab === 'tax' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Region & Vehicle Parameters */}
            <div className="lg:col-span-7 p-5 sm:p-6 rounded-2xl bg-panel border border-edge space-y-5 min-w-0">
              <div className="flex items-start sm:items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Landmark className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-ink">
                      Параметры расчёта транспортного налога
                    </h3>
                    <span className="text-[11px] text-ink-muted block">
                      База региональных коэффициентов ({TRANSPORT_TAX_REGIONS.length} субъектов РФ)
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setTaxPowerHp(vehicle.enginePower || 150);
                    setIsElectric(vehicle.fuelType === 'Электро');
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-control hover:bg-edge text-xs text-amber-700 dark:text-amber-300 border border-edge-strong transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title="Подставить мощность из паспорта активного автомобиля"
                >
                  <RefreshCw className="w-3 h-3 shrink-0" />
                  <span>Из паспорта {vehicle.make} {vehicle.model}</span>
                </button>
              </div>

              {/* Region Selector with Search */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-ink-2">
                  Регион регистрации (субъект РФ)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <div className="relative sm:col-span-5">
                    <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Поиск региона или кода (77, 16)..."
                      value={regionSearch}
                      onChange={(e) => setRegionSearch(e.target.value)}
                      className="w-full pl-8 pr-8 py-2 bg-well border border-edge rounded-xl text-xs text-ink placeholder-ink-muted focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                    {regionSearch && (
                      <button
                        type="button"
                        onClick={() => setRegionSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
                        aria-label="Очистить поиск региона"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <select
                    value={regionCode}
                    onChange={(e) => handleSelectRegion(e.target.value)}
                    className="sm:col-span-7 px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-medium focus:ring-1 focus:ring-amber-500 min-w-0"
                  >
                    {!isSelectedInFiltered && (
                      <option value={taxResult.region.code}>
                        [{taxResult.region.code}] {taxResult.region.name} ({taxResult.region.federalDistrict})
                      </option>
                    )}
                    {filteredRegions.map((r) => (
                      <option key={r.code} value={r.code}>
                        [{r.code}] {r.name} ({r.federalDistrict})
                      </option>
                    ))}
                    {filteredRegions.length === 0 && (
                      <option disabled value="">
                        Других регионов по запросу «{regionSearch}» не найдено
                      </option>
                    )}
                  </select>
                </div>

                {/* Quick Region Chips */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  {[
                    { code: '77', label: 'Москва (77)' },
                    { code: '50', label: 'МО (50)' },
                    { code: '78', label: 'СПб (78)' },
                    { code: '16', label: 'Татарстан (16)' },
                    { code: '23', label: 'Краснодар (23)' },
                    { code: '66', label: 'Екатеринбург (66)' },
                    { code: '61', label: 'Ростов (61)' },
                  ].map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => handleSelectRegion(item.code)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        regionCode === item.code
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/40'
                          : 'bg-well text-ink-muted hover:text-ink border border-edge'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Horsepower, Year & Months */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-ink-2 mb-1">
                    Мощность (л.с.)
                  </label>
                  <input
                    type="number"
                    value={taxPowerHp}
                    onChange={(e) => setTaxPowerHp(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
                    min={1}
                    max={2500}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-2 mb-1">
                    Владение в году ({monthsOwned} мес.)
                  </label>
                  <select
                    value={monthsOwned}
                    onChange={(e) => setMonthsOwned(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono focus:ring-1 focus:ring-amber-500"
                  >
                    {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                      <option key={m} value={m}>
                        {m} {m === 1 ? 'месяц' : m < 5 ? 'месяца' : 'месяцев'} (к = {(m / 12).toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-2 mb-1">
                    Налоговый период
                  </label>
                  <select
                    value={taxYear}
                    onChange={(e) => setTaxYear(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono focus:ring-1 focus:ring-amber-500"
                  >
                    {[2024, 2025, 2026].map((y) => (
                      <option key={y} value={y}>
                        За {y} год (уплата до 1.12.{y + 1})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Modifiers: Luxury Multiplier & EV Exemption & Custom Rate */}
              <div className="p-4 rounded-xl bg-well border border-edge space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-ink block">
                      Повышающий коэффициент («Налог на роскошь»)
                    </span>
                    <span className="text-[11px] text-ink-muted block">
                      Для автомобилей из перечня Минпромторга стоимостью от 10 млн ₽
                    </span>
                  </div>
                  <div className="flex items-center gap-1 p-1 bg-panel rounded-lg border border-edge shrink-0 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setLuxuryMultiplier(1)}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        luxuryMultiplier === 1
                          ? 'bg-amber-500 text-neutral-950'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      ×1 (Обычный)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLuxuryMultiplier(3)}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        luxuryMultiplier === 3
                          ? 'bg-rose-500 text-white'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      ×3 (Роскошь)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-edge">
                  <label className="flex items-center gap-2 text-xs text-ink-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isElectric}
                      onChange={(e) => setIsElectric(e.target.checked)}
                      className="rounded border-edge-strong text-emerald-500 focus:ring-emerald-500 w-4 h-4 cursor-pointer shrink-0"
                    />
                    <span className="flex items-center gap-1 min-w-0">
                      <Zap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>Электромобиль {taxResult.region.evExempt ? '(льгота 0 ₽ в регионе)' : '(без льготы в регионе)'}</span>
                    </span>
                  </label>

                  <div className="flex items-center gap-2 flex-wrap">
                    <label className="flex items-center gap-2 text-xs text-ink-2 cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={useCustomRate}
                        onChange={(e) => {
                          setUseCustomRate(e.target.checked);
                          if (e.target.checked) {
                            setCustomRate(String(taxResult.baseRate));
                          }
                        }}
                        className="rounded border-edge-strong text-amber-500 focus:ring-amber-500 w-4 h-4 cursor-pointer shrink-0"
                      />
                      <span>Своя ставка (₽/л.с.):</span>
                    </label>
                    {useCustomRate && (
                      <input
                        type="number"
                        step="0.5"
                        value={customRate}
                        onChange={(e) => setCustomRate(e.target.value)}
                        className="w-20 px-2 py-1 bg-control border border-edge-strong rounded-lg text-ink text-xs font-mono tabular-nums"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Regional Tariff Grid */}
              <div className="space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-semibold text-ink-2">
                    Сетка ставок: {taxResult.region.name}
                  </span>
                  {taxResult.region.evExempt && (
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                      Льгота на электрокары активна
                    </span>
                  )}
                </div>

                <div className={bracketGridClass}>
                  {taxResult.region.brackets.map((b, idx) => {
                    const isCurrentBracket = b.label === taxResult.bracket.label;
                    return (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-xl border text-center transition-colors min-w-0 ${
                          isCurrentBracket
                            ? 'bg-amber-500/15 border-amber-500/50 text-amber-800 dark:text-amber-200'
                            : 'bg-well border-edge text-ink-muted'
                        }`}
                      >
                        <span className="text-[10px] block truncate">{b.label}</span>
                        <span className={`text-sm font-bold font-mono tabular-nums mt-0.5 block ${
                          isCurrentBracket ? 'text-amber-700 dark:text-amber-300' : 'text-ink'
                        }`}>
                          {b.rate} ₽
                        </span>
                      </div>
                    );
                  })}
                </div>

                {taxResult.region.notes && (
                  <p className="text-[11px] text-ink-muted pt-1">
                    {taxResult.region.notes}
                  </p>
                )}
              </div>
            </div>

            {/* Right Column: Calculation Summary & Actions */}
            <div className="lg:col-span-5 p-5 sm:p-6 rounded-2xl bg-panel border border-edge flex flex-col justify-between space-y-5 min-w-0">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-ink">
                    Итоговый расчёт налога
                  </h3>
                  <span className="text-[11px] font-mono text-ink-muted shrink-0">
                    Регион {taxResult.region.code}
                  </span>
                </div>

                {/* Main Result Box */}
                <div className="p-5 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-3">
                  <div>
                    <span className="text-xs text-amber-800 dark:text-amber-200/90 font-medium block">
                      Сумма к уплате за {monthsOwned} мес. ({taxYear} г.):
                    </span>
                    <div className="text-3xl font-black text-amber-700 dark:text-amber-300 font-mono tabular-nums mt-1">
                      {formatCurrency(taxResult.totalTax, settings.currency)}
                    </div>
                  </div>

                  {taxResult.evExemptApplied && (
                    <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                      <Zap className="w-4 h-4 shrink-0" />
                      <span>Применена региональная льгота 100% на электромобиль</span>
                    </div>
                  )}

                  {luxuryMultiplier === 3 && (
                    <div className="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Применён повышающий коэффициент ×3 (налог на роскошь)</span>
                    </div>
                  )}

                  <div className="pt-3 border-t border-amber-500/20 space-y-1.5 text-xs">
                    <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap">
                      <span className="text-ink-2">Формула расчёта:</span>
                      <span className="font-mono text-ink text-right tabular-nums">
                        {taxPowerHp} л.с. × {taxResult.effectiveRate} ₽
                        {monthsOwned < 12 ? ` × ${monthsOwned}/12` : ''}
                        {luxuryMultiplier === 3 ? ' × 3' : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-ink-2">Тарифная ступень:</span>
                      <span className="font-medium text-ink text-right">{taxResult.bracket.label}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-ink-2">Полный год (12 мес.):</span>
                      <span className="font-mono font-semibold text-ink tabular-nums">
                        {formatCurrency(taxResult.annualTax, settings.currency)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-ink-2">Нагрузка в месяц:</span>
                      <span className="font-mono text-ink-2 tabular-nums">
                        ~{formatCurrency(taxResult.monthlyEquivalent, settings.currency)} / мес
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Cross-Region Comparison for current vehicle HP */}
                <div className="p-4 rounded-xl bg-well border border-edge space-y-2.5">
                  <span className="text-xs font-semibold text-ink-2 block">
                    Сравнение для {taxPowerHp} л.с. по другим регионам (за год):
                  </span>
                  <div className="space-y-1.5">
                    {regionComparison.map((comp) => (
                      <button
                        key={comp.region.code}
                        type="button"
                        onClick={() => handleSelectRegion(comp.region.code)}
                        className={`w-full flex items-center justify-between gap-3 text-xs px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                          comp.region.code === regionCode
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold'
                            : 'hover:bg-panel text-ink-2'
                        }`}
                      >
                        <span className="truncate min-w-0 text-left">
                          [{comp.region.code}] {comp.region.name}
                        </span>
                        <span className="font-mono font-semibold tabular-nums shrink-0">
                          {formatCurrency(comp.annualTax, settings.currency)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons to Finance & Calendar */}
              <div className="space-y-2 pt-2 border-t border-edge">
                <button
                  type="button"
                  onClick={handleRecordTaxExpense}
                  className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-colors shadow-lg shadow-amber-500/15 cursor-pointer flex items-center justify-center gap-2"
                >
                  {expenseAddedMsg ? <Check className="w-4 h-4 shrink-0" /> : <Receipt className="w-4 h-4 shrink-0" />}
                  <span className="truncate">
                    {expenseAddedMsg
                      ? 'Налог записан в раздел «Финансы»!'
                      : `Внести ${formatCurrency(taxResult.totalTax, settings.currency)} в расходы`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleCreateTaxReminder}
                  className="w-full py-2.5 px-4 rounded-xl bg-control hover:bg-edge text-ink font-semibold text-xs border border-edge-strong transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  {reminderAddedMsg ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> : <CalendarClock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />}
                  <span className="truncate">
                    {reminderAddedMsg
                      ? 'Напоминание добавлено в календарь!'
                      : `Создать напоминание об уплате до 1.12.${taxYear + 1}`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Trip Calculator */}
      {activeTab === 'trip' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 p-6 rounded-2xl bg-panel border border-edge space-y-4">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <h3 className="text-sm font-bold text-ink">Параметры маршрута</h3>
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">
                  Дистанция поездки (км)
                </label>
                <input
                  type="number"
                  value={tripDistance}
                  onChange={(e) => setTripDistance(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
                  min={1}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">
                  Средний расход топлива (л / 100 км)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={tripConsumption}
                  onChange={(e) => setTripConsumption(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
                  min={1}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">
                  Стоимость 1 литра топлива (₽)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={tripFuelPrice}
                  onChange={(e) => setTripFuelPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
                  min={1}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">
                  Количество человек в автомобиле (для деления расходов)
                </label>
                <input
                  type="number"
                  value={tripPassengers}
                  onChange={(e) => setTripPassengers(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
                  min={1}
                  max={8}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 p-6 rounded-2xl bg-panel border border-edge flex flex-col justify-between space-y-4">
            <div>
              <h3 className="text-sm font-bold text-ink mb-4">
                Итоговый расчёт бюджета
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 bg-well rounded-xl border border-edge">
                  <span className="text-[11px] text-ink-muted block">Потребуется топлива</span>
                  <span className="text-xl font-extrabold text-ink font-mono tabular-nums">
                    {neededFuel.toFixed(1)} <span className="text-xs font-normal text-ink-muted">л</span>
                  </span>
                </div>

                <div className="p-4 bg-well rounded-xl border border-edge">
                  <span className="text-[11px] text-ink-muted block">Стоимость 1 км</span>
                  <span className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
                    {costPerKm.toFixed(2)} <span className="text-xs font-normal text-ink-muted">₽</span>
                  </span>
                </div>
              </div>

              <div className="mt-4 p-5 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs text-amber-800 dark:text-amber-200 font-medium">Общая стоимость топлива:</span>
                  <span className="text-2xl font-black text-amber-700 dark:text-amber-300 font-mono tabular-nums">
                    {formatCurrency(tripTotalCost, settings.currency)}
                  </span>
                </div>

                {tripPassengers > 1 && (
                  <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-amber-500/20 text-xs text-ink-2">
                    <span>С каждого попутчика ({tripPassengers} чел.):</span>
                    <span className="font-bold text-base text-ink font-mono tabular-nums">
                      {formatCurrency(costPerPerson, settings.currency)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <p className="text-[11px] text-ink-muted italic">
              Расчёт носит информационный характер без учёта платных участков дорог и пробок.
            </p>
          </div>
        </div>
      )}

      {/* Tab 3: Unit Converters */}
      {activeTab === 'converter' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pressure */}
          <div className="p-5 rounded-2xl bg-panel border border-edge space-y-4">
            <div className="flex items-center gap-2">
              <Gauge className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <h3 className="text-sm font-bold text-ink">Давление в шинах</h3>
            </div>

            <div>
              <label className="block text-[11px] text-ink-muted mb-1">Значение в Bar (Бар)</label>
              <input
                type="number"
                step="0.05"
                value={pressureBar}
                onChange={(e) => setPressureBar(e.target.value)}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums"
              />
            </div>

            <div className="space-y-2 pt-1 text-xs">
              <div className="flex items-center justify-between gap-2 p-2.5 bg-well border border-edge rounded-lg">
                <span className="text-ink-muted">PSI (фунты на кв. дюйм):</span>
                <span className="font-bold text-ink font-mono tabular-nums whitespace-nowrap">{psiNum} PSI</span>
              </div>
              <div className="flex items-center justify-between gap-2 p-2.5 bg-well border border-edge rounded-lg">
                <span className="text-ink-muted">kPa (Килопаскали):</span>
                <span className="font-bold text-ink font-mono tabular-nums whitespace-nowrap">{kpaNum} кПа</span>
              </div>
              <div className="flex items-center justify-between gap-2 p-2.5 bg-well border border-edge rounded-lg">
                <span className="text-ink-muted">Атмосферы (атм):</span>
                <span className="font-bold text-ink font-mono tabular-nums whitespace-nowrap">{atmNum} атм</span>
              </div>
            </div>
          </div>

          {/* Fuel Economy */}
          <div className="p-5 rounded-2xl bg-panel border border-edge space-y-4">
            <div className="flex items-center gap-2">
              <Fuel className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <h3 className="text-sm font-bold text-ink">Расход топлива</h3>
            </div>

            <div>
              <label className="block text-[11px] text-ink-muted mb-1">Литров на 100 км</label>
              <input
                type="number"
                step="0.1"
                value={consLPer100}
                onChange={(e) => setConsLPer100(e.target.value)}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums"
              />
            </div>

            <div className="space-y-2 pt-1 text-xs">
              <div className="flex items-center justify-between gap-2 p-2.5 bg-well border border-edge rounded-lg">
                <span className="text-ink-muted">MPG (US Американский):</span>
                <span className="font-bold text-ink font-mono tabular-nums whitespace-nowrap">{mpgUS} MPG</span>
              </div>
              <div className="flex items-center justify-between gap-2 p-2.5 bg-well border border-edge rounded-lg">
                <span className="text-ink-muted">MPG (UK Британский):</span>
                <span className="font-bold text-ink font-mono tabular-nums whitespace-nowrap">{mpgUK} MPG</span>
              </div>
              <div className="flex items-center justify-between gap-2 p-2.5 bg-well border border-edge rounded-lg">
                <span className="text-ink-muted">Км на одном литре:</span>
                <span className="font-bold text-ink font-mono tabular-nums whitespace-nowrap">{kmPerL} км/л</span>
              </div>
            </div>
          </div>

          {/* Engine Power */}
          <div className="p-5 rounded-2xl bg-panel border border-edge space-y-4">
            <div className="flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <h3 className="text-sm font-bold text-ink">Мощность двигателя</h3>
            </div>

            <div>
              <label className="block text-[11px] text-ink-muted mb-1">Лошадиные силы (л.с.)</label>
              <input
                type="number"
                value={powerHp}
                onChange={(e) => setPowerHp(e.target.value)}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums"
              />
            </div>

            <div className="space-y-2 pt-1 text-xs">
              <div className="flex items-center justify-between gap-2 p-2.5 bg-well border border-edge rounded-lg">
                <span className="text-ink-muted">Киловатты (кВт):</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums whitespace-nowrap">{kwNum} кВт</span>
              </div>
              <div className="p-3 bg-well rounded-lg border border-edge text-[11px] text-ink-muted">
                1 л.с. ≈ 0.7355 кВт
                <br />
                1 кВт ≈ 1.3596 л.с.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Fluids Specifications Guide */}
      {activeTab === 'fluids' && (
        <div className="space-y-4">
          <div className="p-4 bg-panel rounded-2xl border border-edge space-y-1">
            <h3 className="text-sm font-bold text-ink flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Таблица технических спецификаций и допусков автопроизводителей</span>
            </h3>
            <p className="text-xs text-ink-muted">
              Точные стандарты для подбора моторных масел, тормозных жидкостей и антифриза.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* VAG */}
            <div className="p-5 rounded-2xl bg-panel border border-edge space-y-3">
              <h4 className="text-sm font-bold text-ink">VAG (Audi, Volkswagen, Skoda, Porsche)</h4>
              <div className="space-y-2 text-xs">
                <div className="p-2.5 bg-well rounded-lg border border-edge">
                  <strong className="text-amber-700 dark:text-amber-400 block font-mono">VW 504.00 / 507.00</strong>
                  <span className="text-ink-2">Малозольное масло LongLife III (0W-30 / 5W-30). Для современных бензиновых TSI/TFSI с сажевым фильтром GPF и дизелей TDI с DPF.</span>
                </div>
                <div className="p-2.5 bg-well rounded-lg border border-edge">
                  <strong className="text-amber-700 dark:text-amber-400 block font-mono">VW 508.00 / 509.00</strong>
                  <span className="text-ink-2">Энергосберегающее сверхтекучее масло (0W-20). Зеленоватый оттенок, для двигателей 2.0 TFSI Gen3b / 3.0 EA839 нового поколения.</span>
                </div>
              </div>
            </div>

            {/* BMW */}
            <div className="p-5 rounded-2xl bg-panel border border-edge space-y-3">
              <h4 className="text-sm font-bold text-ink">BMW Group (BMW, MINI, Rolls-Royce)</h4>
              <div className="space-y-2 text-xs">
                <div className="p-2.5 bg-well rounded-lg border border-edge">
                  <strong className="text-blue-700 dark:text-blue-400 block font-mono">BMW Longlife-04 (LL-04)</strong>
                  <span className="text-ink-2">Универсальный допуск для бензиновых (B48, B58, S58) и дизельных двигателей с сажевыми фильтрами. Класс ACEA C3.</span>
                </div>
                <div className="p-2.5 bg-well rounded-lg border border-edge">
                  <strong className="text-blue-700 dark:text-blue-400 block font-mono">BMW Longlife-12 FE / 17 FE+</strong>
                  <span className="text-ink-2">Низковязкие спецификации (0W-20) для новейших модульных моторов BMW с 2014+ года.</span>
                </div>
              </div>
            </div>

            {/* Brake fluids */}
            <div className="p-5 rounded-2xl bg-panel border border-edge space-y-3">
              <h4 className="text-sm font-bold text-ink">Тормозные жидкости</h4>
              <div className="space-y-2 text-xs">
                <div className="p-2.5 bg-well rounded-lg border border-edge">
                  <strong className="text-emerald-700 dark:text-emerald-400 block font-mono">DOT 4 Low Viscosity (LV / Class 6)</strong>
                  <span className="text-ink-2">Обязательна для автомобилей с электронными ассистентами ESP/ABS: вязкость при -40°C не более 750 мм²/с для мгновенного срабатывания клапанов гидроблока.</span>
                </div>
                <div className="p-2.5 bg-well rounded-lg border border-edge">
                  <strong className="text-emerald-700 dark:text-emerald-400 block font-mono">DOT 5.1 (Гликолевая основа)</strong>
                  <span className="text-ink-2">Повышенная точка кипения (&gt;260°C сухая) для мощных спортивных тормозных систем при высоких термонагрузках.</span>
                </div>
              </div>
            </div>

            {/* Coolants */}
            <div className="p-5 rounded-2xl bg-panel border border-edge space-y-3">
              <h4 className="text-sm font-bold text-ink">Антифризы и охлаждающие жидкости</h4>
              <div className="space-y-2 text-xs">
                <div className="p-2.5 bg-well rounded-lg border border-edge">
                  <strong className="text-cyan-700 dark:text-cyan-400 block font-mono">G12evo / G13 (Si-OAT Лобридный)</strong>
                  <span className="text-ink-2">Сочетает органические ингибиторы с силикатами. Не образует накипи, защищает алюминиевые блоки и интеркулеры турбин.</span>
                </div>
                <div className="p-2.5 bg-well rounded-lg border border-edge">
                  <strong className="text-cyan-700 dark:text-cyan-400 block font-mono">G12+ / G12++ (OAT Карбоксилатный)</strong>
                  <span className="text-ink-2">Срок службы до 5 лет или 250 000 км. Совместим с большинством современных систем охлаждения.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
