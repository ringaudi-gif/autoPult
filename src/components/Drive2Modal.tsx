import React, { useState, useEffect } from 'react';
import {
  X,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Download,
  Share2,
  Link,
} from 'lucide-react';
import { Vehicle, MaintenanceRecord } from '../types';
import { formatRecordForDrive2, parseDrive2Text } from '../utils/drive2';
import { MobileModal } from './MobileModal';

interface Drive2ModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicle: Vehicle;
  recordToExport?: MaintenanceRecord | null;
  onImportRecord: (record: MaintenanceRecord) => void;
  onUpdateVehicleDrive2Url: (vehicleId: string, url: string) => void;
}

export const Drive2Modal: React.FC<Drive2ModalProps> = ({
  isOpen,
  onClose,
  vehicle,
  recordToExport,
  onImportRecord,
  onUpdateVehicleDrive2Url,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import' | 'settings'>('export');
  const [copied, setCopied] = useState(false);
  const [linkSaved, setLinkSaved] = useState(false);

  // Profile link state
  const [drive2Link, setDrive2Link] = useState(vehicle.drive2Url || '');

  useEffect(() => {
    setDrive2Link(vehicle.drive2Url || '');
    setLinkSaved(false);
    setCopied(false);
    if (recordToExport) {
      setActiveTab('export');
    }
  }, [vehicle.id, vehicle.drive2Url, isOpen, recordToExport]);

  // Import text state
  const [importText, setImportText] = useState('');
  const [parsedRecord, setParsedRecord] = useState<Partial<MaintenanceRecord> | null>(null);

  if (!isOpen) return null;

  // Format data for export
  const exportData = recordToExport
    ? formatRecordForDrive2(vehicle, recordToExport)
    : {
        title: `Бортовой журнал ${vehicle.make} ${vehicle.model}`,
        content: `Автомобиль: ${vehicle.make} ${vehicle.model} (${vehicle.year} г.)\nТекущий пробег: ${vehicle.currentMileage.toLocaleString('ru-RU')} км\nДвигатель: ${vehicle.engineDisplacement} (${vehicle.enginePower} л.с.)\nСистема учёта: АвтоПульт`,
        tags: [`#${vehicle.make.toLowerCase()}`, `#${vehicle.model.toLowerCase()}`, '#drive2', '#бортовойжурнал'],
      };

  const handleCopy = () => {
    navigator.clipboard.writeText(`${exportData.title}\n\n${exportData.content}\n\n${exportData.tags.join(' ')}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleParse = (text: string) => {
    setImportText(text);
    if (text.trim().length > 15) {
      const parsed = parseDrive2Text(text, vehicle.id);
      setParsedRecord(parsed);
    } else {
      setParsedRecord(null);
    }
  };

  const handleConfirmImport = () => {
    if (!parsedRecord || !parsedRecord.title) return;
    const fullRecord: MaintenanceRecord = {
      id: `maint-d2-${Date.now()}`,
      vehicleId: vehicle.id,
      date: parsedRecord.date || new Date().toISOString().split('T')[0],
      mileage: parsedRecord.mileage || vehicle.currentMileage,
      category: parsedRecord.category || 'other',
      title: parsedRecord.title,
      description: parsedRecord.description || '',
      workCost: parsedRecord.workCost || 0,
      partsCost: parsedRecord.partsCost || 0,
      totalCost: parsedRecord.totalCost || 0,
      serviceCenter: parsedRecord.serviceCenter || 'СТО',
      isDiy: parsedRecord.isDiy || false,
      parts: parsedRecord.parts || [],
      createdAt: new Date().toISOString(),
    };
    onImportRecord(fullRecord);
    onClose();
  };

  const handleSaveLink = () => {
    onUpdateVehicleDrive2Url(vehicle.id, drive2Link.trim());
    setLinkSaved(true);
    setTimeout(() => setLinkSaved(false), 2500);
  };

  return (
    <MobileModal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-2xl">
        {/* Header with Drive2 branding */}
        <div
          data-modal-drag-zone="true"
          className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-edge shrink-0 bg-panel"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-lg bg-red-600 text-white font-extrabold flex items-center justify-center text-sm shadow-md shadow-red-600/30 shrink-0">
              D2
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-bold text-ink flex items-center gap-2 min-w-0">
                <span className="shrink-0">Интеграция с Drive2.ru</span>
                <span className="text-[11px] font-normal text-ink-muted truncate">
                  · {vehicle.make} {vehicle.model}
                </span>
              </h2>
              <span className="text-[11px] text-ink-muted block truncate">
                Публикация в бортовой журнал, импорт записей и привязка профиля машины
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-control transition-colors shrink-0 cursor-pointer"
            aria-label="Закрыть окно Drive2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 px-5 sm:px-6 pt-3 border-b border-edge bg-well/60 overflow-x-auto scrollbar-none shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('export')}
            className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'export'
                ? 'border-red-500 text-red-600 dark:text-red-400'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span>Экспорт в БЖ Drive2</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('import')}
            className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'import'
                ? 'border-red-500 text-red-600 dark:text-red-400'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Импорт из Drive2</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'settings'
                ? 'border-red-500 text-red-600 dark:text-red-400'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            <Link className="w-3.5 h-3.5 shrink-0" />
            <span>Ссылка на машину</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto modal-scroll-area space-y-4">
          {/* TAB 1: EXPORT TO DRIVE2 */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-ink-2 space-y-1">
                <span className="font-semibold text-red-700 dark:text-red-300 block">
                  Готовая запись для публикации в Бортовой Журнал Drive2.ru
                </span>
                <span className="text-[11px] text-ink-muted block">
                  Текст автоматически структурирован: указан точный пробег, цены работ, список запчастей с артикулами и популярные теги.
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1">
                  Заголовок записи на Drive2:
                </label>
                <div className="p-2.5 bg-well rounded-xl border border-edge text-xs font-bold text-ink font-mono">
                  {exportData.title}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="text-xs font-medium text-ink-muted">
                    Текст записи (смета, артикулы и описание):
                  </label>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400 hover:underline font-medium cursor-pointer shrink-0"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Скопировано!' : 'Копировать всё'}</span>
                  </button>
                </div>

                <textarea
                  readOnly
                  rows={8}
                  value={exportData.content}
                  className="w-full p-3 bg-well border border-edge rounded-xl text-xs font-mono text-ink-2 focus:outline-none"
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-[11px] text-ink-muted mb-1.5">Теги для охвата:</label>
                <div className="flex flex-wrap gap-1.5">
                  {exportData.tags.map((t, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-md bg-control border border-edge text-ink-2 text-[11px] font-mono">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex items-center justify-between flex-wrap gap-3 border-t border-edge">
                <a
                  href={vehicle.drive2Url || 'https://www.drive2.ru/my/cars/'}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-xs text-ink-2 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>Открыть редактор на Drive2.ru</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-colors shadow-lg shadow-red-600/20 cursor-pointer flex items-center gap-2 whitespace-nowrap"
                >
                  {copied ? <Check className="w-4 h-4 shrink-0" /> : <Copy className="w-4 h-4 shrink-0" />}
                  <span>{copied ? 'Текст скопирован в буфер' : 'Скопировать для Drive2'}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: IMPORT FROM DRIVE2 */}
          {activeTab === 'import' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-well border border-edge text-xs text-ink-2 space-y-1">
                <span className="font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Умный импорт записи из Drive2.ru</span>
                </span>
                <span className="text-[11px] text-ink-muted block">
                  Скопируйте текст любой записи со страницы своего автомобиля на Drive2.ru и вставьте сюда. Алгоритм автоматически распознает дату, пробег, цены и артикулы деталей.
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">
                  Вставьте текст записи с Drive2:
                </label>
                <textarea
                  rows={6}
                  placeholder={`Пример:
Замена масла в коробке DSG и ТО на 45000 км.
Делал в сервисе VAG-Doctor.
1. Масло Motul 0W-30 (арт. 109289) - 8000 руб
2. Фильтр масляный - 1500 руб
Стоимость работ: 3500 руб
Цена вопроса: 13 000 ₽. Пробег: 45 000 км.`}
                  value={importText}
                  onChange={(e) => handleParse(e.target.value)}
                  className="w-full p-3 bg-well border border-edge-strong rounded-xl text-xs text-ink placeholder-ink-muted focus:ring-1 focus:ring-red-500 font-mono"
                />
              </div>

              {/* Parsing preview */}
              {parsedRecord && (
                <div className="p-4 rounded-xl bg-well border border-edge space-y-2">
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 block">
                    ✓ Распознанные параметры записи:
                  </span>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    <div className="p-2 bg-panel border border-edge rounded-lg min-w-0">
                      <span className="text-[10px] text-ink-muted block">Заголовок:</span>
                      <span className="font-bold text-ink truncate block">{parsedRecord.title}</span>
                    </div>

                    <div className="p-2 bg-panel border border-edge rounded-lg">
                      <span className="text-[10px] text-ink-muted block">Пробег:</span>
                      <span className="font-bold text-ink font-mono tabular-nums">
                        {parsedRecord.mileage?.toLocaleString('ru-RU')} км
                      </span>
                    </div>

                    <div className="p-2 bg-panel border border-edge rounded-lg">
                      <span className="text-[10px] text-ink-muted block">Сумма:</span>
                      <span className="font-bold text-amber-700 dark:text-amber-400 font-mono tabular-nums">
                        {parsedRecord.totalCost?.toLocaleString('ru-RU')} ₽
                      </span>
                    </div>

                    <div className="p-2 bg-panel border border-edge rounded-lg">
                      <span className="text-[10px] text-ink-muted block">Категория:</span>
                      <span className="font-medium text-ink">{parsedRecord.category}</span>
                    </div>

                    <div className="p-2 bg-panel border border-edge rounded-lg min-w-0">
                      <span className="text-[10px] text-ink-muted block">Сервис / Исполнитель:</span>
                      <span className="font-medium text-ink truncate block">{parsedRecord.serviceCenter}</span>
                    </div>

                    <div className="p-2 bg-panel border border-edge rounded-lg">
                      <span className="text-[10px] text-ink-muted block">Деталей найдено:</span>
                      <span className="font-medium text-ink font-mono tabular-nums">{parsedRecord.parts?.length || 0} шт.</span>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleConfirmImport}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors cursor-pointer"
                    >
                      Импортировать в журнал ТО
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SETTINGS & LINK */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              <div className="p-4 bg-well rounded-xl border border-edge space-y-2 text-xs">
                <span className="font-semibold text-ink block">
                  Привязка страницы автомобиля на Drive2.ru
                </span>
                <p className="text-ink-muted">
                  Укажите прямую ссылку на бортовой журнал вашего автомобиля на Drive2 (например, <code>https://www.drive2.ru/r/audi/a7/...</code>). Это добавит кликабельную кнопку быстрого перехода в карточку машины.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">
                  URL страница машины на Drive2.ru:
                </label>
                <input
                  type="url"
                  placeholder="https://www.drive2.ru/r/audi/a7/610283918290/"
                  value={drive2Link}
                  onChange={(e) => setDrive2Link(e.target.value)}
                  className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-xs text-ink placeholder-ink-muted font-mono focus:ring-1 focus:ring-red-500"
                />
              </div>

              <div className="flex items-center justify-between flex-wrap gap-3 pt-2 border-t border-edge">
                {drive2Link ? (
                  <a
                    href={drive2Link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>Проверить ссылку на Drive2</span>
                  </a>
                ) : (
                  <div />
                )}

                <button
                  type="button"
                  onClick={handleSaveLink}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                >
                  {linkSaved && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span>{linkSaved ? 'Ссылка сохранена!' : 'Сохранить ссылку'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
    </MobileModal>
  );
};
