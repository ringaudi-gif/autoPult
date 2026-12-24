import React, { useState } from 'react';
import { 
  Plus, 
  CheckCircle2, 
  Trash2, 
  Sparkles,
  X,
  Edit3
} from 'lucide-react';
import { Vehicle, Reminder, ReminderType, AppSettings } from '../types';
import { formatDate, formatShortDate, getDaysRemaining } from '../utils/formatters';
import { ConfirmModal } from './ConfirmModal';
import { MobileModal } from './MobileModal';

interface RemindersViewProps {
  vehicle: Vehicle;
  reminders: Reminder[];
  settings: AppSettings;
  onSaveReminder: (reminder: Reminder) => void;
  onDeleteReminder: (id: string) => void;
  onToggleComplete: (id: string) => void;
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  vehicle,
  reminders,
  onSaveReminder,
  onDeleteReminder,
  onToggleComplete,
}) => {
  const [filterState, setFilterState] = useState<'active' | 'completed' | 'all'>('active');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [isExistingEdit, setIsExistingEdit] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Reminder | null>(null);

  const carReminders = reminders.filter((r) => r.vehicleId === vehicle.id);

  const filteredReminders = carReminders.filter((r) => {
    if (filterState === 'active') return !r.isCompleted;
    if (filterState === 'completed') return r.isCompleted;
    return true;
  });

  const handleOpenNew = (preset?: Partial<Reminder>) => {
    const newRem: Reminder = {
      id: `rem-${Date.now()}`,
      vehicleId: vehicle.id,
      title: preset?.title || 'Замена моторного масла',
      type: preset?.type || 'oil',
      dueMileage: preset?.dueMileage || vehicle.currentMileage + 8000,
      dueDate: preset?.dueDate || '',
      intervalMileage: preset?.intervalMileage,
      intervalMonths: preset?.intervalMonths,
      notes: preset?.notes || '',
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };
    setEditingReminder(newRem);
    setIsExistingEdit(false);
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (reminder: Reminder) => {
    setEditingReminder({ ...reminder });
    setIsExistingEdit(true);
    setModalError(null);
    setIsModalOpen(true);
  };

  const presets = [
    { title: 'Продление полиса ОСАГО', type: 'osago' as ReminderType, monthsAdd: 12 },
    { title: 'Продление полиса КАСКО', type: 'kasko' as ReminderType, monthsAdd: 12 },
    { title: 'Замена масла и фильтра', type: 'oil' as ReminderType, kmAdd: 8000, monthsAdd: 6 },
    { title: 'Воздушный и салонный фильтры', type: 'filters' as ReminderType, kmAdd: 15000, monthsAdd: 12 },
    { title: 'Сезонный шиномонтаж', type: 'seasonal_tires' as ReminderType, monthsAdd: 5 },
    { title: 'Тормозная жидкость', type: 'brakes' as ReminderType, kmAdd: 40000, monthsAdd: 24 },
    { title: 'Транспортный налог (до 1 дек)', type: 'tax' as ReminderType, monthsAdd: 11 },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold text-ink tracking-tight">
            Календарь и напоминания
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            Контроль сроков и пробегов обслуживания для {vehicle.make} {vehicle.model}
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenNew()}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs tracking-tight transition-all shadow-md shadow-amber-500/20 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Создать напоминание</span>
        </button>
      </div>

      {/* Quick Add Presets Bar */}
      <div className="p-4 bg-panel rounded-2xl border border-edge space-y-2.5">
        <span className="text-xs font-semibold text-ink-2 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>Быстрые шаблоны регламентных напоминаний:</span>
        </span>
        <div className="flex items-center gap-2 flex-wrap">
          {presets.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                const date = new Date();
                date.setMonth(date.getMonth() + (p.monthsAdd || 6));
                handleOpenNew({
                  title: p.title,
                  type: p.type,
                  dueMileage: p.kmAdd ? vehicle.currentMileage + p.kmAdd : undefined,
                  dueDate: date.toISOString().split('T')[0],
                });
              }}
              className="px-3 py-1.5 rounded-lg bg-well hover:bg-control border border-edge text-ink-2 hover:text-amber-700 dark:hover:text-amber-300 text-xs font-medium transition-colors cursor-pointer"
            >
              + {p.title}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-edge pb-3 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setFilterState('active')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            filterState === 'active'
              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
              : 'text-ink-muted hover:text-ink hover:bg-control'
          }`}
        >
          Предстоящие ({carReminders.filter((r) => !r.isCompleted).length})
        </button>
        <button
          type="button"
          onClick={() => setFilterState('completed')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            filterState === 'completed'
              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
              : 'text-ink-muted hover:text-ink hover:bg-control'
          }`}
        >
          Выполненные ({carReminders.filter((r) => r.isCompleted).length})
        </button>
        <button
          type="button"
          onClick={() => setFilterState('all')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            filterState === 'all'
              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
              : 'text-ink-muted hover:text-ink hover:bg-control'
          }`}
        >
          Все ({carReminders.length})
        </button>
      </div>

      {/* Reminders List */}
      <div className="space-y-3">
        {filteredReminders.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-panel border border-edge text-ink-muted text-xs">
            {filterState === 'active' ? 'Нет активных напоминаний.' : 'Список пуст.'}
          </div>
        ) : (
          filteredReminders.map((reminder) => {
            const isKmDue = reminder.dueMileage && vehicle.currentMileage >= reminder.dueMileage;
            const kmLeft = reminder.dueMileage ? reminder.dueMileage - vehicle.currentMileage : null;
            const daysLeft = reminder.dueDate ? getDaysRemaining(reminder.dueDate) : null;
            const isDateOverdue = daysLeft !== null && daysLeft < 0;

            const isUrgent = (kmLeft !== null && kmLeft <= 1000) || (daysLeft !== null && daysLeft <= 14);
            const isOverdue = isKmDue || isDateOverdue;

            return (
              <div
                key={reminder.id}
                className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-panel ${
                  reminder.isCompleted
                    ? 'opacity-65 border-edge'
                    : isOverdue
                    ? 'border-rose-500/50 shadow-xs'
                    : isUrgent
                    ? 'border-amber-500/50 shadow-xs'
                    : 'border-edge'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onToggleComplete(reminder.id)}
                    aria-label={reminder.isCompleted ? 'Вернуть в активные' : 'Отметить выполненным'}
                    className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                      reminder.isCompleted
                        ? 'bg-emerald-500 text-neutral-950 border-emerald-500'
                        : 'border-edge-strong hover:border-amber-500 text-transparent'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>

                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center flex-wrap gap-2">
                      {(reminder.type === 'osago' || reminder.type === 'kasko') && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-800 dark:text-blue-300 border border-blue-500/30 shrink-0">
                          {reminder.type === 'osago' ? 'ОСАГО' : 'КАСКО'}
                        </span>
                      )}
                      <h3 className={`text-sm font-bold break-words ${reminder.isCompleted ? 'line-through text-ink-muted' : 'text-ink'}`}>
                        {reminder.title}
                      </h3>
                    </div>

                    {/* Criteria: By Date & By Mileage */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
                      {reminder.dueMileage && (
                        <span className={`font-mono tabular-nums font-semibold ${
                          isKmDue ? 'text-rose-600 dark:text-rose-400' : kmLeft !== null && kmLeft <= 1500 ? 'text-amber-700 dark:text-amber-400' : 'text-ink-2'
                        }`}>
                          {kmLeft !== null && kmLeft <= 0
                            ? `Просрочено на ${Math.abs(kmLeft).toLocaleString('ru-RU')} км`
                            : `на ${reminder.dueMileage.toLocaleString('ru-RU')} км (ещё ${kmLeft?.toLocaleString('ru-RU')} км)`}
                        </span>
                      )}

                      {reminder.dueMileage && reminder.dueDate && <span aria-hidden="true">·</span>}

                      {reminder.dueDate && (
                        <span className={`font-mono tabular-nums ${isDateOverdue ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'text-ink-2'}`}>
                          {isDateOverdue
                            ? `Просрочено на ${Math.abs(daysLeft || 0)} дн.`
                            : daysLeft !== null && daysLeft <= 14
                            ? `через ${daysLeft} дн. (${formatShortDate(reminder.dueDate)})`
                            : `до ${formatDate(reminder.dueDate)}`}
                        </span>
                      )}

                      {reminder.notes && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="italic text-ink-muted">{reminder.notes}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-edge shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleComplete(reminder.id)}
                    className="text-xs text-amber-700 dark:text-amber-400 hover:underline font-medium cursor-pointer mr-1 whitespace-nowrap"
                  >
                    {reminder.isCompleted ? 'Вернуть в активные' : 'Отметить выполненным'}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(reminder)}
                      className="p-1.5 rounded-lg text-ink-muted hover:text-amber-600 dark:hover:text-amber-400 hover:bg-control transition-colors cursor-pointer"
                      title="Редактировать напоминание"
                      aria-label="Редактировать напоминание"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(reminder)}
                      className="p-1.5 rounded-lg text-ink-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-control transition-colors cursor-pointer"
                      title="Удалить напоминание"
                      aria-label="Удалить напоминание"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal for creating / editing reminder */}
      {isModalOpen && editingReminder && (
        <MobileModal isOpen={true} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-md">
            <div
              data-modal-drag-zone="true"
              className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-edge shrink-0 bg-panel"
            >
              <h3 className="text-base font-bold text-ink">
                {isExistingEdit ? 'Редактировать напоминание' : 'Новое напоминание'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-ink-muted hover:text-ink cursor-pointer"
                aria-label="Закрыть"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto modal-scroll-area space-y-4">
              {modalError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
                  {modalError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">Название события *</label>
                <input
                  type="text"
                  value={editingReminder.title}
                  onChange={(e) => setEditingReminder({ ...editingReminder, title: e.target.value })}
                  className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-ink-2 mb-1">Целевой пробег (км)</label>
                  <input
                    type="number"
                    value={editingReminder.dueMileage || ''}
                    onChange={(e) => setEditingReminder({ ...editingReminder, dueMileage: e.target.value ? Number(e.target.value) : undefined })}
                    placeholder={`Напр. ${vehicle.currentMileage + 8000}`}
                    className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-2 mb-1">Срок (дата)</label>
                  <input
                    type="date"
                    value={editingReminder.dueDate || ''}
                    onChange={(e) => setEditingReminder({ ...editingReminder, dueDate: e.target.value })}
                    className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">Заметка / Артикул / Детали</label>
                <textarea
                  rows={2}
                  value={editingReminder.notes || ''}
                  onChange={(e) => setEditingReminder({ ...editingReminder, notes: e.target.value })}
                  placeholder="Какой допуск, вязкость масла или название страховой..."
                  className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-edge">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs text-ink-muted hover:text-ink cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!editingReminder.title.trim()) {
                      setModalError('Укажите название напоминания.');
                      return;
                    }
                    onSaveReminder({ ...editingReminder, title: editingReminder.title.trim() });
                    setIsModalOpen(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs cursor-pointer"
                >
                  Сохранить
                </button>
              </div>
            </div>
        </MobileModal>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Удалить напоминание?"
        description={
          deleteTarget
            ? `Напоминание «${deleteTarget.title}» будет удалено из календаря.`
            : ''
        }
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteReminder(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
