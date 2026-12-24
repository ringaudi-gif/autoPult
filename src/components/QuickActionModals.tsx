import React, { useState } from 'react';
import {
  X,
  Fuel,
  Receipt,
  Wrench,
  Gauge,
  Plus,
  Trash2,
  Sparkles,
  AlertCircle,
  Shield,
} from 'lucide-react';
import {
  Vehicle,
  FuelType,
  ExpenseCategory,
  MaintenanceCategory,
  PartItem,
  AppSettings,
} from '../types';
import { MobileModal } from './MobileModal';
import { PhotoPickerField } from './PhotoPickerField';

export type QuickModalType = 'menu' | 'fuel' | 'expense' | 'maintenance' | 'mileage' | 'insurance' | null;

interface QuickActionModalsProps {
  type: QuickModalType;
  isOpen: boolean;
  onClose: () => void;
  activeVehicle: Vehicle | null;
  settings: AppSettings;
  onSaveFuel: (data: {
    vehicleId: string;
    date: string;
    mileage: number;
    volume: number;
    pricePerLiter: number;
    totalAmount: number;
    fuelType: FuelType;
    gasStation: string;
    isFullTank: boolean;
    comment?: string;
  }) => void;
  onSaveExpense: (data: {
    vehicleId: string;
    date: string;
    mileage: number;
    category: ExpenseCategory;
    title: string;
    amount: number;
    comment?: string;
  }) => void;
  onSaveMaintenance: (data: {
    vehicleId: string;
    date: string;
    mileage: number;
    category: MaintenanceCategory;
    title: string;
    description?: string;
    workCost: number;
    partsCost: number;
    serviceCenter: string;
    isDiy: boolean;
    parts: PartItem[];
    nextDueMileage?: number;
    nextDueDate?: string;
  }) => void;
  onSaveInsurance: (data: {
    vehicleId: string;
    policyType: 'osago' | 'kasko';
    insurer: string;
    policyNumber: string;
    startDate: string;
    endDate: string;
    cost?: number;
    kbm?: number;
    franchise?: string;
    driversAllowed?: 'unlimited' | 'named';
    emergencyPhone?: string;
    notes?: string;
    addToExpenses: boolean;
  }) => void;
  onUpdateMileage: (vehicleId: string, newMileage: number) => void;
  onOpenSpecific: (type: QuickModalType) => void;
}

export const QuickActionModals: React.FC<QuickActionModalsProps> = ({
  type,
  isOpen,
  onClose,
  activeVehicle,
  settings,
  onSaveFuel,
  onSaveExpense,
  onSaveMaintenance,
  onSaveInsurance,
  onUpdateMileage,
  onOpenSpecific,
}) => {
  if (!isOpen || !activeVehicle) return null;

  return (
    <MobileModal isOpen={isOpen && Boolean(activeVehicle)} onClose={onClose} maxWidthClass="max-w-lg">
      {/* Modal Header */}
      <div
        data-modal-drag-zone="true"
        className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-edge shrink-0 bg-panel"
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="text-xs text-ink-muted font-medium shrink-0">Автомобиль:</span>
          <span className="text-xs font-semibold text-ink truncate">
            {activeVehicle.make} {activeVehicle.model} ({activeVehicle.plateNumber})
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-control transition-colors shrink-0 cursor-pointer"
          aria-label="Закрыть окно"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Modal Body */}
      <div className="p-5 sm:p-6 overflow-y-auto modal-scroll-area space-y-4">
          {type === 'menu' && (
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-ink">
                Что вы хотите записать?
              </h3>
              <p className="text-xs text-ink-muted">
                Быстрая фиксация расходов, заправок, ТО или страховых полисов
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenSpecific('fuel')}
                  className="flex flex-col items-center justify-center p-4 rounded-xl bg-well hover:bg-control border border-edge hover:border-amber-500/50 text-ink transition-all group text-center cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                    <Fuel className="w-6 h-6" />
                  </div>
                  <span className="font-semibold text-sm text-ink">Заправка</span>
                  <span className="text-[11px] text-ink-muted mt-0.5">Топливо и расход</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenSpecific('expense')}
                  className="flex flex-col items-center justify-center p-4 rounded-xl bg-well hover:bg-control border border-edge hover:border-amber-500/50 text-ink transition-all group text-center cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                    <Receipt className="w-6 h-6" />
                  </div>
                  <span className="font-semibold text-sm text-ink">Расход</span>
                  <span className="text-[11px] text-ink-muted mt-0.5">Мойка, парковка, налог</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenSpecific('maintenance')}
                  className="flex flex-col items-center justify-center p-4 rounded-xl bg-well hover:bg-control border border-edge hover:border-amber-500/50 text-ink transition-all group text-center cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                    <Wrench className="w-6 h-6" />
                  </div>
                  <span className="font-semibold text-sm text-ink">Ремонт / ТО</span>
                  <span className="text-[11px] text-ink-muted mt-0.5">Масло, запчасти, работы</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenSpecific('mileage')}
                  className="flex flex-col items-center justify-center p-4 rounded-xl bg-well hover:bg-control border border-edge hover:border-amber-500/50 text-ink transition-all group text-center cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                    <Gauge className="w-6 h-6" />
                  </div>
                  <span className="font-semibold text-sm text-ink">Пробег</span>
                  <span className="text-[11px] text-ink-muted mt-0.5">Быстрое обновление</span>
                </button>
              </div>

              {/* Dedicated full-width insurance button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onOpenSpecific('insurance')}
                  className="w-full flex items-center justify-between gap-3 p-3.5 rounded-xl bg-blue-500/10 dark:bg-gradient-to-r dark:from-blue-900/40 dark:to-neutral-800 border border-blue-500/30 hover:border-blue-500/60 transition-all group cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="font-semibold text-sm text-ink block truncate">
                        Страховка ОСАГО / КАСКО
                      </span>
                      <span className="text-[11px] text-ink-muted block truncate">
                        Оформить или продлить полис, настроить напоминания
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0">
                    + Полис
                  </span>
                </button>
              </div>
            </div>
          )}

          {type === 'fuel' && (
            <FuelForm
              activeVehicle={activeVehicle}
              settings={settings}
              onClose={onClose}
              onSave={onSaveFuel}
            />
          )}

          {type === 'expense' && (
            <ExpenseForm
              activeVehicle={activeVehicle}
              settings={settings}
              onClose={onClose}
              onSave={onSaveExpense}
            />
          )}

          {type === 'maintenance' && (
            <MaintenanceForm
              activeVehicle={activeVehicle}
              settings={settings}
              onClose={onClose}
              onSave={onSaveMaintenance}
            />
          )}

          {type === 'mileage' && (
            <MileageForm
              activeVehicle={activeVehicle}
              onClose={onClose}
              onSave={(newMileage) => {
                onUpdateMileage(activeVehicle.id, newMileage);
                onClose();
              }}
            />
          )}

          {type === 'insurance' && (
            <InsuranceForm
              activeVehicle={activeVehicle}
              settings={settings}
              onClose={onClose}
              onSave={onSaveInsurance}
            />
          )}
        </div>
    </MobileModal>
  );
};

// Sub-Form: Fuel
const FuelForm: React.FC<{
  activeVehicle: Vehicle;
  settings: AppSettings;
  onClose: () => void;
  onSave: (data: any) => void;
}> = ({ activeVehicle, onClose, onSave }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mileage, setMileage] = useState<number>(activeVehicle.currentMileage);
  const [fuelType, setFuelType] = useState<FuelType>(activeVehicle.fuelType);
  const [volume, setVolume] = useState<string>('50');
  const [pricePerLiter, setPricePerLiter] = useState<string>('72.5');
  const [totalAmount, setTotalAmount] = useState<string>('3625');
  const [gasStation, setGasStation] = useState<string>('Лукойл');
  const [isFullTank, setIsFullTank] = useState<boolean>(true);
  const [comment, setComment] = useState<string>('');

  const handleVolumeChange = (v: string) => {
    setVolume(v);
    const volNum = parseFloat(v) || 0;
    const priceNum = parseFloat(pricePerLiter) || 0;
    if (volNum > 0 && priceNum > 0) {
      setTotalAmount((volNum * priceNum).toFixed(0));
    }
  };

  const handlePriceChange = (p: string) => {
    setPricePerLiter(p);
    const volNum = parseFloat(volume) || 0;
    const priceNum = parseFloat(p) || 0;
    if (volNum > 0 && priceNum > 0) {
      setTotalAmount((volNum * priceNum).toFixed(0));
    }
  };

  const handleTotalChange = (tot: string) => {
    setTotalAmount(tot);
    const totNum = parseFloat(tot) || 0;
    const priceNum = parseFloat(pricePerLiter) || 0;
    if (totNum > 0 && priceNum > 0) {
      setVolume((totNum / priceNum).toFixed(2));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      vehicleId: activeVehicle.id,
      date,
      mileage: Number(mileage),
      volume: parseFloat(volume) || 0,
      pricePerLiter: parseFloat(pricePerLiter) || 0,
      totalAmount: parseFloat(totalAmount) || 0,
      fuelType,
      gasStation,
      isFullTank,
      comment,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <Fuel className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
        <h3 className="text-base font-semibold text-ink">Новая заправка</h3>
      </div>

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
          <label className="block text-xs font-medium text-ink-2 mb-1">Текущий пробег (км)</label>
          <input
            type="number"
            value={mileage}
            onChange={(e) => setMileage(Number(e.target.value))}
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
            required
            min={0}
          />
        </div>
      </div>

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
            <option value="Электро">Электро (кВт·ч)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">АЗС / Сеть</label>
          <input
            type="text"
            value={gasStation}
            onChange={(e) => setGasStation(e.target.value)}
            placeholder="Лукойл, Роснефть, Teboil..."
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink placeholder-ink-muted text-xs focus:ring-1 focus:ring-amber-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">Объём (л)</label>
          <input
            type="number"
            inputMode="decimal"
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
            inputMode="decimal"
            step="0.1"
            value={pricePerLiter}
            onChange={(e) => handlePriceChange(e.target.value)}
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">Итого (₽)</label>
          <input
            type="number"
            inputMode="decimal"
            value={totalAmount}
            onChange={(e) => handleTotalChange(e.target.value)}
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-amber-700 dark:text-amber-400 font-semibold text-xs font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
            required
          />
        </div>
      </div>

      <div className="flex items-center gap-2 p-3 bg-well rounded-xl border border-edge">
        <input
          type="checkbox"
          id="isFullTank"
          checked={isFullTank}
          onChange={(e) => setIsFullTank(e.target.checked)}
          className="rounded border-edge-strong text-amber-500 focus:ring-amber-500 w-4 h-4 cursor-pointer shrink-0"
        />
        <label htmlFor="isFullTank" className="text-xs text-ink-2 cursor-pointer">
          Полный бак (рекомендуется для точного расчёта среднего расхода)
        </label>
      </div>

      <div>
        <label className="block text-xs font-medium text-ink-2 mb-1">Заметка / Комментарий</label>
        <input
          type="text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Например: до полного, трасса М-11"
          className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink placeholder-ink-muted text-xs focus:ring-1 focus:ring-amber-500"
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
          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-colors shadow-lg shadow-amber-500/20 cursor-pointer"
        >
          Сохранить заправку
        </button>
      </div>
    </form>
  );
};

// Sub-Form: Expense
const ExpenseForm: React.FC<{
  activeVehicle: Vehicle;
  settings: AppSettings;
  onClose: () => void;
  onSave: (data: any) => void;
}> = ({ activeVehicle, onClose, onSave }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mileage, setMileage] = useState<number>(activeVehicle.currentMileage);
  const [category, setCategory] = useState<ExpenseCategory>('wash');
  const [title, setTitle] = useState<string>('Комплексная мойка');
  const [amount, setAmount] = useState<string>('1800');
  const [comment, setComment] = useState<string>('');

  const categories: { id: ExpenseCategory; label: string }[] = [
    { id: 'wash', label: 'Мойка / Детейлинг' },
    { id: 'parking', label: 'Парковка' },
    { id: 'toll', label: 'Платные дороги' },
    { id: 'insurance', label: 'Страхование (ОСАГО/КАСКО)' },
    { id: 'tax', label: 'Транспортный налог' },
    { id: 'fines', label: 'Штрафы ГИБДД' },
    { id: 'tuning', label: 'Тюнинг / Доработки' },
    { id: 'other', label: 'Прочее' },
  ];

  const handleCategorySelect = (cat: ExpenseCategory) => {
    setCategory(cat);
    switch (cat) {
      case 'wash': setTitle('Комплексная мойка кузова и салона'); break;
      case 'parking': setTitle('Городская парковка'); break;
      case 'toll': setTitle('Транспондер М-11 / ЦКАД'); break;
      case 'insurance': setTitle('Продление полиса страхования'); break;
      case 'tax': setTitle('Транспортный налог'); break;
      case 'fines': setTitle('Штраф за превышение скорости'); break;
      case 'tuning': setTitle('Аксессуары / Доработка'); break;
      default: setTitle('Прочие расходы'); break;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      vehicleId: activeVehicle.id,
      date,
      mileage: Number(mileage),
      category,
      title,
      amount: parseFloat(amount) || 0,
      comment,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <Receipt className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
        <h3 className="text-base font-semibold text-ink">Добавить расход</h3>
      </div>

      <div>
        <label className="block text-xs font-medium text-ink-2 mb-1.5">Категория расхода</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleCategorySelect(c.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors text-left truncate cursor-pointer border ${
                category === c.id
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
                  : 'bg-well text-ink-2 hover:bg-control border-edge'
              }`}
              title={c.label}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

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

      <div>
        <label className="block text-xs font-medium text-ink-2 mb-1">Название / Описание</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
          required
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-ink-2 mb-1">Сумма (₽)</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0"
          className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-amber-700 dark:text-amber-400 font-bold text-sm font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
          required
          min={0}
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-ink-2 mb-1">Заметка</label>
        <input
          type="text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Детали платежа, место..."
          className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink placeholder-ink-muted text-xs focus:ring-1 focus:ring-amber-500"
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
          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-colors shadow-lg shadow-amber-500/20 cursor-pointer"
        >
          Записать расход
        </button>
      </div>
    </form>
  );
};

// Sub-Form: Maintenance & Repair (with parts list and next scheduled due)
const MaintenanceForm: React.FC<{
  activeVehicle: Vehicle;
  settings: AppSettings;
  onClose: () => void;
  onSave: (data: any) => void;
}> = ({ activeVehicle, onClose, onSave }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mileage, setMileage] = useState<number>(activeVehicle.currentMileage);
  const [category, setCategory] = useState<MaintenanceCategory>('oil_change');
  const [title, setTitle] = useState<string>('Замена моторного масла и фильтра');
  const [description] = useState<string>('');
  const [serviceCenter, setServiceCenter] = useState<string>('Apex European Auto');
  const [isDiy, setIsDiy] = useState<boolean>(false);
  const [workCost, setWorkCost] = useState<string>('2500');
  const [parts, setParts] = useState<PartItem[]>([
    { id: '1', name: 'Моторное масло 0W-30 (5 л)', brand: 'Motul', quantity: 1, cost: 7500 },
    { id: '2', name: 'Масляный фильтр', brand: 'Mann', quantity: 1, cost: 1400 },
  ]);

  const [nextDueMileage, setNextDueMileage] = useState<string>(
    String(activeVehicle.currentMileage + 8000)
  );
  const [nextDueDate, setNextDueDate] = useState<string>(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 6);
    return d.toISOString().split('T')[0];
  });
  const [receiptPhoto, setReceiptPhoto] = useState<string>('');

  const partsTotal = parts.reduce((sum, p) => sum + p.cost, 0);
  const totalCost = (isDiy ? 0 : parseFloat(workCost) || 0) + partsTotal;

  const handleAddPart = () => {
    setParts([
      ...parts,
      { id: Date.now().toString(), name: '', brand: '', quantity: 1, cost: 0 },
    ]);
  };

  const handleRemovePart = (id: string) => {
    setParts(parts.filter((p) => p.id !== id));
  };

  const handleUpdatePart = (id: string, field: keyof PartItem, value: any) => {
    setParts(
      parts.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      vehicleId: activeVehicle.id,
      date,
      mileage: Number(mileage),
      category,
      title,
      description,
      workCost: isDiy ? 0 : parseFloat(workCost) || 0,
      partsCost: partsTotal,
      serviceCenter: isDiy ? 'Своими руками' : serviceCenter,
      isDiy,
      parts,
      nextDueMileage: nextDueMileage ? Number(nextDueMileage) : undefined,
      nextDueDate: nextDueDate || undefined,
      receiptPhoto: receiptPhoto || undefined,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <Wrench className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <h3 className="text-base font-semibold text-ink">Записать ремонт / ТО</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">Категория</label>
          <select
            value={category}
            onChange={(e) => {
              const val = e.target.value as MaintenanceCategory;
              setCategory(val);
              if (val === 'oil_change') setTitle('Замена моторного масла и фильтра');
              if (val === 'scheduled_to') setTitle('Плановое техническое обслуживание');
              if (val === 'brakes') setTitle('Замена тормозных колодок / дисков');
              if (val === 'tires') setTitle('Сезонная смена шин / балансировка');
              if (val === 'filters') setTitle('Замена воздушного и салонного фильтра');
              if (val === 'suspension') setTitle('Ремонт подвески');
            }}
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
          >
            <option value="oil_change">Замена масла и фильтра</option>
            <option value="scheduled_to">Плановое ТО</option>
            <option value="filters">Фильтры (возд. / салон)</option>
            <option value="brakes">Тормозная система</option>
            <option value="suspension">Подвеска и рулевое</option>
            <option value="engine">Двигатель и зажигание</option>
            <option value="transmission">Трансмиссия и КПП</option>
            <option value="electrics">Электрика и АКБ</option>
            <option value="tires">Шины и диски</option>
            <option value="body">Кузов и покраска</option>
            <option value="diy">Своими руками</option>
            <option value="other">Прочее обслуживание</option>
          </select>
        </div>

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
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">Название работы</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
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

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-xs text-ink-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isDiy}
            onChange={(e) => setIsDiy(e.target.checked)}
            className="rounded border-edge-strong text-amber-500 focus:ring-amber-500 w-4 h-4 cursor-pointer shrink-0"
          />
          <span>Своими руками (без сервиса)</span>
        </label>
      </div>

      {!isDiy && (
        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">Автосервис / Исполнитель</label>
          <input
            type="text"
            value={serviceCenter}
            onChange={(e) => setServiceCenter(e.target.value)}
            placeholder="Название СТО или мастера"
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink placeholder-ink-muted text-xs focus:ring-1 focus:ring-amber-500"
          />
        </div>
      )}

      {/* Parts Breakdown */}
      <div className="p-3 bg-well rounded-xl border border-edge space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-semibold text-ink">Использованные запчасти / материалы</span>
          <button
            type="button"
            onClick={handleAddPart}
            className="flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-400 hover:underline font-medium cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Добавить деталь</span>
          </button>
        </div>

        <div className="space-y-2 max-h-40 overflow-y-auto pr-0.5">
          {parts.map((part) => (
            <div key={part.id} className="grid grid-cols-12 gap-1.5 items-center">
              <input
                type="text"
                placeholder="Наименование"
                value={part.name}
                onChange={(e) => handleUpdatePart(part.id, 'name', e.target.value)}
                className="col-span-12 sm:col-span-5 px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink placeholder-ink-muted text-xs"
              />
              <input
                type="text"
                placeholder="Бренд"
                value={part.brand || ''}
                onChange={(e) => handleUpdatePart(part.id, 'brand', e.target.value)}
                className="col-span-5 sm:col-span-3 px-2 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink placeholder-ink-muted text-xs"
              />
              <input
                type="number"
                placeholder="Сумма"
                value={part.cost || ''}
                onChange={(e) => handleUpdatePart(part.id, 'cost', parseFloat(e.target.value) || 0)}
                className="col-span-5 sm:col-span-3 px-2 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink placeholder-ink-muted text-xs font-mono tabular-nums text-right"
              />
              <button
                type="button"
                onClick={() => handleRemovePart(part.id)}
                className="col-span-2 sm:col-span-1 p-1.5 text-ink-muted hover:text-rose-600 dark:hover:text-rose-400 transition-colors flex justify-end cursor-pointer"
                aria-label="Удалить деталь"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Cost summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-well rounded-xl border border-edge">
        <div>
          <label className="block text-[11px] text-ink-muted mb-1">Работы (₽)</label>
          <input
            type="number"
            value={isDiy ? '0' : workCost}
            onChange={(e) => setWorkCost(e.target.value)}
            disabled={isDiy}
            className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink disabled:opacity-50 text-xs font-mono tabular-nums"
          />
        </div>

        <div>
          <label className="block text-[11px] text-ink-muted mb-1">Запчасти (₽)</label>
          <div className="px-2.5 py-1.5 bg-panel border border-edge rounded-lg text-ink text-xs font-mono tabular-nums">
            {partsTotal.toLocaleString('ru-RU')} ₽
          </div>
        </div>

        <div>
          <label className="block text-[11px] text-amber-700 dark:text-amber-400 font-medium mb-1">Итого стоимость</label>
          <div className="px-2.5 py-1.5 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-700 dark:text-amber-300 font-bold text-xs font-mono tabular-nums">
            {totalCost.toLocaleString('ru-RU')} ₽
          </div>
        </div>
      </div>

      {/* Next Due Planning */}
      <div className="p-3 bg-well rounded-xl border border-edge space-y-2">
        <div className="flex items-center gap-1.5 text-xs text-ink-2 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>Запланировать следующую замену (авто-напоминание)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-ink-muted mb-1">Следующий пробег (км)</label>
            <input
              type="number"
              value={nextDueMileage}
              onChange={(e) => setNextDueMileage(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-control border border-edge-strong rounded-lg text-ink text-xs font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] text-ink-muted mb-1">Следующая дата</label>
            <input
              type="date"
              value={nextDueDate}
              onChange={(e) => setNextDueDate(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-control border border-edge-strong rounded-lg text-ink text-xs"
            />
          </div>
        </div>
      </div>

      {/* Receipt / Service Photo */}
      <PhotoPickerField
        label="Фото чека / заказ-наряда (необязательно)"
        value={receiptPhoto}
        onChange={setReceiptPhoto}
        aspectClass="aspect-[4/3]"
        helperText="Прикрепите фото заказ-наряда, чека или упаковки запчасти с телефона"
      />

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
          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-colors shadow-lg shadow-amber-500/20 cursor-pointer"
        >
          Сохранить ТО
        </button>
      </div>
    </form>
  );
};

// Sub-Form: Ultra-fast Mileage Update
const MileageForm: React.FC<{
  activeVehicle: Vehicle;
  onClose: () => void;
  onSave: (mileage: number) => void;
}> = ({ activeVehicle, onClose, onSave }) => {
  const [newMileage, setNewMileage] = useState<number>(activeVehicle.currentMileage);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMileage >= 0) {
      onSave(Number(newMileage));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <Gauge className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
        <h3 className="text-base font-semibold text-ink">Обновить пробег</h3>
      </div>

      <p className="text-xs text-ink-muted">
        Укажите текущие показания одометра. Приложение автоматически пересчитает остаток ресурса масла, тормозов и фильтров.
      </p>

      <div className="p-4 bg-well rounded-xl border border-edge space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
          <span>Текущий сохранённый:</span>
          <span className="font-mono tabular-nums text-ink font-semibold">
            {activeVehicle.currentMileage.toLocaleString('ru-RU')} км
          </span>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1.5">
            Новые показания одометра (км)
          </label>
          <div className="relative">
            <input
              type="number"
              inputMode="numeric"
              value={newMileage}
              onChange={(e) => setNewMileage(Number(e.target.value))}
              className="w-full pl-4 pr-12 py-3 bg-panel border border-edge-strong rounded-xl text-ink text-lg font-bold font-mono tabular-nums focus:ring-2 focus:ring-amber-500"
              required
              min={activeVehicle.currentMileage}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-ink-muted">
              КМ
            </span>
          </div>
        </div>

        {newMileage > activeVehicle.currentMileage && (
          <div className="text-[11px] text-amber-700 dark:text-amber-400 font-medium flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              Прирост пробега: +{(newMileage - activeVehicle.currentMileage).toLocaleString('ru-RU')} км
            </span>
          </div>
        )}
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
          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-colors shadow-lg shadow-amber-500/20 cursor-pointer"
        >
          Обновить пробег
        </button>
      </div>
    </form>
  );
};

// Sub-Form: OSAGO / KASKO Insurance Policy
const InsuranceForm: React.FC<{
  activeVehicle: Vehicle;
  settings: AppSettings;
  onClose: () => void;
  onSave: (data: any) => void;
}> = ({ activeVehicle, onClose, onSave }) => {
  const [policyType, setPolicyType] = useState<'osago' | 'kasko'>('osago');

  const commonInsurers = [
    { name: 'СПАО «Ингосстрах»', phone: '8 (800) 100-77-55' },
    { name: '«РЕСО-Гарантия»', phone: '8 (800) 234-18-02' },
    { name: '«АльфаСтрахование»', phone: '8 (800) 333-0-999' },
    { name: '«Т-Страхование» (Тинькофф)', phone: '8 (800) 707-99-97' },
    { name: 'САО «ВСК»', phone: '8 (800) 775-77-51' },
    { name: 'АО «СОГАЗ»', phone: '8 (800) 333-0-888' },
    { name: '«Ренессанс Страхование»', phone: '8 (800) 333-8-800' },
    { name: 'ООО «СК «Согласие»', phone: '8 (800) 755-00-01' },
    { name: 'Другая страховая компания', phone: '' },
  ];

  const [insurer, setInsurer] = useState<string>(commonInsurers[0].name);
  const [policyNumber, setPolicyNumber] = useState<string>('');
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string>(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  });

  const [cost, setCost] = useState<string>('11400');
  const [kbm, setKbm] = useState<string>('0.46');
  const [franchise, setFranchise] = useState<string>('Без франшизы');
  const [driversAllowed, setDriversAllowed] = useState<'unlimited' | 'named'>('unlimited');
  const [emergencyPhone, setEmergencyPhone] = useState<string>(commonInsurers[0].phone);
  const [notes, setNotes] = useState<string>('');
  const [addToExpenses, setAddToExpenses] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleInsurerChange = (name: string) => {
    setInsurer(name);
    const found = commonInsurers.find((c) => c.name === name);
    if (found && found.phone) {
      setEmergencyPhone(found.phone);
    }
  };

  const handlePolicyTypeSwitch = (type: 'osago' | 'kasko') => {
    setPolicyType(type);
    if (type === 'osago') {
      if (!cost || cost === '98000') setCost('11400');
    } else {
      if (!cost || cost === '11400') setCost('98000');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!policyNumber.trim()) {
      setErrorMsg('Пожалуйста, введите серию и номер страхового полиса.');
      return;
    }
    setErrorMsg(null);

    onSave({
      vehicleId: activeVehicle.id,
      policyType,
      insurer,
      policyNumber: policyNumber.trim().toUpperCase(),
      startDate,
      endDate,
      cost: parseFloat(cost) || 0,
      kbm: policyType === 'osago' ? parseFloat(kbm) || undefined : undefined,
      franchise: policyType === 'kasko' ? franchise : undefined,
      driversAllowed,
      emergencyPhone,
      notes,
      addToExpenses,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Header with Type Selector */}
      <div className="flex items-center justify-between gap-3 flex-wrap pb-2 border-b border-edge">
        <div className="flex items-center gap-2 min-w-0">
          <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          <h3 className="text-base font-semibold text-ink">
            Оформить / Продлить полис
          </h3>
        </div>

        {/* OSAGO / KASKO Toggle */}
        <div className="flex items-center gap-1 p-1 bg-control rounded-lg border border-edge shrink-0">
          <button
            type="button"
            onClick={() => handlePolicyTypeSwitch('osago')}
            className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              policyType === 'osago'
                ? 'bg-amber-500 text-neutral-950 shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            ОСАГО
          </button>
          <button
            type="button"
            onClick={() => handlePolicyTypeSwitch('kasko')}
            className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              policyType === 'kasko'
                ? 'bg-blue-500 text-white shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            КАСКО
          </button>
        </div>
      </div>

      <p className="text-xs text-ink-muted">
        {policyType === 'osago'
          ? 'Обязательное страхование гражданской ответственности. Защищает от выплат при ДТП.'
          : 'Добровольное комплексное страхование автомобиля от ущерба, угона, стихийных бедствий.'}
      </p>

      {errorMsg && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Insurer & Number */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">
            Страховая компания *
          </label>
          <select
            value={insurer}
            onChange={(e) => handleInsurerChange(e.target.value)}
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
          >
            {commonInsurers.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">
            Серия и номер полиса *
          </label>
          <input
            type="text"
            placeholder={policyType === 'osago' ? 'ХХХ 0284910294' : 'KSK-990-28192'}
            value={policyNumber}
            onChange={(e) => {
              setPolicyNumber(e.target.value.toUpperCase());
              if (errorMsg) setErrorMsg(null);
            }}
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink placeholder-ink-muted text-xs font-mono uppercase focus:ring-1 focus:ring-amber-500"
            required
          />
        </div>
      </div>

      {/* Dates: Start & Expiry */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">
            Дата начала действия
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">
            Дата окончания (до) *
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-amber-700 dark:text-amber-300 text-xs font-bold"
            required
          />
        </div>
      </div>

      {/* Cost & Drivers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">
            Стоимость полиса (₽)
          </label>
          <input
            type="number"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">
            Водители
          </label>
          <select
            value={driversAllowed}
            onChange={(e) => setDriversAllowed(e.target.value as 'unlimited' | 'named')}
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
          >
            <option value="unlimited">Без ограничений (мультидрайв)</option>
            <option value="named">По списку допущенных водителей</option>
          </select>
        </div>
      </div>

      {/* OSAGO specific fields: KBM */}
      {policyType === 'osago' && (
        <div className="p-3 bg-well rounded-xl border border-edge space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
            <span className="font-semibold text-ink">Коэффициент КБМ (бонус-малус)</span>
            <span className="text-amber-700 dark:text-amber-400 font-mono font-bold whitespace-nowrap">
              {kbm === '0.46' ? 'Скидка 54% (13 класс)' : `КБМ ${kbm}`}
            </span>
          </div>
          <select
            value={kbm}
            onChange={(e) => setKbm(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs font-mono"
          >
            <option value="0.46">0.46 — 13 класс (максимальная скидка 54% за 10 лет без аварий)</option>
            <option value="0.5">0.50 — 12 класс (скидка 50%)</option>
            <option value="0.55">0.55 — 11 класс (скидка 45%)</option>
            <option value="0.6">0.60 — 10 класс (скидка 40%)</option>
            <option value="0.7">0.70 — 8 класс (скидка 30%)</option>
            <option value="0.8">0.80 — 6 класс (скидка 20%)</option>
            <option value="1.0">1.00 — 3 класс (базовый тариф для новичков)</option>
            <option value="1.17">1.17 — 2 класс (надбавка +17%)</option>
            <option value="1.76">1.76 — 1 класс (надбавка +76%)</option>
          </select>
        </div>
      )}

      {/* KASKO specific fields: Franchise & Coverage */}
      {policyType === 'kasko' && (
        <div className="p-3 bg-well rounded-xl border border-edge space-y-2">
          <label className="block text-xs font-semibold text-ink">Условия франшизы</label>
          <select
            value={franchise}
            onChange={(e) => setFranchise(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs"
          >
            <option value="Без франшизы">Без франшизы (полное возмещение с 1-го случая)</option>
            <option value="10 000 ₽ со 2-го случая">10 000 ₽ со второго страхового случая</option>
            <option value="15 000 ₽ безусловная">15 000 ₽ безусловная франшиза</option>
            <option value="30 000 ₽ безусловная">30 000 ₽ безусловная франшиза</option>
            <option value="Только Угон и Тоталь">Только крупные риски (Угон и Полная гибель)</option>
          </select>
        </div>
      )}

      {/* Emergency Phone & Auto-remind check */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">
            Горячая линия при ДТП
          </label>
          <input
            type="text"
            value={emergencyPhone}
            onChange={(e) => setEmergencyPhone(e.target.value)}
            placeholder="8 (800) 100-77-55"
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink placeholder-ink-muted text-xs font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">
            Заметка
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Электронный полис, ремонт у дилера..."
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink placeholder-ink-muted text-xs"
          />
        </div>
      </div>

      <div className="space-y-2 pt-1">
        <label className="flex items-center gap-2 text-xs text-ink-2 cursor-pointer">
          <input
            type="checkbox"
            checked={addToExpenses}
            onChange={(e) => setAddToExpenses(e.target.checked)}
            className="rounded border-edge-strong text-amber-500 focus:ring-amber-500 w-4 h-4 cursor-pointer shrink-0"
          />
          <span>Внести стоимость полиса ({parseFloat(cost || '0').toLocaleString('ru-RU')} ₽) в расходы</span>
        </label>

        <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl text-[11px] text-blue-700 dark:text-blue-300 flex items-center gap-2">
          <Sparkles className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400" />
          <span>
            При сохранении приложение автоматически создаст напоминания в календаре за 30 дней и за 7 дней до окончания полиса.
          </span>
        </div>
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
          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-colors shadow-lg shadow-amber-500/20 cursor-pointer"
        >
          Сохранить полис и напоминания
        </button>
      </div>
    </form>
  );
};
