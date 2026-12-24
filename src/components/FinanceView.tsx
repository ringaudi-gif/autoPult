import React, { useState, useMemo } from 'react';
import { 
  Fuel, 
  Receipt, 
  Trash2, 
  Edit3,
  X,
  Landmark,
  Lightbulb,
  ShieldAlert,
} from 'lucide-react';
import {
  Vehicle,
  ExpenseRecord,
  ExpenseCategory,
  FuelType,
  AppSettings,
  TrafficFine,
  VehicleDocument,
} from '../types';
import { formatCurrency, formatDate, calculateFuelConsumption } from '../utils/formatters';
import { calculateTransportTax } from '../utils/transportTax';
import { ConfirmModal } from './ConfirmModal';
import { MobileModal } from './MobileModal';
import { FinesSection } from './FinesSection';

export type FinanceTab = 'all' | 'fuel' | 'categories' | 'fines';

interface FinanceViewProps {
  vehicle: Vehicle;
  expenses: ExpenseRecord[];
  fines: TrafficFine[];
  documents: VehicleDocument[];
  settings: AppSettings;
  initialTab?: FinanceTab;
  onOpenFuelModal: () => void;
  onOpenExpenseModal: () => void;
  onEditExpense: (expense: ExpenseRecord) => void;
  onDeleteExpense: (id: string) => void;
  onOpenTaxCalculator?: () => void;
  onSaveFine: (fine: TrafficFine, createReminder?: boolean) => void;
  onPayFine: (fine: TrafficFine, paidAmount: number) => void;
  onDeleteFine: (id: string) => void;
}

export const FinanceView: React.FC<FinanceViewProps> = ({
  vehicle,
  expenses,
  fines,
  documents,
  settings,
  initialTab,
  onOpenFuelModal,
  onOpenExpenseModal,
  onEditExpense,
  onDeleteExpense,
  onOpenTaxCalculator,
  onSaveFine,
  onPayFine,
  onDeleteFine,
}) => {
  const currentYear = new Date().getFullYear();
  const [activeTab, setActiveTab] = useState<FinanceTab>(initialTab || 'all');
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [editingExpense, setEditingExpense] = useState<ExpenseRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExpenseRecord | null>(null);
  const [triggerAddFine, setTriggerAddFine] = useState(false);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const unpaidFinesCount = useMemo(
    () => fines.filter((f) => f.vehicleId === vehicle.id && f.status === 'unpaid').length,
    [fines, vehicle.id]
  );

  const vehicleExpenses = useMemo(() => {
    return expenses
      .filter((e) => e.vehicleId === vehicle.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, vehicle.id]);

  const availableYears = useMemo(() => {
    const years = new Set<number>([currentYear, currentYear - 1]);
    vehicleExpenses.forEach((e) => {
      const y = new Date(e.date).getFullYear();
      if (!isNaN(y)) years.add(y);
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [vehicleExpenses, currentYear]);

  const fuelRecords = useMemo(() => {
    return vehicleExpenses.filter((e) => e.category === 'fuel');
  }, [vehicleExpenses]);

  const fuelStats = useMemo(() => {
    return calculateFuelConsumption(expenses, vehicle.id);
  }, [expenses, vehicle.id]);

  const totalLifetime = useMemo(() => {
    return vehicleExpenses.reduce((sum, e) => sum + e.amount, 0);
  }, [vehicleExpenses]);

  const totalYear = useMemo(() => {
    return vehicleExpenses
      .filter((e) => new Date(e.date).getFullYear() === selectedYear)
      .reduce((sum, e) => sum + e.amount, 0);
  }, [vehicleExpenses, selectedYear]);

  const deltaDistance = Math.max(1, vehicle.currentMileage - vehicle.purchaseMileage);
  const costPerKm = totalLifetime / deltaDistance;
  const costPer1000Km = costPerKm * 1000;

  const categorySummary = useMemo(() => {
    const map: Record<ExpenseCategory, { label: string; amount: number; color: string }> = {
      fuel: { label: 'Топливо / Энергия', amount: 0, color: 'bg-amber-500' },
      maintenance: { label: 'Техническое обслуживание', amount: 0, color: 'bg-emerald-500' },
      repair: { label: 'Ремонт и запчасти', amount: 0, color: 'bg-rose-500' },
      insurance: { label: 'Страхование (ОСАГО/КАСКО)', amount: 0, color: 'bg-blue-500' },
      tax: { label: 'Транспортный налог', amount: 0, color: 'bg-purple-500' },
      wash: { label: 'Мойка и детейлинг', amount: 0, color: 'bg-cyan-500' },
      parking: { label: 'Парковка', amount: 0, color: 'bg-indigo-500' },
      toll: { label: 'Платные дороги', amount: 0, color: 'bg-teal-500' },
      fines: { label: 'Штрафы ГИБДД', amount: 0, color: 'bg-orange-500' },
      tuning: { label: 'Тюнинг и доработки', amount: 0, color: 'bg-pink-500' },
      other: { label: 'Прочие расходы', amount: 0, color: 'bg-neutral-500' },
    };

    vehicleExpenses.forEach((e) => {
      if (map[e.category]) {
        map[e.category].amount += e.amount;
      } else {
        map.other.amount += e.amount;
      }
    });

    return Object.entries(map)
      .map(([key, val]) => ({
        category: key as ExpenseCategory,
        label: val.label,
        amount: val.amount,
        color: val.color,
        percentage: totalLifetime > 0 ? Math.round((val.amount / totalLifetime) * 100) : 0,
      }))
      .filter((item) => item.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [vehicleExpenses, totalLifetime]);

  const annualTaxEstimate = useMemo(() => {
    return calculateTransportTax({
      regionCode: settings.taxRegionCode || '77',
      powerHp: vehicle.enginePower,
      monthsOwned: 12,
      luxuryMultiplier: 1,
      isElectric: vehicle.fuelType === 'Электро',
    }).annualTax;
  }, [settings.taxRegionCode, vehicle.enginePower, vehicle.fuelType]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold text-ink tracking-tight">
            Финансы и расходы
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            {vehicle.make} {vehicle.model} · Стоимость владения и подробная статистика заправок
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onOpenTaxCalculator && (
            <button
              type="button"
              onClick={onOpenTaxCalculator}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-800 dark:text-purple-300 font-semibold text-xs border border-purple-500/30 transition-colors cursor-pointer whitespace-nowrap"
              title="Рассчитать транспортный налог по ставкам региона РФ"
            >
              <Landmark className="w-4 h-4 text-purple-700 dark:text-purple-400" />
              <span>Налог ({annualTaxEstimate.toLocaleString('ru-RU')} ₽/год)</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenFuelModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs tracking-tight transition-all shadow-md shadow-amber-500/20 cursor-pointer whitespace-nowrap"
          >
            <Fuel className="w-4 h-4 stroke-[2.5]" />
            <span>+ Заправка</span>
          </button>

          <button
            type="button"
            onClick={onOpenExpenseModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-control hover:bg-edge text-ink font-semibold text-xs border border-edge-strong transition-colors cursor-pointer whitespace-nowrap"
          >
            <Receipt className="w-4 h-4" />
            <span>+ Другой расход</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('fines');
              setTriggerAddFine(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/12 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 font-semibold text-xs border border-rose-500/30 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>+ Штраф ГИБДД</span>
          </button>
        </div>
      </div>

      {/* KPI Financial Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-panel border border-edge space-y-2 min-w-0">
          <span className="text-xs font-semibold text-ink-muted block">Стоимость владения за всё время</span>
          <div className="text-xl font-extrabold text-ink font-mono tabular-nums truncate">
            {formatCurrency(totalLifetime, settings.currency)}
          </div>
          <p className="text-[11px] text-ink-muted">
            Всего {vehicleExpenses.length} записей с момента покупки
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-panel border border-edge space-y-2 min-w-0">
          <span className="text-xs font-semibold text-ink-muted block">Стоимость 1 километра пути</span>
          <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums truncate">
            {costPerKm.toFixed(2)} ₽/км
          </div>
          <p className="text-[11px] text-ink-muted">
            или {formatCurrency(costPer1000Km, settings.currency)} на 1 000 км пробега
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-panel border border-edge space-y-2 min-w-0">
          <span className="text-xs font-semibold text-ink-muted block">Средний расход топлива</span>
          <div className="text-xl font-extrabold text-amber-700 dark:text-amber-400 font-mono tabular-nums truncate">
            {fuelStats.average} л/100 км
          </div>
          <p className="text-[11px] text-ink-muted">
            {fuelStats.latest ? `Крайняя заправка: ${fuelStats.latest} л/100 км` : 'По последовательным полным бакам'}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-panel border border-edge space-y-2 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-muted">Расходы за год</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              aria-label="Выбрать год расходов"
              className="px-2 py-0.5 rounded-lg bg-control border border-edge-strong text-[11px] font-mono text-ink cursor-pointer"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y} г.
                </option>
              ))}
            </select>
          </div>
          <div className="text-xl font-extrabold text-ink font-mono tabular-nums truncate">
            {formatCurrency(totalYear, settings.currency)}
          </div>
          <p className="text-[11px] text-ink-muted">
            ТО, топливо, страховка и налоги
          </p>
        </div>
      </div>

      {/* Segmented Tab Controls */}
      <div className="flex items-center gap-2 border-b border-edge pb-3 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'all'
              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
              : 'text-ink-muted hover:text-ink hover:bg-control'
          }`}
        >
          Все расходы ({vehicleExpenses.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('fuel')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'fuel'
              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
              : 'text-ink-muted hover:text-ink hover:bg-control'
          }`}
        >
          Журнал заправок ({fuelRecords.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'categories'
              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
              : 'text-ink-muted hover:text-ink hover:bg-control'
          }`}
        >
          Структура по категориям
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('fines')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'fines'
              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
              : 'text-ink-muted hover:text-ink hover:bg-control'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          <span>Штрафы ГИБДД</span>
          {unpaidFinesCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none">
              {unpaidFinesCount}
            </span>
          )}
        </button>
      </div>

      {/* Tab: GIBDD Fines */}
      {activeTab === 'fines' && (
        <FinesSection
          vehicle={vehicle}
          fines={fines}
          documents={documents}
          settings={settings}
          onSaveFine={onSaveFine}
          onPayFine={onPayFine}
          onDeleteFine={onDeleteFine}
          isAddModalOpen={triggerAddFine}
          onSetAddModalOpen={setTriggerAddFine}
        />
      )}

      {/* Tab: All Expenses */}
      {activeTab === 'all' && (
        <div className="space-y-3">
          {vehicleExpenses.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-panel border border-edge text-ink-muted text-xs">
              Расходов пока нет. Добавьте заправку или платёж.
            </div>
          ) : (
            vehicleExpenses.map((expense) => (
              <div
                key={expense.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-panel border border-edge hover:border-edge-strong transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    expense.category === 'fuel'
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                      : expense.category === 'insurance'
                      ? 'bg-blue-500/15 text-blue-700 dark:text-blue-400'
                      : expense.category === 'maintenance' || expense.category === 'repair'
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                      : 'bg-purple-500/15 text-purple-700 dark:text-purple-400'
                  }`}>
                    {expense.category === 'fuel' ? (
                      <Fuel className="w-4 h-4" />
                    ) : (
                      <Receipt className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-semibold text-ink block truncate">
                      {expense.title}
                    </span>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink-muted mt-0.5">
                      <span className="font-mono whitespace-nowrap">{formatDate(expense.date)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums whitespace-nowrap">{expense.mileage.toLocaleString('ru-RU')} км</span>
                      {expense.comment && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-ink-muted truncate max-w-[220px]">{expense.comment}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-edge">
                  <span className="text-sm font-bold text-ink font-mono tabular-nums mr-1">
                    {formatCurrency(expense.amount, settings.currency)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingExpense(expense)}
                      className="p-1.5 rounded-lg text-ink-muted hover:text-amber-600 dark:hover:text-amber-400 hover:bg-control transition-colors cursor-pointer"
                      title="Редактировать расход"
                      aria-label="Редактировать расход"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(expense)}
                      className="p-1.5 rounded-lg text-ink-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-control transition-colors cursor-pointer"
                      title="Удалить"
                      aria-label="Удалить"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab: Fuel Records */}
      {activeTab === 'fuel' && (
        <div className="space-y-4">
          <div className="p-4 bg-panel rounded-2xl border border-edge flex items-center justify-between flex-wrap gap-2 text-xs text-ink-2">
            <span>
              Алгоритм расчёта: расход вычисляется между <strong>полными баками</strong> при фиксации пройденных километров.
            </span>
            <span className="text-amber-700 dark:text-amber-400 font-semibold font-mono tabular-nums whitespace-nowrap">
              Среднее: {fuelStats.average} л / 100 км
            </span>
          </div>

          <div className="space-y-3">
            {fuelRecords.length === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-panel border border-edge text-ink-muted text-xs">
                Заправок пока не добавлено.
              </div>
            ) : (
              fuelRecords.map((fuel) => (
                <div
                  key={fuel.id}
                  className="p-4 rounded-xl bg-panel border border-edge flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                      <Fuel className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center flex-wrap gap-2">
                        <span className="text-sm font-bold text-ink">
                          {fuel.fuelDetails?.volume || 0} л {fuel.fuelDetails?.fuelType || ''}
                        </span>
                        {fuel.fuelDetails?.isFullTank && (
                          <span className="text-[10px] bg-amber-500/15 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-md font-semibold border border-amber-500/30 whitespace-nowrap">
                            Полный бак
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted mt-0.5">
                        <span className="font-mono whitespace-nowrap">{formatDate(fuel.date)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums whitespace-nowrap">{fuel.mileage.toLocaleString('ru-RU')} км</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-ink-2 truncate">{fuel.fuelDetails?.gasStation || 'АЗС'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-edge">
                    {fuel.fuelDetails?.consumptionLPer100Km && (
                      <div className="text-right">
                        <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 font-mono tabular-nums block">
                          {fuel.fuelDetails.consumptionLPer100Km} л/100 км
                        </span>
                        <span className="text-[10px] text-ink-muted">расход</span>
                      </div>
                    )}

                    <div className="text-right">
                      <span className="text-sm font-bold text-ink font-mono tabular-nums block">
                        {formatCurrency(fuel.amount, settings.currency)}
                      </span>
                      <span className="text-[11px] text-ink-muted font-mono tabular-nums">
                        {fuel.fuelDetails?.pricePerLiter || 0} ₽/л
                      </span>
                    </div>

                    <div className="flex items-center gap-1 ml-1">
                      <button
                        type="button"
                        onClick={() => setEditingExpense(fuel)}
                        className="p-1.5 rounded-lg text-ink-muted hover:text-amber-600 dark:hover:text-amber-400 hover:bg-control transition-colors cursor-pointer"
                        title="Редактировать заправку"
                        aria-label="Редактировать заправку"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(fuel)}
                        className="p-1.5 rounded-lg text-ink-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-control transition-colors cursor-pointer"
                        title="Удалить"
                        aria-label="Удалить заправку"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab: Categories Breakdown */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-panel border border-edge space-y-4">
            <h3 className="text-sm font-bold text-ink">
              Распределение расходов по статьям
            </h3>

            {categorySummary.length === 0 ? (
              <p className="text-xs text-ink-muted py-6 text-center">Нет расходов для построения статистики.</p>
            ) : (
              <div className="space-y-3 pt-2">
                {categorySummary.map((cat) => (
                  <div key={cat.category} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-ink truncate">{cat.label}</span>
                      <span className="font-mono tabular-nums text-ink-2 shrink-0 whitespace-nowrap">
                        {formatCurrency(cat.amount, settings.currency)} ({cat.percentage}%)
                      </span>
                    </div>

                    <div className="w-full bg-control h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${cat.color} rounded-full transition-all duration-500`}
                        style={{ width: `${cat.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 rounded-2xl bg-panel border border-edge space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-ink mb-2">
                Аналитика стоимости содержания
              </h3>
              <p className="text-xs text-ink-muted leading-relaxed">
                Приложение анализирует общие затраты на обслуживание, топливо, налоги и страховки, позволяя объективно оценить реальную стоимость километра владения автомобилем <strong className="text-ink">{vehicle.make} {vehicle.model}</strong>.
              </p>

              <div className="mt-4 p-4 bg-well rounded-xl border border-edge space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-ink-muted">Пройдено километров:</span>
                  <span className="font-mono tabular-nums text-ink">{deltaDistance.toLocaleString('ru-RU')} км</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-ink-muted">Стоимость 1 км:</span>
                  <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-bold">{costPerKm.toFixed(2)} ₽</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-ink-muted">Расход на 10 000 км:</span>
                  <span className="font-mono tabular-nums text-ink">{Math.round(costPerKm * 10000).toLocaleString('ru-RU')} ₽</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>Совет: своевременная замена масла каждые 7 500–8 000 км снижает риск дорогостоящего ремонта турбины и цепи ГРМ.</span>
            </div>
          </div>
        </div>
      )}

      {/* Edit Expense / Fuel Modal */}
      {editingExpense && (
        <ExpenseEditModal
          expense={editingExpense}
          onClose={() => setEditingExpense(null)}
          onSave={(updated) => {
            onEditExpense(updated);
            setEditingExpense(null);
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Удалить финансовую запись?"
        description={
          deleteTarget
            ? `Запись «${deleteTarget.title}» (${formatCurrency(deleteTarget.amount, settings.currency)}) будет удалена.`
            : ''
        }
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteExpense(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

// Modal for editing an existing expense or fuel record
const ExpenseEditModal: React.FC<{
  expense: ExpenseRecord;
  onClose: () => void;
  onSave: (record: ExpenseRecord) => void;
}> = ({ expense, onClose, onSave }) => {
  const isFuel = expense.category === 'fuel';
  const [date, setDate] = useState(expense.date);
  const [mileage, setMileage] = useState<number>(expense.mileage);
  const [category, setCategory] = useState<ExpenseCategory>(expense.category);
  const [title, setTitle] = useState(expense.title);
  const [amount, setAmount] = useState<string>(String(expense.amount));
  const [comment, setComment] = useState(expense.comment || '');

  const [fuelType, setFuelType] = useState<FuelType>(expense.fuelDetails?.fuelType || 'АИ-95');
  const [volume, setVolume] = useState<string>(String(expense.fuelDetails?.volume || '50'));
  const [pricePerLiter, setPricePerLiter] = useState<string>(String(expense.fuelDetails?.pricePerLiter || '68'));
  const [gasStation, setGasStation] = useState<string>(expense.fuelDetails?.gasStation || 'Лукойл');
  const [isFullTank, setIsFullTank] = useState<boolean>(expense.fuelDetails?.isFullTank ?? true);

  const handleVolumeChange = (v: string) => {
    setVolume(v);
    const volNum = parseFloat(v) || 0;
    const priceNum = parseFloat(pricePerLiter) || 0;
    if (volNum > 0 && priceNum > 0) {
      setAmount((volNum * priceNum).toFixed(0));
    }
  };

  const handlePriceChange = (p: string) => {
    setPricePerLiter(p);
    const volNum = parseFloat(volume) || 0;
    const priceNum = parseFloat(p) || 0;
    if (volNum > 0 && priceNum > 0) {
      setAmount((volNum * priceNum).toFixed(0));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount) || 0;
    const updated: ExpenseRecord = {
      ...expense,
      date,
      mileage: Number(mileage),
      category,
      title,
      amount: parsedAmount,
      comment,
      fuelDetails: isFuel
        ? {
            fuelType,
            volume: parseFloat(volume) || 0,
            pricePerLiter: parseFloat(pricePerLiter) || 0,
            isFullTank,
            gasStation,
            consumptionLPer100Km: expense.fuelDetails?.consumptionLPer100Km,
          }
        : undefined,
    };
    onSave(updated);
  };

  return (
    <MobileModal isOpen={true} onClose={onClose} maxWidthClass="max-w-lg">
        {/* Header */}
        <div
          data-modal-drag-zone="true"
          className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-edge shrink-0 bg-panel"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Edit3 className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <h2 className="text-base font-bold text-ink truncate">
              {isFuel ? 'Редактирование заправки' : 'Редактирование расхода'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-ink-muted hover:text-ink transition-colors cursor-pointer shrink-0"
            aria-label="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto modal-scroll-area space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1">Дата</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1">Пробег (км)</label>
              <input
                type="number"
                value={mileage}
                onChange={(e) => setMileage(Number(e.target.value))}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
                required
              />
            </div>
          </div>

          {!isFuel ? (
            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1">Категория</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
              >
                <option value="wash">Мойка / Детейлинг</option>
                <option value="parking">Парковка</option>
                <option value="toll">Платные дороги</option>
                <option value="insurance">Страхование (ОСАГО/КАСКО)</option>
                <option value="tax">Транспортный налог</option>
                <option value="fines">Штрафы ГИБДД</option>
                <option value="tuning">Тюнинг / Доработки</option>
                <option value="maintenance">Обслуживание</option>
                <option value="repair">Ремонт</option>
                <option value="other">Прочее</option>
              </select>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">Тип топлива</label>
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value as FuelType)}
                  className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
                >
                  <option value="АИ-92">АИ-92</option>
                  <option value="АИ-95">АИ-95</option>
                  <option value="АИ-98">АИ-98</option>
                  <option value="АИ-100">АИ-100</option>
                  <option value="Дизель">Дизель</option>
                  <option value="Газ (ГБО)">Газ (ГБО)</option>
                  <option value="Электро">Электро</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">АЗС / Сеть</label>
                <input
                  type="text"
                  value={gasStation}
                  onChange={(e) => setGasStation(e.target.value)}
                  className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
                />
              </div>
            </div>
          )}

          {isFuel && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">Объём (л)</label>
                <input
                  type="number"
                  step="0.01"
                  value={volume}
                  onChange={(e) => handleVolumeChange(e.target.value)}
                  className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">Цена за литр (₽)</label>
                <input
                  type="number"
                  step="0.1"
                  value={pricePerLiter}
                  onChange={(e) => handlePriceChange(e.target.value)}
                  className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-ink-2 mb-1">
              {isFuel ? 'Заголовок записи' : 'Название / Описание *'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-2 mb-1">Сумма (₽) *</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-amber-700 dark:text-amber-400 font-bold text-sm font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
              required
              min={0}
            />
          </div>

          {isFuel && (
            <div className="flex items-center gap-2 p-3 bg-well rounded-xl border border-edge">
              <input
                type="checkbox"
                id="editIsFullTank"
                checked={isFullTank}
                onChange={(e) => setIsFullTank(e.target.checked)}
                className="rounded border-edge-strong text-amber-500 focus:ring-amber-500 w-4 h-4 cursor-pointer"
              />
              <label htmlFor="editIsFullTank" className="text-xs text-ink cursor-pointer">
                Заправка до полного бака
              </label>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-ink-2 mb-1">Заметка / Комментарий</label>
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Детали, место, примечания..."
              className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-edge">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-colors shadow-md shadow-amber-500/20 cursor-pointer"
            >
              Сохранить изменения
            </button>
          </div>
        </form>
    </MobileModal>
  );
};
