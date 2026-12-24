import React, { useState, useMemo } from 'react';
import { 
  Wrench, 
  Plus, 
  Search, 
  Trash2, 
  AlertCircle, 
  Edit3,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import { Vehicle, MaintenanceRecord, MaintenanceCategory, PartItem, AppSettings } from '../types';
import { formatCurrency, formatDate, formatShortDate } from '../utils/formatters';
import { ConfirmModal } from './ConfirmModal';
import { MobileModal } from './MobileModal';
import { PhotoPickerField } from './PhotoPickerField';

interface MaintenanceViewProps {
  vehicle: Vehicle;
  maintenance: MaintenanceRecord[];
  settings: AppSettings;
  onOpenNewRecordModal: () => void;
  onEditRecord: (record: MaintenanceRecord) => void;
  onDeleteRecord: (id: string) => void;
  onOpenDrive2Modal: (record?: MaintenanceRecord) => void;
}

export const MaintenanceView: React.FC<MaintenanceViewProps> = ({
  vehicle,
  maintenance,
  settings,
  onOpenNewRecordModal,
  onEditRecord,
  onDeleteRecord,
  onOpenDrive2Modal,
}) => {
  const [activeTab, setActiveTab] = useState<'history' | 'schedule'>('history');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingRecord, setEditingRecord] = useState<MaintenanceRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MaintenanceRecord | null>(null);
  const [previewReceipt, setPreviewReceipt] = useState<{ title: string; url: string } | null>(null);

  // Filter records for vehicle
  const vehicleRecords = useMemo(() => {
    return maintenance
      .filter((m) => m.vehicleId === vehicle.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || b.mileage - a.mileage);
  }, [maintenance, vehicle.id]);

  // Filtered by category and search
  const filteredRecords = useMemo(() => {
    return vehicleRecords.filter((record) => {
      const matchCat = selectedCategory === 'all' || record.category === selectedCategory;
      const matchQuery =
        searchQuery.trim() === '' ||
        record.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (record.serviceCenter && record.serviceCenter.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (record.parts && record.parts.some((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase())));
      return matchCat && matchQuery;
    });
  }, [vehicleRecords, selectedCategory, searchQuery]);

  const totalSpent = useMemo(() => {
    return vehicleRecords.reduce((sum, r) => sum + r.totalCost, 0);
  }, [vehicleRecords]);

  const categories: { id: string; label: string }[] = [
    { id: 'all', label: 'Все работы' },
    { id: 'oil_change', label: 'Замена масла' },
    { id: 'scheduled_to', label: 'Плановое ТО' },
    { id: 'filters', label: 'Фильтры' },
    { id: 'brakes', label: 'Тормоза' },
    { id: 'suspension', label: 'Подвеска' },
    { id: 'engine', label: 'Двигатель' },
    { id: 'transmission', label: 'Трансмиссия' },
    { id: 'electrics', label: 'Электрика' },
    { id: 'tires', label: 'Шины' },
    { id: 'body', label: 'Кузов' },
    { id: 'diy', label: 'Своими руками' },
  ];

  const scheduleItems = [
    {
      title: 'Моторное масло и масляный фильтр',
      intervalKm: 8000,
      intervalMonths: 12,
      category: 'oil_change',
      spec: 'Допуск 504.00/507.00 или 0W-30 / 0W-20',
      lastDoneKm: vehicleRecords.find((r) => r.category === 'oil_change')?.mileage || Math.max(0, vehicle.currentMileage - 6000),
    },
    {
      title: 'Воздушный фильтр двигателя',
      intervalKm: 15000,
      intervalMonths: 12,
      category: 'filters',
      spec: 'Оригинал или Mann-Filter',
      lastDoneKm: vehicleRecords.find((r) => r.category === 'filters')?.mileage || Math.max(0, vehicle.currentMileage - 9000),
    },
    {
      title: 'Салонный антиаллергенный фильтр',
      intervalKm: 15000,
      intervalMonths: 12,
      category: 'filters',
      spec: 'Угольный бионапыление FreciousPlus',
      lastDoneKm: vehicleRecords.find((r) => r.category === 'filters')?.mileage || Math.max(0, vehicle.currentMileage - 9000),
    },
    {
      title: 'Тормозная жидкость (DOT 4 LV)',
      intervalKm: 40000,
      intervalMonths: 24,
      category: 'brakes',
      spec: 'Низковязкая для систем ESP/ABS',
      lastDoneKm: vehicleRecords.find((r) => r.category === 'brakes')?.mileage || Math.max(0, vehicle.currentMileage - 14000),
    },
    {
      title: 'Свечи зажигания (Иридиевые)',
      intervalKm: 45000,
      intervalMonths: 36,
      category: 'engine',
      spec: 'NGK Laser Iridium / OEM',
      lastDoneKm: Math.min(vehicle.currentMileage, 30000),
    },
    {
      title: 'Масло в АКПП / DSG и редукторах',
      intervalKm: 60000,
      intervalMonths: 48,
      category: 'transmission',
      spec: 'Полная аппаратная замена с фильтром',
      lastDoneKm: 0,
    },
    {
      title: 'Антифриз (Охлаждающая жидкость)',
      intervalKm: 90000,
      intervalMonths: 60,
      category: 'engine',
      spec: 'G12evo / G13 с промывкой',
      lastDoneKm: 0,
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold text-ink tracking-tight">
            Обслуживание и ремонты
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            {vehicle.make} {vehicle.model} · Зафиксировано работ на <span className="font-mono tabular-nums">{formatCurrency(totalSpent, settings.currency)}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onOpenDrive2Modal()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600/15 hover:bg-red-600/25 text-red-700 dark:text-red-400 font-semibold text-xs border border-red-500/30 transition-all cursor-pointer whitespace-nowrap"
            title="Синхронизация и экспорт в бортовой журнал Drive2.ru"
          >
            <div className="w-4 h-4 rounded bg-red-600 text-white font-extrabold flex items-center justify-center text-[9px] shrink-0">
              D2
            </div>
            <span>Drive2.ru БЖ</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewRecordModal}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs tracking-tight transition-all shadow-md shadow-amber-500/20 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Записать ТО / Ремонт</span>
          </button>
        </div>
      </div>

      {/* Tabs: История работ vs Регламент ТО */}
      <div className="flex items-center gap-2 border-b border-edge pb-3 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'history'
              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
              : 'text-ink-muted hover:text-ink hover:bg-control'
          }`}
        >
          Журнал выполненных работ ({vehicleRecords.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'schedule'
              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30'
              : 'text-ink-muted hover:text-ink hover:bg-control'
          }`}
        >
          Сервисный регламент и интервалы
        </button>
      </div>

      {activeTab === 'history' ? (
        <div className="space-y-4">
          {/* Filter Bar & Search */}
          <div className="flex flex-col gap-3">
            <div className="relative max-w-md w-full">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Поиск по названию, СТО, деталям..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-panel border border-edge rounded-xl text-xs text-ink placeholder-ink-muted focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            {/* Category Filter Buttons (All categories accessible) */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40'
                      : 'bg-panel text-ink-muted hover:text-ink border border-edge'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* List of Maintenance Cards */}
          {filteredRecords.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-panel border border-edge">
              <Wrench className="w-10 h-10 text-ink-muted mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-ink">
                Записей об обслуживании не найдено
              </h3>
              <p className="text-xs text-ink-muted mt-1 max-w-sm mx-auto">
                Зафиксируйте плановое ТО, замену масла или ремонт, чтобы вести полную техническую историю автомобиля.
              </p>
              <button
                type="button"
                onClick={onOpenNewRecordModal}
                className="mt-4 px-4 py-2 rounded-xl bg-amber-500 text-neutral-950 font-semibold text-xs cursor-pointer"
              >
                + Записать первое ТО
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRecords.map((record) => (
                <div
                  key={record.id}
                  className="rounded-2xl bg-panel border border-edge p-4 sm:p-5 space-y-4 hover:border-edge-strong transition-colors"
                >
                  {/* Top Bar of Card */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-edge pb-3">
                    <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <Wrench className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-bold text-ink break-words">
                          {record.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted mt-0.5">
                          <span className="font-mono whitespace-nowrap">{formatDate(record.date)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums text-ink-2 whitespace-nowrap">
                            {record.mileage.toLocaleString('ru-RU')} км
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-700 dark:text-amber-400 truncate max-w-full">
                            {record.serviceCenter || (record.isDiy ? 'Своими руками' : 'Сервис')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <div className="sm:text-right">
                        <span className="text-base font-bold text-ink font-mono tabular-nums block">
                          {formatCurrency(record.totalCost, settings.currency)}
                        </span>
                        <div className="text-[11px] text-ink-muted font-mono tabular-nums">
                          раб: {formatCurrency(record.workCost, settings.currency)} · запч: {formatCurrency(record.partsCost, settings.currency)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 ml-1">
                        <button
                          type="button"
                          onClick={() => setEditingRecord({ ...record })}
                          className="p-1.5 rounded-lg text-ink-muted hover:text-amber-600 dark:hover:text-amber-400 hover:bg-control transition-colors cursor-pointer"
                          title="Редактировать запись"
                          aria-label="Редактировать запись"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenDrive2Modal(record)}
                          className="p-1.5 rounded-lg text-ink-muted hover:text-red-600 dark:hover:text-red-400 hover:bg-control transition-colors cursor-pointer flex items-center gap-1"
                          title="Экспортировать в бортовой журнал Drive2.ru"
                          aria-label="Экспортировать в Drive2.ru"
                        >
                          <span className="w-3.5 h-3.5 rounded-xs bg-red-600 text-white font-extrabold flex items-center justify-center text-[8px] shrink-0">
                            D2
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(record)}
                          className="p-1.5 rounded-lg text-ink-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-control transition-colors cursor-pointer"
                          title="Удалить запись"
                          aria-label="Удалить запись"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Description if present */}
                  {record.description && (
                    <p className="text-xs text-ink-2 leading-relaxed">
                      {record.description}
                    </p>
                  )}

                  {/* Parts Table */}
                  {record.parts && record.parts.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-semibold text-ink-muted block">
                        Материалы и запчасти ({record.parts.length}):
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {record.parts.map((part) => (
                          <div
                            key={part.id}
                            className="p-2.5 rounded-lg bg-well border border-edge flex items-center justify-between gap-2 text-xs min-w-0"
                          >
                            <div className="min-w-0 flex-1">
                              <span className="font-medium text-ink block truncate">
                                {part.name || 'Деталь'}
                              </span>
                              {(part.brand || part.partNumber) && (
                                <div className="text-[11px] text-ink-muted truncate">
                                  {part.brand && <span>{part.brand}</span>}
                                  {part.brand && part.partNumber && <span> · </span>}
                                  {part.partNumber && <span className="font-mono">арт: {part.partNumber}</span>}
                                </div>
                              )}
                            </div>
                            <span className="font-semibold text-ink-2 font-mono tabular-nums shrink-0">
                              {formatCurrency(part.cost, settings.currency)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Receipt Photo Thumbnail */}
                  {record.receiptPhoto && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewReceipt({ title: record.title, url: record.receiptPhoto! })
                      }
                      className="inline-flex items-center gap-2.5 p-2 pr-3 rounded-xl bg-well border border-edge hover:border-amber-500/40 transition-colors cursor-pointer group"
                    >
                      <img
                        src={record.receiptPhoto}
                        alt={`Чек: ${record.title}`}
                        className="w-12 h-12 rounded-lg object-cover shrink-0 border border-edge"
                      />
                      <div className="text-left">
                        <span className="text-xs font-semibold text-ink flex items-center gap-1 group-hover:text-amber-600 dark:group-hover:text-amber-400">
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>Фото чека / заказ-наряда</span>
                        </span>
                        <span className="text-[11px] text-ink-muted block">Нажмите для просмотра</span>
                      </div>
                    </button>
                  )}

                  {/* Next Due Planning */}
                  {(record.nextDueMileage || record.nextDueDate) && (
                    <div className="flex items-center gap-2 p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-800 dark:text-amber-300">
                      <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>
                        Следующая замена запланирована на{' '}
                        {record.nextDueMileage && (
                          <strong className="font-mono tabular-nums">{record.nextDueMileage.toLocaleString('ru-RU')} км</strong>
                        )}
                        {record.nextDueMileage && record.nextDueDate && ' или '}
                        {record.nextDueDate && <strong>до {formatShortDate(record.nextDueDate)}</strong>}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Service Schedule Tab */
        <div className="space-y-4">
          <div className="p-4 bg-panel rounded-2xl border border-edge space-y-1">
            <h3 className="text-sm font-bold text-ink">
              Регламент технического обслуживания для {vehicle.make} {vehicle.model}
            </h3>
            <p className="text-xs text-ink-muted">
              Индивидуальный регламент с учётом типа двигателя ({vehicle.engineType}) и условий эксплуатации в РФ.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scheduleItems.map((item, idx) => {
              const kmLeft = item.lastDoneKm + item.intervalKm - vehicle.currentMileage;
              const isUrgent = kmLeft <= 1000;
              const isOverdue = kmLeft < 0;

              return (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-panel border border-edge space-y-3"
                >
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-ink">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-ink-muted mt-0.5">
                        {item.spec}
                      </p>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold font-mono tabular-nums whitespace-nowrap shrink-0 ${
                        isOverdue
                          ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/40'
                          : isUrgent
                          ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                      }`}
                    >
                      {isOverdue
                        ? `Просрочено на ${Math.abs(kmLeft).toLocaleString('ru-RU')} км`
                        : `ещё ~${kmLeft.toLocaleString('ru-RU')} км`}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-ink-muted pt-1">
                    <div className="p-2 bg-well rounded-lg border border-edge">
                      <span className="text-[10px] block text-ink-muted">Интервал</span>
                      <span className="font-medium text-ink font-mono tabular-nums">
                        {item.intervalKm.toLocaleString('ru-RU')} км / {item.intervalMonths} мес
                      </span>
                    </div>

                    <div className="p-2 bg-well rounded-lg border border-edge">
                      <span className="text-[10px] block text-ink-muted">Предыдущая замена</span>
                      <span className="font-medium text-ink font-mono tabular-nums">
                        на {item.lastDoneKm.toLocaleString('ru-RU')} км
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Edit Record Modal */}
      {editingRecord && (
        <MaintenanceEditModal
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSave={(updated) => {
            onEditRecord(updated);
            setEditingRecord(null);
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Удалить запись обслуживания?"
        description={
          deleteTarget
            ? `Запись «${deleteTarget.title}» будет удалена из журнала обслуживания.`
            : ''
        }
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteRecord(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
      {/* Fullscreen Receipt Preview Modal */}
      {previewReceipt && (
        <MobileModal
          isOpen={true}
          onClose={() => setPreviewReceipt(null)}
          maxWidthClass="max-w-2xl"
          zIndexClass="z-[75]"
        >
          <div
            data-modal-drag-zone="true"
            className="px-4 py-3 border-b border-edge flex items-center justify-between bg-panel shrink-0"
          >
            <span className="text-xs font-bold text-ink truncate">
              Чек / наряд — {previewReceipt.title}
            </span>
            <button
              type="button"
              onClick={() => setPreviewReceipt(null)}
              className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-control cursor-pointer"
              aria-label="Закрыть просмотр чека"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3 bg-black/90 flex items-center justify-center overflow-auto max-h-[75dvh]">
            <img
              src={previewReceipt.url}
              alt={previewReceipt.title}
              className="max-w-full max-h-[70dvh] object-contain rounded-lg"
            />
          </div>
        </MobileModal>
      )}
    </div>
  );
};

// Modal for editing an existing maintenance record
const MaintenanceEditModal: React.FC<{
  record: MaintenanceRecord;
  onClose: () => void;
  onSave: (record: MaintenanceRecord) => void;
}> = ({ record, onClose, onSave }) => {
  const [formData, setFormData] = useState<MaintenanceRecord>({ ...record });
  const [parts, setParts] = useState<PartItem[]>(record.parts ? [...record.parts] : []);

  const partsTotal = parts.reduce((sum, p) => sum + (Number(p.cost) || 0), 0);
  const totalCost = (Number(formData.workCost) || 0) + partsTotal;

  const handleAddPart = () => {
    setParts([
      ...parts,
      { id: `part-${Date.now()}`, name: '', brand: '', partNumber: '', quantity: 1, cost: 0 },
    ]);
  };

  const handleRemovePart = (id: string) => {
    setParts(parts.filter((p) => p.id !== id));
  };

  const handleUpdatePart = (id: string, field: keyof PartItem, value: any) => {
    setParts(parts.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      parts,
      partsCost: partsTotal,
      totalCost,
    });
  };

  return (
    <MobileModal isOpen={true} onClose={onClose} maxWidthClass="max-w-xl">
        {/* Header */}
        <div
          data-modal-drag-zone="true"
          className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-edge shrink-0 bg-panel"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Edit3 className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <h2 className="text-base font-bold text-ink truncate">
              Редактирование записи ТО / Ремонта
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
              <label className="block text-xs font-medium text-ink-2 mb-1">Категория</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as MaintenanceCategory })}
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
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1">Название работы *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1">Пробег (км) *</label>
              <input
                type="number"
                value={formData.mileage}
                onChange={(e) => setFormData({ ...formData, mileage: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tabular-nums focus:ring-1 focus:ring-amber-500"
                required
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-xs text-ink-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isDiy}
                onChange={(e) => setFormData({ ...formData, isDiy: e.target.checked, serviceCenter: e.target.checked ? 'Своими руками' : formData.serviceCenter })}
                className="rounded border-edge-strong text-amber-500 focus:ring-amber-500 w-4 h-4 cursor-pointer"
              />
              <span>Выполнено своими руками (без сервиса)</span>
            </label>
          </div>

          {!formData.isDiy && (
            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1">Автосервис / СТО</label>
              <input
                type="text"
                value={formData.serviceCenter || ''}
                onChange={(e) => setFormData({ ...formData, serviceCenter: e.target.value })}
                placeholder="Название СТО или мастера"
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-ink-2 mb-1">Описание / Примечание</label>
            <textarea
              rows={2}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
            />
          </div>

          {/* Parts breakdown (Responsive grid prevents horizontal overflow on mobile) */}
          <div className="p-3 bg-well rounded-xl border border-edge space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink">Материалы и запчасти ({parts.length})</span>
              <button
                type="button"
                onClick={handleAddPart}
                className="flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-400 hover:underline transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Добавить деталь</span>
              </button>
            </div>

            <div className="space-y-2 max-h-44 overflow-y-auto">
              {parts.map((part) => (
                <div key={part.id} className="grid grid-cols-12 gap-1.5 items-center">
                  <input
                    type="text"
                    placeholder="Наименование"
                    value={part.name}
                    onChange={(e) => handleUpdatePart(part.id, 'name', e.target.value)}
                    className="col-span-12 sm:col-span-6 px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs min-w-0"
                  />
                  <input
                    type="text"
                    placeholder="Артикул"
                    value={part.partNumber || ''}
                    onChange={(e) => handleUpdatePart(part.id, 'partNumber', e.target.value)}
                    className="col-span-6 sm:col-span-3 px-2 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs font-mono min-w-0"
                  />
                  <input
                    type="number"
                    placeholder="Цена"
                    value={part.cost || ''}
                    onChange={(e) => handleUpdatePart(part.id, 'cost', parseFloat(e.target.value) || 0)}
                    className="col-span-4 sm:col-span-2 px-2 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs font-mono tabular-nums text-right min-w-0"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemovePart(part.id)}
                    className="col-span-2 sm:col-span-1 p-1.5 text-ink-muted hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer flex items-center justify-center"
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
                value={formData.workCost}
                onChange={(e) => setFormData({ ...formData, workCost: parseFloat(e.target.value) || 0 })}
                disabled={formData.isDiy}
                className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs font-mono tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[11px] text-ink-muted mb-1">Запчасти (₽)</label>
              <div className="px-2.5 py-1.5 bg-panel border border-edge rounded-lg text-ink-2 text-xs font-mono tabular-nums">
                {partsTotal.toLocaleString('ru-RU')} ₽
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-amber-700 dark:text-amber-400 font-medium mb-1">Итого (₽)</label>
              <div className="px-2.5 py-1.5 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-800 dark:text-amber-300 font-bold text-xs font-mono tabular-nums">
                {totalCost.toLocaleString('ru-RU')} ₽
              </div>
            </div>
          </div>

          {/* Next Due Planning */}
          <div className="p-3 bg-well rounded-xl border border-edge space-y-2">
            <span className="text-xs text-ink font-medium block">
              Планирование следующей замены
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-ink-muted mb-1">Следующий пробег (км)</label>
                <input
                  type="number"
                  value={formData.nextDueMileage || ''}
                  onChange={(e) => setFormData({ ...formData, nextDueMileage: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-ink-muted mb-1">Следующая дата</label>
                <input
                  type="date"
                  value={formData.nextDueDate || ''}
                  onChange={(e) => setFormData({ ...formData, nextDueDate: e.target.value || undefined })}
                  className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs"
                />
              </div>
            </div>
          </div>

          {/* Receipt Photo Picker */}
          <PhotoPickerField
            label="Фото чека / заказ-наряда"
            value={formData.receiptPhoto || ''}
            onChange={(val) =>
              setFormData({ ...formData, receiptPhoto: val || undefined })
            }
            aspectClass="aspect-[4/3]"
            helperText="Загрузите фото чека или наряда с телефона"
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
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-colors shadow-md shadow-amber-500/20 cursor-pointer"
            >
              Сохранить изменения
            </button>
          </div>
        </form>
    </MobileModal>
  );
};
