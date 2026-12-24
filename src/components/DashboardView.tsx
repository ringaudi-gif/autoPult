import React, { useMemo, useState } from 'react';
import { 
  Fuel, 
  Receipt, 
  Wrench, 
  Gauge, 
  AlertTriangle, 
  Clock, 
  TrendingUp, 
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Shield,
  PhoneCall,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { 
  Vehicle, 
  MaintenanceRecord, 
  ExpenseRecord, 
  Reminder, 
  AppSettings,
  ConsumableItem,
  VehicleDocument,
  TrafficFine
} from '../types';
import { formatCurrency, formatDate, formatShortDate, calculateFuelConsumption, getDaysRemaining } from '../utils/formatters';
import { QuickModalType } from './QuickActionModals';

interface DashboardViewProps {
  vehicle: Vehicle;
  allVehicles: Vehicle[];
  maintenance: MaintenanceRecord[];
  expenses: ExpenseRecord[];
  reminders: Reminder[];
  documents: VehicleDocument[];
  fines?: TrafficFine[];
  settings: AppSettings;
  onOpenQuickModal: (type: QuickModalType) => void;
  onNavigateToTab: (tab: any) => void;
  onMarkReminderDone: (reminderId: string) => void;
  onOpenDrive2Modal: () => void;
  onOpenFines?: () => void;
}

const FALLBACK_CAR_IMAGE = '/src/assets/images/car_sedan_dark_1798099319588.jpg';

export const DashboardView: React.FC<DashboardViewProps> = ({
  vehicle,
  maintenance,
  expenses,
  reminders,
  documents,
  fines = [],
  settings,
  onOpenQuickModal,
  onNavigateToTab,
  onMarkReminderDone,
  onOpenDrive2Modal,
  onOpenFines,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const unpaidFines = useMemo(
    () => fines.filter((f) => f.vehicleId === vehicle.id && f.status === 'unpaid'),
    [fines, vehicle.id]
  );

  const unpaidFinesToPay = useMemo(() => {
    return unpaidFines.reduce((sum, f) => {
      const daysLeft =
        f.hasDiscount && f.discountDeadline ? getDaysRemaining(f.discountDeadline) : null;
      const activeDiscount = daysLeft !== null && daysLeft >= 0;
      return sum + (activeDiscount ? Math.round(f.amount * 0.75 * 100) / 100 : f.amount);
    }, 0);
  }, [unpaidFines]);

  // Reset image error state when switching vehicle or updating photoUrl
  React.useEffect(() => {
    setImgFailed(false);
  }, [vehicle.id, vehicle.photoUrl]);

  // Insurance documents for this car
  const osagoDoc = useMemo(() => {
    return documents.find((d) => d.vehicleId === vehicle.id && d.type === 'osago');
  }, [documents, vehicle.id]);

  const kaskoDoc = useMemo(() => {
    return documents.find((d) => d.vehicleId === vehicle.id && d.type === 'kasko');
  }, [documents, vehicle.id]);

  const osagoDaysLeft = osagoDoc?.expiryDate ? getDaysRemaining(osagoDoc.expiryDate) : null;
  const kaskoDaysLeft = kaskoDoc?.expiryDate ? getDaysRemaining(kaskoDoc.expiryDate) : null;

  // Urgent insurance warning if either is expiring within 30 days or expired
  const insuranceAlert = useMemo(() => {
    if (osagoDaysLeft !== null && osagoDaysLeft < 0) {
      return {
        level: 'danger' as const,
        title: 'Внимание: срок действия полиса ОСАГО истёк!',
        desc: `Полис ${osagoDoc?.docNumber || ''} завершился ${formatDate(osagoDoc?.expiryDate || '')}. Управление автомобилем без ОСАГО влечёт штрафы ГИБДД и регресс при ДТП.`,
      };
    }
    if (osagoDaysLeft !== null && osagoDaysLeft <= 30) {
      return {
        level: 'warning' as const,
        title: `Полис ОСАГО истекает через ${osagoDaysLeft} дн.`,
        desc: `Полис ${osagoDoc?.docNumber || ''} действует до ${formatDate(osagoDoc?.expiryDate || '')}. Оформите продление заранее.`,
      };
    }
    if (kaskoDaysLeft !== null && kaskoDaysLeft < 0) {
      return {
        level: 'warning' as const,
        title: 'Полис КАСКО завершился',
        desc: `Полис ${kaskoDoc?.docNumber || ''} истёк ${formatDate(kaskoDoc?.expiryDate || '')}. Автомобиль не защищён от ущерба и угона.`,
      };
    }
    if (kaskoDaysLeft !== null && kaskoDaysLeft <= 30) {
      return {
        level: 'warning' as const,
        title: `Полис КАСКО истекает через ${kaskoDaysLeft} дн.`,
        desc: `Полис ${kaskoDoc?.docNumber || ''} действует до ${formatDate(kaskoDoc?.expiryDate || '')}.`,
      };
    }
    return null;
  }, [osagoDaysLeft, kaskoDaysLeft, osagoDoc, kaskoDoc]);

  // Filter records for active vehicle
  const carMaintenance = useMemo(() => {
    return maintenance
      .filter((m) => m.vehicleId === vehicle.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [maintenance, vehicle.id]);

  const carExpenses = useMemo(() => {
    return expenses
      .filter((e) => e.vehicleId === vehicle.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, vehicle.id]);

  const carReminders = useMemo(() => {
    return reminders
      .filter((r) => r.vehicleId === vehicle.id && !r.isCompleted)
      .sort((a, b) => {
        if (a.dueMileage && vehicle.currentMileage >= a.dueMileage) return -1;
        if (b.dueMileage && vehicle.currentMileage >= b.dueMileage) return 1;
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        return 0;
      });
  }, [reminders, vehicle.id, vehicle.currentMileage]);

  const fuelStats = useMemo(() => {
    return calculateFuelConsumption(expenses, vehicle.id);
  }, [expenses, vehicle.id]);

  const monthlyStats = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const currentMonthExpenses = carExpenses.filter((e) => {
      const d = new Date(e.date);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
    });

    const currentMonthTotal = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const lifetimeTotal = carExpenses.reduce((sum, e) => sum + e.amount, 0);
    const deltaKm = Math.max(1, vehicle.currentMileage - vehicle.purchaseMileage);
    const costPerKm = deltaKm > 0 ? lifetimeTotal / deltaKm : 0;

    const monthNames = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
    const barData: { monthName: string; amount: number; isCurrent: boolean }[] = [];

    for (let i = 5; i >= 0; i--) {
      const targetDate = new Date(currentYear, currentMonth - i, 1);
      const targetYear = targetDate.getFullYear();
      const targetM = targetDate.getMonth();

      const monthSum = carExpenses
        .filter((e) => {
          const d = new Date(e.date);
          return d.getFullYear() === targetYear && d.getMonth() === targetM;
        })
        .reduce((sum, e) => sum + e.amount, 0);

      barData.push({
        monthName: monthNames[targetM],
        amount: monthSum,
        isCurrent: i === 0,
      });
    }

    const maxBarAmount = Math.max(...barData.map((b) => b.amount), 10000);

    return {
      currentMonthTotal,
      lifetimeTotal,
      costPerKm,
      barData,
      maxBarAmount,
    };
  }, [carExpenses, vehicle.currentMileage, vehicle.purchaseMileage]);

  const consumableStatuses: ConsumableItem[] = useMemo(() => {
    const lastOilRecord = carMaintenance.find((m) => m.category === 'oil_change' || m.category === 'scheduled_to');
    const lastOilKm = lastOilRecord ? lastOilRecord.mileage : Math.max(0, vehicle.currentMileage - 6000);
    const oilDiff = Math.max(0, vehicle.currentMileage - lastOilKm);
    const oilInterval = 8000;
    const oilRemainingKm = Math.max(0, oilInterval - oilDiff);
    const oilPercent = Math.max(0, Math.min(100, Math.round((oilRemainingKm / oilInterval) * 100)));

    const lastBrakeRecord = carMaintenance.find((m) => m.category === 'brakes');
    const lastBrakeKm = lastBrakeRecord ? lastBrakeRecord.mileage : Math.max(0, vehicle.currentMileage - 14000);
    const brakeDiff = Math.max(0, vehicle.currentMileage - lastBrakeKm);
    const brakeInterval = 30000;
    const brakeRemainingKm = Math.max(0, brakeInterval - brakeDiff);
    const brakePercent = Math.max(0, Math.min(100, Math.round((brakeRemainingKm / brakeInterval) * 100)));

    const lastFilterRecord = carMaintenance.find((m) => m.category === 'filters' || m.category === 'scheduled_to');
    const lastFilterKm = lastFilterRecord ? lastFilterRecord.mileage : Math.max(0, vehicle.currentMileage - 8000);
    const filterDiff = Math.max(0, vehicle.currentMileage - lastFilterKm);
    const filterInterval = 15000;
    const filterRemainingKm = Math.max(0, filterInterval - filterDiff);
    const filterPercent = Math.max(0, Math.min(100, Math.round((filterRemainingKm / filterInterval) * 100)));

    return [
      {
        id: 'oil',
        title: 'Моторное масло и фильтр',
        category: 'oil_change',
        currentKm: oilDiff,
        targetIntervalKm: oilInterval,
        lastReplacedKm: lastOilKm,
        lastReplacedDate: lastOilRecord ? lastOilRecord.date : '—',
        percentageRemaining: oilPercent,
        status: oilPercent < 15 ? 'urgent' : oilPercent < 35 ? 'warning' : 'good',
      },
      {
        id: 'filters',
        title: 'Воздушный и салонный фильтры',
        category: 'filters',
        currentKm: filterDiff,
        targetIntervalKm: filterInterval,
        lastReplacedKm: lastFilterKm,
        lastReplacedDate: lastFilterRecord ? lastFilterRecord.date : '—',
        percentageRemaining: filterPercent,
        status: filterPercent < 15 ? 'urgent' : filterPercent < 35 ? 'warning' : 'good',
      },
      {
        id: 'brakes',
        title: 'Тормозные колодки / жидкость',
        category: 'brakes',
        currentKm: brakeDiff,
        targetIntervalKm: brakeInterval,
        lastReplacedKm: lastBrakeKm,
        lastReplacedDate: lastBrakeRecord ? lastBrakeRecord.date : '—',
        percentageRemaining: brakePercent,
        status: brakePercent < 15 ? 'urgent' : brakePercent < 35 ? 'warning' : 'good',
      },
    ];
  }, [carMaintenance, vehicle.currentMileage]);

  const recentFeed = useMemo(() => {
    const combined: {
      id: string;
      date: string;
      mileage: number;
      title: string;
      category: string;
      amount: number;
      type: 'maintenance' | 'expense' | 'fuel';
      subtitle?: string;
    }[] = [];

    carMaintenance.slice(0, 5).forEach((m) => {
      combined.push({
        id: m.id,
        date: m.date,
        mileage: m.mileage,
        title: m.title,
        category: m.category,
        amount: m.totalCost,
        type: 'maintenance',
        subtitle: m.serviceCenter,
      });
    });

    carExpenses.slice(0, 8).forEach((e) => {
      if (!combined.some((c) => c.title === e.title && c.date === e.date)) {
        combined.push({
          id: e.id,
          date: e.date,
          mileage: e.mileage,
          title: e.title,
          category: e.category,
          amount: e.amount,
          type: e.category === 'fuel' ? 'fuel' : 'expense',
          subtitle: e.fuelDetails ? `${e.fuelDetails.volume} л · ${e.fuelDetails.gasStation}` : e.comment,
        });
      }
    });

    return combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6);
  }, [carMaintenance, carExpenses]);

  const vehicleSubtitle = [
    vehicle.generation,
    `${vehicle.engineDisplacement} (${vehicle.enginePower} л.с.)`,
    vehicle.transmission,
    vehicle.driveType,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="space-y-6 pb-12">
      
      {/* 1. Main Hero Vehicle Card & Quick Status */}
      <div className="relative rounded-2xl bg-panel border border-edge shadow-sm dark:shadow-xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6 lg:p-8 items-center">
          
          {/* Left: Vehicle Specs & Odometer */}
          <div className="lg:col-span-7 space-y-5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 font-mono text-xs font-semibold tracking-wider uppercase border border-amber-500/30">
                {vehicle.plateNumber || 'БЕЗ НОМЕРА'}
              </span>
              {vehicle.vin && (
                <span className="text-xs text-ink-muted font-mono break-all">
                  VIN: {vehicle.vin}
                </span>
              )}
              <span className="text-ink-muted" aria-hidden="true">·</span>
              <span className="text-xs text-ink-muted">
                {vehicle.year} г.
              </span>
              {vehicle.drive2Url && (
                <>
                  <span className="text-ink-muted" aria-hidden="true">·</span>
                  <a
                    href={vehicle.drive2Url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-600/15 hover:bg-red-600/25 text-red-700 dark:text-red-400 border border-red-500/30 text-[11px] font-semibold transition-colors whitespace-nowrap"
                    title="Открыть страницу автомобиля на Drive2.ru"
                  >
                    <span>D2 БЖ</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </>
              )}
            </div>

            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight text-balance">
                {vehicle.make} {vehicle.model}
              </h1>
              <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                {vehicleSubtitle}
              </p>
            </div>

            {/* Live Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="p-3 bg-well rounded-xl border border-edge min-w-0">
                <span className="text-[11px] text-ink-muted font-medium block truncate">Текущий пробег</span>
                <span className="text-base sm:text-lg font-bold text-ink font-mono tabular-nums block truncate">
                  {vehicle.currentMileage.toLocaleString('ru-RU')}
                  <span className="text-xs font-normal text-ink-muted ml-1">км</span>
                </span>
              </div>

              <div className="p-3 bg-well rounded-xl border border-edge min-w-0">
                <span className="text-[11px] text-ink-muted font-medium block truncate">Расход топлива</span>
                <span className="text-base sm:text-lg font-bold text-amber-600 dark:text-amber-400 font-mono tabular-nums block truncate">
                  {fuelStats.average}
                  <span className="text-xs font-normal text-ink-muted ml-1">л/100</span>
                </span>
              </div>

              <div className="p-3 bg-well rounded-xl border border-edge min-w-0">
                <span className="text-[11px] text-ink-muted font-medium block truncate">Расходы в месяце</span>
                <span className="text-base sm:text-lg font-bold text-ink font-mono tabular-nums block truncate">
                  {formatCurrency(monthlyStats.currentMonthTotal, settings.currency)}
                </span>
              </div>

              <div className="p-3 bg-well rounded-xl border border-edge min-w-0">
                <span className="text-[11px] text-ink-muted font-medium block truncate">Стоимость 1 км</span>
                <span className="text-base sm:text-lg font-bold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums block truncate">
                  {monthlyStats.costPerKm.toFixed(1)}
                  <span className="text-xs font-normal text-ink-muted ml-1">₽/км</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right: Realistic Vehicle Image Preview */}
          <div className="lg:col-span-5 relative group min-w-0">
            <div className="aspect-16/9 rounded-xl overflow-hidden bg-neutral-900 border border-edge shadow-lg relative">
              <img
                src={imgFailed || !vehicle.photoUrl ? FALLBACK_CAR_IMAGE : vehicle.photoUrl}
                alt={`${vehicle.make} ${vehicle.model}`}
                referrerPolicy="no-referrer"
                onError={() => {
                  if (!imgFailed) setImgFailed(true);
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
              
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-xs text-neutral-100">
                <span className="font-medium bg-black/65 backdrop-blur-xs px-2.5 py-1 rounded-md border border-white/15 truncate min-w-0">
                  {vehicle.fuelType} · Бак {vehicle.tankCapacity} л
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateToTab('garage')}
                  className="flex items-center gap-1 text-amber-300 hover:text-amber-200 font-semibold cursor-pointer shrink-0 whitespace-nowrap bg-black/55 px-2.5 py-1 rounded-md"
                >
                  <span>Паспорт</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* 2. Quick Action Bar */}
        <div className="border-t border-edge bg-well/70 p-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <span className="text-xs font-semibold text-ink-muted">
              Быстрые действия:
            </span>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => onOpenQuickModal('fuel')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-panel hover:bg-control text-ink-2 hover:text-amber-700 dark:hover:text-amber-300 border border-edge hover:border-amber-500/40 text-xs font-medium transition-all cursor-pointer whitespace-nowrap"
              >
                <Fuel className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>+ Заправка</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenQuickModal('expense')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-panel hover:bg-control text-ink-2 hover:text-blue-700 dark:hover:text-blue-300 border border-edge hover:border-blue-500/40 text-xs font-medium transition-all cursor-pointer whitespace-nowrap"
              >
                <Receipt className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>+ Расход</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenQuickModal('maintenance')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-panel hover:bg-control text-ink-2 hover:text-emerald-700 dark:hover:text-emerald-300 border border-edge hover:border-emerald-500/40 text-xs font-medium transition-all cursor-pointer whitespace-nowrap"
              >
                <Wrench className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>+ Записать ремонт/ТО</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenQuickModal('mileage')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-panel hover:bg-control text-ink-2 hover:text-purple-700 dark:hover:text-purple-300 border border-edge hover:border-purple-500/40 text-xs font-medium transition-all cursor-pointer whitespace-nowrap"
              >
                <Gauge className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span>+ Пробег</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenQuickModal('insurance')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 text-blue-700 dark:text-blue-300 border border-blue-500/40 text-xs font-medium transition-all cursor-pointer whitespace-nowrap"
              >
                <Shield className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>+ Страховка</span>
              </button>

              {onOpenFines && (
                <button
                  type="button"
                  onClick={onOpenFines}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/12 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30 text-xs font-medium transition-all cursor-pointer whitespace-nowrap"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                  <span>Штрафы ГИБДД</span>
                  {unpaidFines.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none">
                      {unpaidFines.length}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onOpenDrive2Modal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/15 hover:bg-red-600/25 text-red-700 dark:text-red-300 border border-red-500/30 text-xs font-medium transition-all cursor-pointer whitespace-nowrap"
                title="Экспорт/импорт бортового журнала Drive2.ru"
              >
                <span className="w-3.5 h-3.5 rounded-xs bg-red-600 text-white font-extrabold flex items-center justify-center text-[8px] shrink-0">
                  D2
                </span>
                <span>Drive2.ru</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Unpaid GIBDD Fines Alert */}
      {unpaidFines.length > 0 && onOpenFines && (
        <div className="p-4 rounded-2xl border bg-rose-500/10 border-rose-500/35 text-rose-800 dark:text-rose-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-3 min-w-0">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
            <div className="min-w-0">
              <strong className="text-sm font-bold block">
                Штрафы ГИБДД к оплате: {unpaidFines.length} шт. ({formatCurrency(unpaidFinesToPay, settings.currency)})
              </strong>
              <p className="text-ink-2 text-xs mt-0.5">
                {unpaidFines[0].articleCode}. Проверьте срок действия скидки 25%.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenFines}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shrink-0 whitespace-nowrap cursor-pointer shadow-sm"
          >
            Открыть штрафы
          </button>
        </div>
      )}

      {/* Insurance Alert Banner if expiring or expired */}
      {insuranceAlert && (
        <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
          insuranceAlert.level === 'danger'
            ? 'bg-rose-500/10 border-rose-500/40 text-rose-800 dark:text-rose-300'
            : 'bg-amber-500/10 border-amber-500/40 text-amber-800 dark:text-amber-300'
        }`}>
          <div className="flex items-start gap-3 min-w-0">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <strong className="text-sm font-bold block">{insuranceAlert.title}</strong>
              <p className="text-ink-2 text-xs mt-0.5">{insuranceAlert.desc}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenQuickModal('insurance')}
            className={`px-4 py-2 rounded-xl font-bold text-xs shrink-0 whitespace-nowrap cursor-pointer shadow-sm ${
              insuranceAlert.level === 'danger'
                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                : 'bg-amber-500 hover:bg-amber-400 text-neutral-950'
            }`}
          >
            Продлить полис
          </button>
        </div>
      )}

      {/* Dedicated Insurance Overview Card (ОСАГО и КАСКО) */}
      <div className="rounded-2xl bg-panel border border-edge p-4 sm:p-6 space-y-4">
        <div className="flex items-start sm:items-center justify-between flex-wrap gap-3">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5 sm:mt-0" />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-ink leading-snug">
                Страхование автомобиля (ОСАГО / КАСКО)
              </h2>
              <span className="text-[11px] text-ink-muted mt-0.5 block">
                Сроки действия полисов, коэффициенты КБМ и телефоны горячей линии при ДТП
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => onOpenQuickModal('insurance')}
              className="text-xs text-blue-700 dark:text-blue-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>+ Оформить / Продлить</span>
            </button>
            <span className="text-ink-muted hidden sm:inline" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigateToTab('documents')}
              className="text-xs text-ink-muted hover:text-ink hidden sm:flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Все документы</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* OSAGO Card */}
          <div className="p-4 rounded-xl bg-well border border-edge space-y-3 flex flex-col justify-between min-w-0">
            <div className="space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 shrink-0">
                    ОСАГО
                  </span>
                  <span className="text-xs font-semibold text-ink-2 truncate">
                    Обязательное страхование
                  </span>
                </div>

                {osagoDoc ? (
                  <span className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded whitespace-nowrap shrink-0 ${
                    osagoDaysLeft !== null && osagoDaysLeft < 0
                      ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                      : osagoDaysLeft !== null && osagoDaysLeft <= 30
                      ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                      : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                  }`}>
                    {osagoDaysLeft !== null && osagoDaysLeft < 0
                      ? 'Истёк'
                      : osagoDaysLeft !== null && osagoDaysLeft <= 30
                      ? `Истекает (${osagoDaysLeft} дн.)`
                      : 'Активен'}
                  </span>
                ) : (
                  <span className="text-[11px] text-ink-muted bg-control px-2 py-0.5 rounded whitespace-nowrap shrink-0">
                    Не оформлен
                  </span>
                )}
              </div>

              {osagoDoc ? (
                <div className="space-y-1.5 text-xs text-ink-2 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-muted shrink-0">Полис:</span>
                    <span className="font-mono font-semibold text-ink truncate">{osagoDoc.docNumber}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-muted shrink-0">Страховщик:</span>
                    <span className="text-ink truncate">{osagoDoc.issuer || 'Страховая компания'}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-ink-muted shrink-0">Действует до:</span>
                    <span className="font-mono text-ink text-right">
                      {formatDate(osagoDoc.expiryDate || '')}
                      {osagoDaysLeft !== null && osagoDaysLeft >= 0 && (
                        <span className="text-ink-muted text-[11px] ml-1">
                          (ещё {osagoDaysLeft} дн.)
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-muted shrink-0">КБМ водителя:</span>
                    <span className="text-amber-700 dark:text-amber-400 font-mono font-medium truncate">
                      {osagoDoc.insuranceDetails?.kbm ? `${osagoDoc.insuranceDetails.kbm}` : '0.46 (13 класс)'}
                    </span>
                  </div>
                  {osagoDoc.insuranceDetails?.emergencyPhone && (
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-edge">
                      <span className="text-ink-muted text-[11px] flex items-center gap-1 shrink-0">
                        <PhoneCall className="w-3 h-3 text-ink-muted" />
                        <span>При ДТП:</span>
                      </span>
                      <a
                        href={`tel:${osagoDoc.insuranceDetails.emergencyPhone}`}
                        className="font-mono text-[11px] text-blue-700 dark:text-blue-400 hover:underline truncate"
                      >
                        {osagoDoc.insuranceDetails.emergencyPhone}
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-ink-muted py-3">
                  Полис ОСАГО не сохранён. Добавьте номер и дату окончания для включения контроля сроков.
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-edge flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onOpenQuickModal('insurance')}
                className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer whitespace-nowrap"
              >
                {osagoDoc ? 'Продлить ОСАГО' : '+ Внести ОСАГО'}
              </button>
              {osagoDoc && (
                <button
                  type="button"
                  onClick={() => onNavigateToTab('documents')}
                  className="text-[11px] text-ink-muted hover:text-ink cursor-pointer whitespace-nowrap"
                >
                  Карточка полиса
                </button>
              )}
            </div>
          </div>

          {/* KASKO Card */}
          <div className="p-4 rounded-xl bg-well border border-edge space-y-3 flex flex-col justify-between min-w-0">
            <div className="space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-500/20 text-blue-800 dark:text-blue-300 border border-blue-500/30 shrink-0">
                    КАСКО
                  </span>
                  <span className="text-xs font-semibold text-ink-2 truncate">
                    Добровольное страхование
                  </span>
                </div>

                {kaskoDoc ? (
                  <span className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded whitespace-nowrap shrink-0 ${
                    kaskoDaysLeft !== null && kaskoDaysLeft < 0
                      ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                      : kaskoDaysLeft !== null && kaskoDaysLeft <= 30
                      ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                      : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                  }`}>
                    {kaskoDaysLeft !== null && kaskoDaysLeft < 0
                      ? 'Истёк'
                      : kaskoDaysLeft !== null && kaskoDaysLeft <= 30
                      ? `Истекает (${kaskoDaysLeft} дн.)`
                      : 'Активен'}
                  </span>
                ) : (
                  <span className="text-[11px] text-ink-muted bg-control px-2 py-0.5 rounded whitespace-nowrap shrink-0">
                    Не оформлен
                  </span>
                )}
              </div>

              {kaskoDoc ? (
                <div className="space-y-1.5 text-xs text-ink-2 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-muted shrink-0">Полис:</span>
                    <span className="font-mono font-semibold text-ink truncate">{kaskoDoc.docNumber}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-muted shrink-0">Страховщик:</span>
                    <span className="text-ink truncate">{kaskoDoc.issuer || 'Страховая компания'}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-ink-muted shrink-0">Действует до:</span>
                    <span className="font-mono text-ink text-right">
                      {formatDate(kaskoDoc.expiryDate || '')}
                      {kaskoDaysLeft !== null && kaskoDaysLeft >= 0 && (
                        <span className="text-ink-muted text-[11px] ml-1">
                          (ещё {kaskoDaysLeft} дн.)
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-muted shrink-0">Франшиза:</span>
                    <span className="text-blue-700 dark:text-blue-300 font-medium truncate">
                      {kaskoDoc.insuranceDetails?.franchise || 'Без франшизы'}
                    </span>
                  </div>
                  {kaskoDoc.insuranceDetails?.emergencyPhone && (
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-edge">
                      <span className="text-ink-muted text-[11px] flex items-center gap-1 shrink-0">
                        <PhoneCall className="w-3 h-3 text-ink-muted" />
                        <span>Эвакуация 24/7:</span>
                      </span>
                      <a
                        href={`tel:${kaskoDoc.insuranceDetails.emergencyPhone}`}
                        className="font-mono text-[11px] text-blue-700 dark:text-blue-400 hover:underline truncate"
                      >
                        {kaskoDoc.insuranceDetails.emergencyPhone}
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-ink-muted py-3">
                  Полис КАСКО не оформлен. Вы можете внести полис для защиты от ущерба и угона.
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-edge flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onOpenQuickModal('insurance')}
                className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
              >
                {kaskoDoc ? 'Продлить КАСКО' : '+ Оформить КАСКО'}
              </button>
              {kaskoDoc && (
                <button
                  type="button"
                  onClick={() => onNavigateToTab('documents')}
                  className="text-[11px] text-ink-muted hover:text-ink cursor-pointer whitespace-nowrap"
                >
                  Карточка полиса
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Middle Section: Consumable Health & Upcoming Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Consumable Status */}
        <div className="lg:col-span-7 rounded-2xl bg-panel border border-edge p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <h2 className="text-base font-bold text-ink">
                Состояние расходников и ресурс
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateToTab('maintenance')}
              className="text-xs text-amber-700 dark:text-amber-400 hover:underline font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Регламент</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4 pt-1">
            {consumableStatuses.map((item) => {
              const remainingKm = Math.max(0, item.targetIntervalKm - item.currentKm);
              return (
                <div key={item.id} className="p-3.5 bg-well rounded-xl border border-edge space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-x-3 gap-y-1 text-xs">
                    <span className="font-semibold text-ink">{item.title}</span>
                    <span className="font-mono tabular-nums text-ink-muted">
                      {item.percentageRemaining}% ресурса · ещё ~{remainingKm.toLocaleString('ru-RU')} км
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-control h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        item.percentageRemaining < 20
                          ? 'bg-rose-500'
                          : item.percentageRemaining < 40
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${item.percentageRemaining}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink-muted">
                    <span>Заменено на {item.lastReplacedKm.toLocaleString('ru-RU')} км ({formatShortDate(item.lastReplacedDate)})</span>
                    <span>Интервал: {item.targetIntervalKm.toLocaleString('ru-RU')} км</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Reminders Widget */}
        <div className="lg:col-span-5 rounded-2xl bg-panel border border-edge p-4 sm:p-6 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              <div className="flex items-center gap-2 min-w-0">
                <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                <h2 className="text-base font-bold text-ink">
                  Ближайшие события
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab('calendar')}
                className="text-xs text-blue-700 dark:text-blue-400 hover:underline font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Все ({carReminders.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {carReminders.length === 0 ? (
              <div className="text-center py-8 text-ink-muted text-xs">
                Все плановые работы выполнены, напоминаний нет.
              </div>
            ) : (
              <div className="space-y-2.5">
                {carReminders.slice(0, 3).map((reminder) => {
                  const isKmDue = reminder.dueMileage && vehicle.currentMileage >= reminder.dueMileage;
                  const kmLeft = reminder.dueMileage ? reminder.dueMileage - vehicle.currentMileage : null;
                  
                  return (
                    <div
                      key={reminder.id}
                      className="p-3 bg-well rounded-xl border border-edge flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="text-xs font-semibold text-ink break-words">
                          {reminder.title}
                        </div>
                        <div className="text-[11px] text-ink-muted flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          {reminder.dueMileage && (
                            <span className={isKmDue ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'text-ink-2'}>
                              {kmLeft !== null && kmLeft <= 0
                                ? `Просрочено на ${Math.abs(kmLeft).toLocaleString('ru-RU')} км`
                                : `через ${kmLeft?.toLocaleString('ru-RU')} км`}
                            </span>
                          )}
                          {reminder.dueMileage && reminder.dueDate && <span aria-hidden="true">·</span>}
                          {reminder.dueDate && (
                            <span>до {formatShortDate(reminder.dueDate)}</span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onMarkReminderDone(reminder.id)}
                        className="px-2.5 py-1 rounded-lg bg-control hover:bg-emerald-500/20 text-ink-2 hover:text-emerald-700 dark:hover:text-emerald-400 text-[11px] font-medium border border-edge-strong transition-colors shrink-0 whitespace-nowrap cursor-pointer"
                        title="Отметить как выполненное"
                      >
                        Сделано
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-edge">
            <button
              type="button"
              onClick={() => onNavigateToTab('calendar')}
              className="w-full py-2 px-3 rounded-xl bg-control hover:bg-edge text-ink-2 hover:text-ink text-xs font-medium transition-colors text-center cursor-pointer"
            >
              + Создать напоминание по сроку или пробегу
            </button>
          </div>
        </div>

      </div>

      {/* 4. Bottom Section: Cost Overview & Recent Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Cost Overview Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-panel border border-edge p-4 sm:p-6 space-y-4">
          <div className="flex items-start sm:items-center justify-between flex-wrap gap-2">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <h2 className="text-base font-bold text-ink">
                  Динамика расходов
                </h2>
              </div>
              <p className="text-xs text-ink-muted mt-0.5">
                За последние 6 месяцев
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateToTab('finance')}
              className="text-xs text-amber-700 dark:text-amber-400 hover:underline font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Все финансы</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bar Chart Container */}
          <div className="pt-2">
            <div className="h-48 flex items-end justify-between gap-2 sm:gap-3 px-1 sm:px-2 border-b border-edge pb-3">
              {monthlyStats.barData.map((bar, idx) => {
                const heightPercent = bar.amount > 0
                  ? Math.max(10, Math.min(100, Math.round((bar.amount / monthlyStats.maxBarAmount) * 100)))
                  : 0;
                const formattedShort = bar.amount >= 1000
                  ? `${Math.round(bar.amount / 1000)}k`
                  : bar.amount > 0
                  ? String(Math.round(bar.amount))
                  : '0';

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end min-w-0">
                    <span className="text-[10px] font-mono tabular-nums text-ink-muted whitespace-nowrap">
                      {formattedShort}
                    </span>
                    <div className="w-full max-w-[44px] flex-1 min-h-0 bg-well rounded-t-lg border border-edge/60 relative overflow-hidden flex items-end">
                      {heightPercent > 0 ? (
                        <div
                          className={`w-full rounded-t-md transition-all duration-500 ${
                            bar.isCurrent
                              ? 'bg-gradient-to-t from-amber-600 to-amber-400'
                              : 'bg-slate-400/70 dark:bg-neutral-600'
                          }`}
                          style={{ height: `${heightPercent}%` }}
                        />
                      ) : (
                        <div className="w-full h-1 bg-edge" />
                      )}
                    </div>
                    <span className={`text-xs font-medium whitespace-nowrap ${bar.isCurrent ? 'text-amber-700 dark:text-amber-400 font-bold' : 'text-ink-muted'}`}>
                      {bar.monthName}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-ink-muted pt-3">
              <span>Всего за период: <strong className="font-mono tabular-nums text-ink">{formatCurrency(monthlyStats.lifetimeTotal, settings.currency)}</strong></span>
              <span className="text-amber-700 dark:text-amber-400 font-mono tabular-nums">Текущий месяц: {formatCurrency(monthlyStats.currentMonthTotal, settings.currency)}</span>
            </div>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="lg:col-span-5 rounded-2xl bg-panel border border-edge p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-ink">
              Последние записи
            </h2>
            <span className="text-xs text-ink-muted">
              Хроника
            </span>
          </div>

          <div className="space-y-3 pt-1">
            {recentFeed.length === 0 ? (
              <div className="text-center py-8 text-ink-muted text-xs">
                Пока нет сохранённых записей.
              </div>
            ) : (
              recentFeed.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-well rounded-xl border border-edge gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      item.type === 'fuel'
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                        : item.type === 'maintenance'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                    }`}>
                      {item.type === 'fuel' ? (
                        <Fuel className="w-4 h-4" />
                      ) : item.type === 'maintenance' ? (
                        <Wrench className="w-4 h-4" />
                      ) : (
                        <Receipt className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-ink truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-ink-muted font-mono tabular-nums truncate">
                        {formatShortDate(item.date)} · {item.mileage.toLocaleString('ru-RU')} км
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-bold text-ink font-mono tabular-nums">
                      {formatCurrency(item.amount, settings.currency)}
                    </div>
                    {item.subtitle && (
                      <div className="text-[10px] text-ink-muted truncate max-w-[110px]">
                        {item.subtitle}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
