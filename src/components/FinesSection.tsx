import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  AppSettings,
  TrafficFine,
  TrafficFineStatus,
  Vehicle,
  VehicleDocument,
} from '../types';
import { formatCurrency, formatDate, getDaysRemaining } from '../utils/formatters';
import { ConfirmModal } from './ConfirmModal';
import { MobileModal } from './MobileModal';
import { PhotoPickerField } from './PhotoPickerField';

interface FinesSectionProps {
  vehicle: Vehicle;
  fines: TrafficFine[];
  documents: VehicleDocument[];
  settings: AppSettings;
  onSaveFine: (fine: TrafficFine, createReminder?: boolean) => void;
  onPayFine: (fine: TrafficFine, paidAmount: number) => void;
  onDeleteFine: (id: string) => void;
  isAddModalOpen?: boolean;
  onSetAddModalOpen?: (open: boolean) => void;
}

const KOAP_PRESETS: { articleCode: string; amount: number; hasDiscount: boolean }[] = [
  {
    articleCode: '12.9 ч.2 — Превышение скорости на 20–40 км/ч',
    amount: 750,
    hasDiscount: true,
  },
  {
    articleCode: '12.9 ч.3 — Превышение скорости на 40–60 км/ч',
    amount: 1500,
    hasDiscount: true,
  },
  {
    articleCode: '12.16 ч.1 — Нарушение разметки / знаков',
    amount: 750,
    hasDiscount: true,
  },
  {
    articleCode: '12.16 ч.5 — Нарушение правил остановки / стоянки (МСК/СПБ)',
    amount: 4500,
    hasDiscount: true,
  },
  {
    articleCode: '12.12 ч.1 — Проезд на запрещающий сигнал светофора',
    amount: 1500,
    hasDiscount: true,
  },
  {
    articleCode: '12.17 ч.1.2 — Выезд на выделенную полосу (МСК/СПБ)',
    amount: 4500,
    hasDiscount: true,
  },
  {
    articleCode: '12.37 ч.2 — Отсутствие полиса ОСАГО',
    amount: 800,
    hasDiscount: true,
  },
  {
    articleCode: '12.20 — Нарушение правил пользования световыми приборами',
    amount: 500,
    hasDiscount: true,
  },
];

function addDaysIso(baseDateStr: string, days: number): string {
  const d = baseDateStr ? new Date(baseDateStr) : new Date();
  if (isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export const FinesSection: React.FC<FinesSectionProps> = ({
  vehicle,
  fines,
  documents,
  settings,
  onSaveFine,
  onPayFine,
  onDeleteFine,
  isAddModalOpen,
  onSetAddModalOpen,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | TrafficFineStatus>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [editingFine, setEditingFine] = useState<TrafficFine | null>(null);
  const [isExistingEdit, setIsExistingEdit] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TrafficFine | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<{ title: string; url: string } | null>(null);

  const stsDoc = useMemo(
    () => documents.find((d) => d.vehicleId === vehicle.id && d.type === 'sts'),
    [documents, vehicle.id]
  );

  const vehicleFines = useMemo(() => {
    return fines
      .filter((f) => f.vehicleId === vehicle.id)
      .sort((a, b) => {
        if (a.status === 'unpaid' && b.status !== 'unpaid') return -1;
        if (a.status !== 'unpaid' && b.status === 'unpaid') return 1;
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });
  }, [fines, vehicle.id]);

  const filteredFines = useMemo(() => {
    if (statusFilter === 'all') return vehicleFines;
    return vehicleFines.filter((f) => f.status === statusFilter);
  }, [vehicleFines, statusFilter]);

  const unpaidFines = useMemo(
    () => vehicleFines.filter((f) => f.status === 'unpaid'),
    [vehicleFines]
  );

  const paidFines = useMemo(
    () => vehicleFines.filter((f) => f.status === 'paid'),
    [vehicleFines]
  );

  const summary = useMemo(() => {
    let unpaidFull = 0;
    let unpaidToPay = 0;
    let minDiscountDays: number | null = null;

    unpaidFines.forEach((f) => {
      unpaidFull += f.amount;
      const discountDays =
        f.hasDiscount && f.discountDeadline ? getDaysRemaining(f.discountDeadline) : null;
      const discountActive = discountDays !== null && discountDays >= 0;
      unpaidToPay += discountActive ? Math.round(f.amount * 0.75 * 100) / 100 : f.amount;

      if (discountActive && discountDays !== null) {
        if (minDiscountDays === null || discountDays < minDiscountDays) {
          minDiscountDays = discountDays;
        }
      }
    });

    const totalPaid = paidFines.reduce((sum, f) => sum + (f.paidAmount ?? f.amount), 0);
    return {
      unpaidCount: unpaidFines.length,
      unpaidFull,
      unpaidToPay,
      minDiscountDays,
      paidCount: paidFines.length,
      totalPaid,
    };
  }, [unpaidFines, paidFines]);

  const handleCopy = async (key: string, text: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Fallback ignored if clipboard restricted
    }
  };

  const openNewFineModal = () => {
    const today = new Date().toISOString().split('T')[0];
    setEditingFine({
      id: `fine-${Date.now()}`,
      vehicleId: vehicle.id,
      date: today,
      uin: '',
      articleCode: '12.9 ч.2 — Превышение скорости на 20–40 км/ч',
      location: '',
      amount: 750,
      hasDiscount: true,
      discountDeadline: addDaysIso(today, 30),
      dueDate: addDaysIso(today, 70),
      status: 'unpaid',
      notes: '',
      createdAt: new Date().toISOString(),
    });
    setIsExistingEdit(false);
    onSetAddModalOpen?.(false);
  };

  // Sync external "+ Штраф" button trigger
  React.useEffect(() => {
    if (isAddModalOpen) {
      openNewFineModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAddModalOpen]);

  const statusMeta: Record<
    TrafficFineStatus,
    { label: string; badgeClass: string }
  > = {
    unpaid: {
      label: 'Не оплачен',
      badgeClass:
        'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    },
    paid: {
      label: 'Оплачен',
      badgeClass:
        'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    },
    appealed: {
      label: 'Обжалован',
      badgeClass:
        'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
    },
  };

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-panel border border-edge space-y-1">
          <span className="text-xs font-semibold text-ink-muted block">
            Неоплаченные штрафы ({summary.unpaidCount})
          </span>
          <div className="text-xl font-extrabold text-rose-600 dark:text-rose-400 font-mono tabular-nums">
            {formatCurrency(summary.unpaidToPay, settings.currency)}
          </div>
          <p className="text-[11px] text-ink-muted">
            {summary.unpaidToPay < summary.unpaidFull
              ? `Со скидкой 25% (полная сумма: ${formatCurrency(summary.unpaidFull, settings.currency)})`
              : summary.unpaidCount === 0
              ? 'Задолженности по штрафам нет'
              : 'Сумма к оплате без просрочки'}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-panel border border-edge space-y-1">
          <span className="text-xs font-semibold text-ink-muted block">
            Льготный период (скидка 25%)
          </span>
          <div className="text-xl font-extrabold text-amber-700 dark:text-amber-400 font-mono tabular-nums">
            {summary.minDiscountDays !== null
              ? `${summary.minDiscountDays} дн.`
              : '—'}
          </div>
          <p className="text-[11px] text-ink-muted">
            {summary.minDiscountDays !== null
              ? 'Осталось до конца скидки 25% по ближайшему штрафу'
              : 'Нет активных штрафов в льготном окне'}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-panel border border-edge space-y-1">
          <span className="text-xs font-semibold text-ink-muted block">
            Оплачено всего ({summary.paidCount})
          </span>
          <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
            {formatCurrency(summary.totalPaid, settings.currency)}
          </div>
          <p className="text-[11px] text-ink-muted">
            Автоматически учитывается в общих расходах авто
          </p>
        </div>
      </div>

      {/* Official GIBDD / Gosuslugi Check Card */}
      <div className="p-4 rounded-2xl bg-panel border border-edge flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <h3 className="text-xs sm:text-sm font-bold text-ink">
              Проверка штрафов ГИБДД для {vehicle.make} {vehicle.model}
            </h3>
          </div>
          <p className="text-[11px] text-ink-muted">
            Скопируйте госномер и номер СТС в 1 касание и откройте официальную базу проверки штрафов:
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {vehicle.plateNumber && (
              <button
                type="button"
                onClick={() => handleCopy('plate', vehicle.plateNumber)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-well border border-edge-strong text-[11px] font-mono font-semibold text-ink hover:border-amber-500/40 cursor-pointer transition-colors"
              >
                {copiedKey === 'plate' ? (
                  <Check className="w-3 h-3 text-emerald-500" />
                ) : (
                  <Copy className="w-3 h-3 text-ink-muted" />
                )}
                <span>ГРЗ: {vehicle.plateNumber}</span>
              </button>
            )}

            {stsDoc?.docNumber && (
              <button
                type="button"
                onClick={() => handleCopy('sts', stsDoc.docNumber)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-well border border-edge-strong text-[11px] font-mono font-semibold text-ink hover:border-amber-500/40 cursor-pointer transition-colors"
              >
                {copiedKey === 'sts' ? (
                  <Check className="w-3 h-3 text-emerald-500" />
                ) : (
                  <Copy className="w-3 h-3 text-ink-muted" />
                )}
                <span>СТС: {stsDoc.docNumber}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="https://xn--90adear.xn--p1ai/check/fines"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-control hover:bg-edge text-ink font-semibold text-xs border border-edge-strong transition-colors"
          >
            <span>База ГИБДД.рф</span>
            <ExternalLink className="w-3.5 h-3.5 text-ink-muted" />
          </a>

          <a
            href="https://www.gosuslugi.ru/10001/1"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-500/12 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 font-semibold text-xs border border-blue-500/30 transition-colors"
          >
            <span>Госуслуги</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={openNewFineModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Добавить штраф</span>
          </button>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        {(
          [
            { id: 'all', label: `Все (${vehicleFines.length})` },
            { id: 'unpaid', label: `Не оплачены (${unpaidFines.length})` },
            { id: 'paid', label: `Оплачены (${paidFines.length})` },
            {
              id: 'appealed',
              label: `Обжалованы (${vehicleFines.filter((f) => f.status === 'appealed').length})`,
            },
          ] as const
        ).map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => setStatusFilter(pill.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              statusFilter === pill.id
                ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40'
                : 'bg-panel text-ink-muted hover:text-ink border border-edge'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Fines List */}
      {filteredFines.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-panel border border-edge text-ink-muted text-xs space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
          <p className="font-semibold text-ink">Штрафов ГИБДД в этом списке нет</p>
          <p>Если пришло постановление, добавьте его для контроля срока скидки 25% и учёта расходов.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFines.map((fine) => {
            const discountDaysLeft =
              fine.hasDiscount && fine.discountDeadline
                ? getDaysRemaining(fine.discountDeadline)
                : null;
            const isDiscountActive =
              fine.status === 'unpaid' &&
              discountDaysLeft !== null &&
              discountDaysLeft >= 0;
            const discountedAmount = Math.round(fine.amount * 0.75 * 100) / 100;
            const dueDaysLeft = fine.dueDate ? getDaysRemaining(fine.dueDate) : null;
            const isOverdue = fine.status === 'unpaid' && dueDaysLeft !== null && dueDaysLeft < 0;

            return (
              <div
                key={fine.id}
                className={`p-4 sm:p-5 rounded-2xl bg-panel border transition-colors space-y-3 ${
                  isOverdue
                    ? 'border-rose-500/50'
                    : fine.status === 'unpaid'
                    ? 'border-amber-500/35'
                    : 'border-edge'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center flex-wrap gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                          statusMeta[fine.status].badgeClass
                        }`}
                      >
                        {statusMeta[fine.status].label}
                      </span>

                      {isDiscountActive && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                          Скидка 25% · ещё {discountDaysLeft} дн.
                        </span>
                      )}

                      {isOverdue && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 inline-flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Просрочен</span>
                        </span>
                      )}

                      <span className="text-[11px] font-mono text-ink-muted">
                        от {formatDate(fine.date)}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-ink leading-snug">
                      {fine.articleCode}
                    </h4>

                    {fine.location && (
                      <p className="text-xs text-ink-2">{fine.location}</p>
                    )}

                    {fine.uin && (
                      <div className="flex items-center flex-wrap gap-2 text-[11px] text-ink-muted">
                        <span>УИН:</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(`uin-${fine.id}`, fine.uin)}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-well border border-edge font-mono text-ink-2 hover:border-amber-500/40 cursor-pointer"
                          title="Скопировать УИН"
                        >
                          <span>{fine.uin}</span>
                          {copiedKey === `uin-${fine.id}` ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3 text-ink-muted" />
                          )}
                        </button>
                      </div>
                    )}

                    {fine.notes && (
                      <p className="text-[11px] text-ink-muted italic">{fine.notes}</p>
                    )}
                  </div>

                  {/* Amount & Actions */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-edge">
                    <div className="sm:text-right">
                      {isDiscountActive ? (
                        <>
                          <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                            {formatCurrency(discountedAmount, settings.currency)}
                          </div>
                          <div className="text-[11px] text-ink-muted line-through font-mono tabular-nums">
                            {formatCurrency(fine.amount, settings.currency)}
                          </div>
                        </>
                      ) : fine.status === 'paid' && fine.paidAmount !== undefined ? (
                        <>
                          <div className="text-lg font-extrabold text-ink font-mono tabular-nums">
                            {formatCurrency(fine.paidAmount, settings.currency)}
                          </div>
                          {fine.paidDate && (
                            <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                              Оплачен {formatDate(fine.paidDate)}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-lg font-extrabold text-ink font-mono tabular-nums">
                          {formatCurrency(fine.amount, settings.currency)}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {fine.status === 'unpaid' && (
                        <button
                          type="button"
                          onClick={() =>
                            onPayFine(fine, isDiscountActive ? discountedAmount : fine.amount)
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Оплачено</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setEditingFine({ ...fine });
                          setIsExistingEdit(true);
                        }}
                        className="p-1.5 rounded-lg text-ink-muted hover:text-amber-600 dark:hover:text-amber-400 hover:bg-control transition-colors cursor-pointer"
                        title="Редактировать штраф"
                        aria-label="Редактировать штраф"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(fine)}
                        className="p-1.5 rounded-lg text-ink-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-control transition-colors cursor-pointer"
                        title="Удалить штраф"
                        aria-label="Удалить штраф"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Deadlines / Photo row */}
                {(fine.photoUrl || (fine.status === 'unpaid' && (fine.discountDeadline || fine.dueDate))) && (
                  <div className="pt-2 border-t border-edge flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {fine.status === 'unpaid' && fine.hasDiscount && fine.discountDeadline && (
                        <span className="inline-flex items-center gap-1">
                          <CalendarClock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          <span>Скидка 25% до {formatDate(fine.discountDeadline)}</span>
                        </span>
                      )}
                      {fine.status === 'unpaid' && fine.dueDate && (
                        <span>Крайний срок оплаты: {formatDate(fine.dueDate)}</span>
                      )}
                    </div>

                    {fine.photoUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewPhoto({
                            title: fine.articleCode,
                            url: fine.photoUrl!,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-well border border-edge hover:border-amber-500/40 text-ink-2 font-medium cursor-pointer"
                      >
                        <ImageIcon className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span>Фото постановления / чека</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Fine Modal */}
      {editingFine && (
        <FineEditorModal
          fine={editingFine}
          isExisting={isExistingEdit}
          onClose={() => setEditingFine(null)}
          onSave={(savedFine, createReminder) => {
            onSaveFine(savedFine, createReminder);
            setEditingFine(null);
          }}
        />
      )}

      {/* Delete Fine Confirmation */}
      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Удалить запись о штрафе?"
        description={
          deleteTarget
            ? `Штраф «${deleteTarget.articleCode}» (${formatCurrency(deleteTarget.amount, settings.currency)}) будет удалён.`
            : ''
        }
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteFine(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Photo Preview Modal */}
      {previewPhoto && (
        <MobileModal
          isOpen={true}
          onClose={() => setPreviewPhoto(null)}
          maxWidthClass="max-w-2xl"
          zIndexClass="z-[75]"
        >
          <div
            data-modal-drag-zone="true"
            className="px-4 py-3 border-b border-edge flex items-center justify-between bg-panel shrink-0"
          >
            <span className="text-xs font-bold text-ink truncate">{previewPhoto.title}</span>
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-control cursor-pointer"
              aria-label="Закрыть фото"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3 bg-black/90 flex items-center justify-center overflow-auto max-h-[75dvh]">
            <img
              src={previewPhoto.url}
              alt={previewPhoto.title}
              className="max-w-full max-h-[70dvh] object-contain rounded-lg"
            />
          </div>
        </MobileModal>
      )}
    </div>
  );
};

// Modal for adding or editing a GIBDD Traffic Fine
const FineEditorModal: React.FC<{
  fine: TrafficFine;
  isExisting: boolean;
  onClose: () => void;
  onSave: (fine: TrafficFine, createReminder: boolean) => void;
}> = ({ fine, isExisting, onClose, onSave }) => {
  const [formData, setFormData] = useState<TrafficFine>(fine);
  const [createReminder, setCreateReminder] = useState<boolean>(!isExisting && fine.status === 'unpaid');

  const discountedPreview = Math.round(formData.amount * 0.75 * 100) / 100;

  const handleDateChange = (newDate: string) => {
    setFormData((prev) => ({
      ...prev,
      date: newDate,
      discountDeadline: prev.hasDiscount ? addDaysIso(newDate, 30) : prev.discountDeadline,
      dueDate: addDaysIso(newDate, 70),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        ...formData,
        articleCode: formData.articleCode.trim() || 'Штраф ГИБДД',
        uin: formData.uin.trim(),
        amount: Number(formData.amount) || 0,
      },
      createReminder
    );
  };

  return (
    <MobileModal isOpen={true} onClose={onClose} maxWidthClass="max-w-lg">
      <div
        data-modal-drag-zone="true"
        className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-edge shrink-0 bg-panel"
      >
        <div className="flex items-center gap-2 min-w-0">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <h3 className="text-base font-bold text-ink truncate">
            {isExisting ? 'Редактировать штраф ГИБДД' : 'Новый штраф ГИБДД'}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-control cursor-pointer shrink-0"
          aria-label="Закрыть"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto modal-scroll-area space-y-4">
        {/* Quick КоАП РФ presets */}
        {!isExisting && (
          <div>
            <span className="text-[11px] text-ink-muted block mb-1.5">
              Быстрый выбор статьи КоАП РФ:
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
              {KOAP_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      articleCode: p.articleCode,
                      amount: p.amount,
                      hasDiscount: p.hasDiscount,
                    }))
                  }
                  className="px-2.5 py-1 rounded-lg bg-well hover:bg-control border border-edge-strong text-[11px] text-ink-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  {p.articleCode.split(' — ')[0]} ({p.amount} ₽)
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">
            Статья КоАП РФ и нарушение *
          </label>
          <input
            type="text"
            value={formData.articleCode}
            onChange={(e) => setFormData({ ...formData, articleCode: e.target.value })}
            placeholder="Напр.: 12.9 ч.2 — Превышение скорости на 20–40 км/ч"
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-ink-2 mb-1">Дата постановления</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-2 mb-1">Сумма штрафа (₽) *</label>
            <input
              type="number"
              min={0}
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink font-mono font-bold text-xs"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">
            Номер постановления / УИН
          </label>
          <input
            type="text"
            value={formData.uin}
            onChange={(e) => setFormData({ ...formData, uin: e.target.value })}
            placeholder="18810177260415829104"
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink font-mono text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">Место / Камера фиксации</label>
          <input
            type="text"
            value={formData.location || ''}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder="Город, трасса, номер камеры..."
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
          />
        </div>

        {/* Discount & Status */}
        <div className="p-3 bg-well rounded-xl border border-edge space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={formData.hasDiscount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    hasDiscount: e.target.checked,
                    discountDeadline: e.target.checked
                      ? addDaysIso(formData.date, 30)
                      : undefined,
                  })
                }
                className="rounded border-edge-strong text-amber-500 w-4 h-4 cursor-pointer"
              />
              <span>Действует скидка 25% (30 дней)</span>
            </label>

            {formData.hasDiscount && (
              <span className="text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400">
                К оплате: {discountedPreview.toLocaleString('ru-RU')} ₽
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-ink-muted mb-1">Статус</label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value as TrafficFineStatus })
                }
                className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs"
              >
                <option value="unpaid">Не оплачен</option>
                <option value="paid">Оплачен</option>
                <option value="appealed">Обжалован</option>
              </select>
            </div>

            {formData.hasDiscount && (
              <div>
                <label className="block text-[11px] text-ink-muted mb-1">Скидка действует до</label>
                <input
                  type="date"
                  value={formData.discountDeadline || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, discountDeadline: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs"
                />
              </div>
            )}
          </div>
        </div>

        {/* Fine / Receipt Photo Picker */}
        <PhotoPickerField
          label="Фото постановления или квитанции"
          value={formData.photoUrl || ''}
          onChange={(val) => setFormData({ ...formData, photoUrl: val || undefined })}
          aspectClass="aspect-[4/3]"
          helperText="Прикрепите фото письма ГИБДД или чека об оплате с телефона"
        />

        <div>
          <label className="block text-xs font-medium text-ink-2 mb-1">Заметка</label>
          <input
            type="text"
            value={formData.notes || ''}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Комментарий, кто был за рулём..."
            className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
          />
        </div>

        {!isExisting && formData.status === 'unpaid' && (
          <label className="flex items-center gap-2 p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl text-xs text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={createReminder}
              onChange={(e) => setCreateReminder(e.target.checked)}
              className="rounded border-edge-strong text-amber-500 w-4 h-4 cursor-pointer"
            />
            <span>Добавить напоминание о сроке льготной оплаты в Календарь</span>
          </label>
        )}

        <div className="pt-2 flex items-center justify-end gap-3 border-t border-edge">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs text-ink-muted hover:text-ink cursor-pointer"
          >
            Отмена
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs shadow-md shadow-amber-500/20 cursor-pointer"
          >
            {isExisting ? 'Сохранить штраф' : 'Добавить штраф'}
          </button>
        </div>
      </form>
    </MobileModal>
  );
};
