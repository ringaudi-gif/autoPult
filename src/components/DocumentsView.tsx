import React, { useState } from 'react';
import { 
  FileText, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  X,
  Search,
  Eye,
  Shield,
  PhoneCall,
  Edit3,
  Image as ImageIcon,
  QrCode,
  Download,
  ChevronLeft,
  ChevronRight,
  Sun,
} from 'lucide-react';
import { Vehicle, VehicleDocument, DocumentType, AppSettings } from '../types';
import { formatDate, formatShortDate, getDaysRemaining } from '../utils/formatters';
import { ConfirmModal } from './ConfirmModal';
import { MobileModal } from './MobileModal';
import { PhotoPickerField } from './PhotoPickerField';

function getDocPhotos(doc: VehicleDocument): string[] {
  const list = Array.isArray(doc.photoUrls) ? doc.photoUrls.filter(Boolean) : [];
  if (doc.photoUrl && !list.includes(doc.photoUrl)) {
    return [doc.photoUrl, ...list];
  }
  return list;
}

interface DocumentsViewProps {
  vehicle: Vehicle;
  documents: VehicleDocument[];
  settings: AppSettings;
  onSaveDocument: (doc: VehicleDocument) => void;
  onDeleteDocument: (id: string) => void;
  onOpenInsuranceModal?: (type: 'osago' | 'kasko') => void;
}

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  vehicle,
  documents,
  onSaveDocument,
  onDeleteDocument,
  onOpenInsuranceModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'insurance' | 'registration' | 'service'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingDoc, setViewingDoc] = useState<VehicleDocument | null>(null);
  const [presentingDoc, setPresentingDoc] = useState<VehicleDocument | null>(null);
  const [presentPageIdx, setPresentPageIdx] = useState(0);
  const [brightScanBg, setBrightScanBg] = useState(false);
  const [editingDoc, setEditingDoc] = useState<VehicleDocument | null>(null);
  const [isExistingEdit, setIsExistingEdit] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<VehicleDocument | null>(null);

  const openPresentation = (doc: VehicleDocument) => {
    setPresentPageIdx(0);
    setPresentingDoc(doc);
  };

  const carDocs = documents.filter((d) => d.vehicleId === vehicle.id);
  const filteredDocs = carDocs.filter((d) => {
    let matchCat = true;
    if (selectedCategory === 'insurance') {
      matchCat = d.type === 'osago' || d.type === 'kasko';
    } else if (selectedCategory === 'registration') {
      matchCat = d.type === 'sts' || d.type === 'pts' || d.type === 'license';
    } else if (selectedCategory === 'service') {
      matchCat = d.type === 'invoice' || d.type === 'warranty' || d.type === 'diagnostic_card';
    }

    const matchQuery =
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.docNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (d.issuer && d.issuer.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchCat && matchQuery;
  });

  const handleOpenNew = (type: DocumentType = 'sts') => {
    const defaultTitles: Record<DocumentType, string> = {
      sts: 'Свидетельство о регистрации (СТС)',
      pts: 'Паспорт ТС (ПТС / ЭПТС)',
      osago: 'Полис обязательного страхования (ОСАГО)',
      kasko: 'Полис добровольного страхования (КАСКО)',
      diagnostic_card: 'Диагностическая карта (Техосмотр)',
      license: 'Водительское удостоверение',
      warranty: 'Гарантийный талон на запчасти',
      invoice: 'Заказ-наряд / Чек на ремонт',
      other: 'Автомобильный документ',
    };

    const newDoc: VehicleDocument = {
      id: `doc-${Date.now()}`,
      vehicleId: vehicle.id,
      type,
      title: defaultTitles[type] || 'Документ',
      docNumber: '',
      issuer: '',
      issueDate: new Date().toISOString().split('T')[0],
      expiryDate: '',
      photoUrls: [],
      notes: '',
      createdAt: new Date().toISOString(),
    };
    setEditingDoc(newDoc);
    setIsExistingEdit(false);
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (doc: VehicleDocument) => {
    const photos = getDocPhotos(doc);
    setEditingDoc({ ...doc, photoUrls: photos, photoUrl: photos[0] });
    setIsExistingEdit(true);
    setModalError(null);
    setIsModalOpen(true);
  };

  const documentTypeLabels: Record<DocumentType, string> = {
    sts: 'СТС',
    pts: 'ПТС / ЭПТС',
    osago: 'ОСАГО',
    kasko: 'КАСКО',
    diagnostic_card: 'Техосмотр',
    license: 'В/У',
    warranty: 'Гарантия',
    invoice: 'Заказ-наряд',
    other: 'Прочее',
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold text-ink tracking-tight">
            Цифровой бардачок и документы
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            Копии СТС, полисов ОСАГО / КАСКО, заказ-нарядов и гарантий для {vehicle.make} {vehicle.model}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onOpenInsuranceModal && (
            <button
              type="button"
              onClick={() => onOpenInsuranceModal('osago')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-800 dark:text-blue-300 font-semibold text-xs border border-blue-500/40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>+ Оформить ОСАГО / КАСКО</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleOpenNew('sts')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs tracking-tight transition-all shadow-md shadow-amber-500/20 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Добавить документ</span>
          </button>
        </div>
      </div>

      {/* Legal Notice Callout */}
      <div className="p-3.5 bg-panel border border-edge rounded-xl flex items-center gap-3 text-xs text-ink-muted">
        <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
        <span>
          Данные хранятся локально на вашем устройстве. Приложение служит для быстрого доступа к реквизитам и срокам и не заменяет оригиналы государственных документов.
        </span>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40'
                : 'bg-panel text-ink-muted hover:text-ink border border-edge'
            }`}
          >
            Все ({carDocs.length})
          </button>

          <button
            type="button"
            onClick={() => setSelectedCategory('insurance')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 ${
              selectedCategory === 'insurance'
                ? 'bg-blue-500/20 text-blue-800 dark:text-blue-300 border border-blue-500/40'
                : 'bg-panel text-ink-muted hover:text-ink border border-edge'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Страхование (ОСАГО / КАСКО)</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedCategory('registration')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'registration'
                ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40'
                : 'bg-panel text-ink-muted hover:text-ink border border-edge'
            }`}
          >
            СТС и ПТС
          </button>

          <button
            type="button"
            onClick={() => setSelectedCategory('service')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'service'
                ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40'
                : 'bg-panel text-ink-muted hover:text-ink border border-edge'
            }`}
          >
            ТО и Чеки
          </button>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Поиск по названию или серии..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-panel border border-edge rounded-xl text-xs text-ink placeholder-ink-muted focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Documents Grid */}
      {filteredDocs.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-panel border border-edge text-ink-muted text-xs">
          Документов по выбранному фильтру не найдено.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDocs.map((doc) => {
            const daysLeft = doc.expiryDate ? getDaysRemaining(doc.expiryDate) : null;
            const isExpired = daysLeft !== null && daysLeft < 0;
            const isExpiringSoon = daysLeft !== null && daysLeft >= 0 && daysLeft <= 30;

            return (
              <div
                key={doc.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 bg-panel ${
                  isExpired
                    ? 'border-rose-500/50 shadow-xs'
                    : isExpiringSoon
                    ? 'border-amber-500/50 shadow-xs'
                    : 'border-edge hover:border-edge-strong'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-semibold text-ink-muted uppercase tracking-wider block">
                          {documentTypeLabels[doc.type]}
                        </span>
                        <h3 className="text-sm font-bold text-ink truncate">
                          {doc.title}
                        </h3>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-well border border-edge text-ink-2 shrink-0 max-w-[125px] truncate">
                      {doc.docNumber || '—'}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-ink-muted pt-1">
                    {doc.issuer && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="shrink-0">Кем выдан:</span>
                        <span className="text-ink-2 font-medium truncate text-right">{doc.issuer}</span>
                      </div>
                    )}

                    {doc.issueDate && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="shrink-0">Дата выдачи:</span>
                        <span className="font-mono tabular-nums text-ink-2">{formatDate(doc.issueDate)}</span>
                      </div>
                    )}

                    {doc.expiryDate && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="shrink-0">Действует до:</span>
                        <span className={`font-mono tabular-nums font-semibold text-right ${isExpired ? 'text-rose-600 dark:text-rose-400' : isExpiringSoon ? 'text-amber-700 dark:text-amber-400' : 'text-ink-2'}`}>
                          {formatShortDate(doc.expiryDate)}
                          {isExpired
                            ? ' (Истёк)'
                            : isExpiringSoon
                            ? ` (ещё ${daysLeft} дн.)`
                            : ''}
                        </span>
                      </div>
                    )}

                    {doc.notes && (
                      <div className="pt-1 text-[11px] text-ink-muted italic line-clamp-2">
                        «{doc.notes}»
                      </div>
                    )}

                    {(() => {
                      const docPhotos = getDocPhotos(doc);
                      if (docPhotos.length === 0) return null;
                      return (
                        <button
                          type="button"
                          onClick={() => openPresentation(doc)}
                          className="w-full mt-2 rounded-xl overflow-hidden border border-edge hover:border-amber-500/40 transition-colors cursor-pointer block relative group text-left"
                          title="Открыть фото документа для предъявления"
                        >
                          <img
                            src={docPhotos[0]}
                            alt={doc.title}
                            className="w-full h-24 object-cover"
                          />
                          <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-medium backdrop-blur-xs">
                            <ImageIcon className="w-3 h-3" />
                            <span>
                              {docPhotos.length > 1 ? `${docPhotos.length} стр.` : 'Скан / Фото'}
                            </span>
                          </span>
                        </button>
                      );
                    })()}

                    {doc.insuranceDetails && (
                      <div className="pt-2 border-t border-edge space-y-1 text-xs">
                        {doc.insuranceDetails.kbm && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-ink-muted">КБМ водителя:</span>
                            <span className="font-mono text-amber-700 dark:text-amber-400 font-semibold">{doc.insuranceDetails.kbm}</span>
                          </div>
                        )}
                        {doc.insuranceDetails.franchise && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-ink-muted">Франшиза:</span>
                            <span className="text-blue-700 dark:text-blue-300 font-medium truncate">{doc.insuranceDetails.franchise}</span>
                          </div>
                        )}
                        {doc.insuranceDetails.driversAllowed && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-ink-muted">Водители:</span>
                            <span className="text-ink-2 truncate">
                              {doc.insuranceDetails.driversAllowed === 'unlimited' ? 'Без ограничений' : 'По списку'}
                            </span>
                          </div>
                        )}
                        {doc.insuranceDetails.emergencyPhone && (
                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-edge">
                            <span className="text-ink-muted text-[11px] flex items-center gap-1 shrink-0">
                              <PhoneCall className="w-3 h-3 text-ink-muted" />
                              <span>При ДТП 24/7:</span>
                            </span>
                            <a
                              href={`tel:${doc.insuranceDetails.emergencyPhone}`}
                              className="text-blue-700 dark:text-blue-400 font-mono text-[11px] hover:underline truncate"
                            >
                              {doc.insuranceDetails.emergencyPhone}
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-edge flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => openPresentation(doc)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Предъявить</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setViewingDoc(doc)}
                      className="flex items-center gap-1 text-xs text-ink-2 hover:text-amber-700 dark:hover:text-amber-400 font-medium transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Данные</span>
                    </button>

                    {(doc.type === 'osago' || doc.type === 'kasko') && onOpenInsuranceModal && (
                      <button
                        type="button"
                        onClick={() => onOpenInsuranceModal(doc.type as 'osago' | 'kasko')}
                        className="text-xs text-blue-700 dark:text-blue-400 hover:underline font-semibold cursor-pointer whitespace-nowrap"
                      >
                        Продлить
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(doc)}
                      className="p-1.5 rounded-lg text-ink-muted hover:text-amber-600 dark:hover:text-amber-400 hover:bg-control transition-colors cursor-pointer"
                      title="Редактировать документ"
                      aria-label="Редактировать документ"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(doc)}
                      className="p-1.5 rounded-lg text-ink-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-control transition-colors cursor-pointer"
                      title="Удалить"
                      aria-label="Удалить документ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Document Modal */}
      {viewingDoc && (
        <MobileModal isOpen={true} onClose={() => setViewingDoc(null)} maxWidthClass="max-w-md">
            <div
              data-modal-drag-zone="true"
              className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-edge shrink-0 bg-panel"
            >
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <h3 className="text-base font-bold text-ink truncate">{viewingDoc.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingDoc(null)}
                className="p-1 rounded-lg text-ink-muted hover:text-ink cursor-pointer shrink-0"
                aria-label="Закрыть"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto modal-scroll-area space-y-4 text-xs">
              <div className="p-3 bg-well rounded-xl border border-edge space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-muted shrink-0">Серия и номер:</span>
                  <span className="font-mono text-sm font-bold text-ink break-all text-right">{viewingDoc.docNumber || '—'}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-muted shrink-0">Тип документа:</span>
                  <span className="text-ink">{documentTypeLabels[viewingDoc.type]}</span>
                </div>
                {viewingDoc.issuer && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-muted shrink-0">Орган выдачи:</span>
                    <span className="text-ink text-right">{viewingDoc.issuer}</span>
                  </div>
                )}
                {viewingDoc.issueDate && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-muted shrink-0">Дата выдачи:</span>
                    <span className="font-mono tabular-nums text-ink">{formatDate(viewingDoc.issueDate)}</span>
                  </div>
                )}
                {viewingDoc.expiryDate && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-muted shrink-0">Срок окончания:</span>
                    <span className="font-mono tabular-nums font-bold text-amber-700 dark:text-amber-400">{formatDate(viewingDoc.expiryDate)}</span>
                  </div>
                )}
              </div>

              {(() => {
                const docPhotos = getDocPhotos(viewingDoc);
                if (docPhotos.length === 0) return null;
                return (
                  <div className="grid grid-cols-1 gap-2">
                    {docPhotos.map((src, idx) => (
                      <div key={idx} className="rounded-xl overflow-hidden border border-edge bg-well relative">
                        <img
                          src={src}
                          alt={`${viewingDoc.title} — стр. ${idx + 1}`}
                          className="w-full max-h-72 object-contain bg-black/80"
                        />
                        {docPhotos.length > 1 && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-mono">
                            Стр. {idx + 1}/{docPhotos.length}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })()}

              {viewingDoc.notes && (
                <div className="p-3 bg-well rounded-xl border border-edge text-ink-2">
                  <span className="font-semibold block mb-1 text-ink-muted">Заметки:</span>
                  {viewingDoc.notes}
                </div>
              )}

              <div className="pt-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const doc = viewingDoc;
                    setViewingDoc(null);
                    openPresentation(doc);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Предъявить</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingDoc(null)}
                  className="px-4 py-2 rounded-xl bg-control hover:bg-edge text-ink font-medium text-xs cursor-pointer"
                >
                  Закрыть
                </button>
              </div>
            </div>
        </MobileModal>
      )}

      {/* Dedicated Presentation / Inspection Mode Modal ("Для предъявления") */}
      {presentingDoc && (
        <MobileModal
          isOpen={true}
          onClose={() => setPresentingDoc(null)}
          maxWidthClass="max-w-2xl"
          zIndexClass="z-[75]"
        >
          {(() => {
            const docPhotos = getDocPhotos(presentingDoc);
            const activePhoto = docPhotos[presentPageIdx] || docPhotos[0];
            const safeFileBase = presentingDoc.type || 'document';

            return (
              <>
                <div
                  data-modal-drag-zone="true"
                  className="px-5 py-3.5 border-b border-edge flex items-center justify-between bg-panel shrink-0 gap-2"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                      Режим предъявления · {vehicle.make} {vehicle.model} ({vehicle.plateNumber || 'без номера'})
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-ink truncate">
                      {presentingDoc.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setBrightScanBg((prev) => !prev)}
                      className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                        brightScanBg
                          ? 'bg-amber-500 text-neutral-950 border-amber-500'
                          : 'bg-control text-ink-muted hover:text-ink border-edge-strong'
                      }`}
                      title="Белый фон для сканера / яркого экрана"
                      aria-label="Переключить белый фон"
                    >
                      <Sun className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPresentingDoc(null)}
                      className="p-2 rounded-xl text-ink-muted hover:text-ink hover:bg-control cursor-pointer"
                      aria-label="Закрыть режим предъявления"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 sm:p-5 overflow-y-auto modal-scroll-area space-y-4">
                  {/* Large Readable Key Document Identifiers */}
                  <div className="p-3.5 rounded-xl bg-well border border-edge flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-ink-muted block">
                        Серия и номер документа
                      </span>
                      <span className="text-lg sm:text-xl font-extrabold font-mono tracking-wider text-ink select-all">
                        {presentingDoc.docNumber || '—'}
                      </span>
                    </div>
                    {presentingDoc.expiryDate && (
                      <div className="sm:text-right">
                        <span className="text-[10px] uppercase tracking-wider text-ink-muted block">
                          Действителен до
                        </span>
                        <span className="text-sm font-bold font-mono text-amber-700 dark:text-amber-400">
                          {formatDate(presentingDoc.expiryDate)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Multi-page scan / photo viewer */}
                  {docPhotos.length > 0 ? (
                    <div className="space-y-3">
                      <div
                        className={`relative rounded-2xl overflow-hidden border border-edge flex items-center justify-center p-2 ${
                          brightScanBg ? 'bg-white' : 'bg-neutral-950'
                        }`}
                      >
                        <img
                          src={activePhoto}
                          alt={`${presentingDoc.title} — страница ${presentPageIdx + 1}`}
                          className="max-w-full max-h-[58dvh] object-contain rounded-lg"
                        />

                        {docPhotos.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setPresentPageIdx((p) => (p - 1 + docPhotos.length) % docPhotos.length)
                              }
                              className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/65 hover:bg-black/85 text-white cursor-pointer"
                              aria-label="Предыдущая страница"
                            >
                              <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPresentPageIdx((p) => (p + 1) % docPhotos.length)
                              }
                              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/65 hover:bg-black/85 text-white cursor-pointer"
                              aria-label="Следующая страница"
                            >
                              <ChevronRight className="w-5 h-5" />
                            </button>
                          </>
                        )}
                      </div>

                      {/* Page tabs & Save to Phone button */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {docPhotos.map((_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setPresentPageIdx(idx)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                                idx === presentPageIdx
                                  ? 'bg-amber-500 text-neutral-950'
                                  : 'bg-control text-ink-2 hover:bg-edge border border-edge-strong'
                              }`}
                            >
                              Страница {idx + 1}
                            </button>
                          ))}
                        </div>

                        <a
                          href={activePhoto}
                          download={`${safeFileBase}_str_${presentPageIdx + 1}.jpg`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-control hover:bg-edge text-ink font-semibold text-xs border border-edge-strong transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          <span>Сохранить фото на телефон</span>
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 rounded-2xl border border-dashed border-edge-strong bg-well text-center space-y-3">
                      <ImageIcon className="w-8 h-8 text-ink-muted mx-auto" />
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-ink">
                          Фото или скан документа ещё не добавлены
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          Добавьте фото лицевой и оборотной стороны с телефона для быстрого предъявления.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const doc = presentingDoc;
                          setPresentingDoc(null);
                          handleOpenEdit(doc);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Добавить фото / скан</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            );
          })()}
        </MobileModal>
      )}

      {/* Add / Edit Document Modal */}
      {isModalOpen && editingDoc && (
        <MobileModal isOpen={true} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-lg">
            <div
              data-modal-drag-zone="true"
              className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-edge shrink-0 bg-panel"
            >
              <h3 className="text-base font-bold text-ink">
                {isExistingEdit ? 'Редактировать документ' : 'Добавить документ'}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-ink-2 mb-1">Тип документа</label>
                  <select
                    value={editingDoc.type}
                    onChange={(e) => setEditingDoc({ ...editingDoc, type: e.target.value as DocumentType })}
                    className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
                  >
                    <option value="sts">СТС (Регистрация)</option>
                    <option value="pts">ПТС / ЭПТС</option>
                    <option value="osago">ОСАГО</option>
                    <option value="kasko">КАСКО</option>
                    <option value="diagnostic_card">Диагностическая карта</option>
                    <option value="license">Водительские права</option>
                    <option value="warranty">Гарантийный талон</option>
                    <option value="invoice">Заказ-наряд / Чек</option>
                    <option value="other">Прочее</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-2 mb-1">Номер / Серия *</label>
                  <input
                    type="text"
                    placeholder="99 44 819201"
                    value={editingDoc.docNumber}
                    onChange={(e) => setEditingDoc({ ...editingDoc, docNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">Название документа *</label>
                <input
                  type="text"
                  value={editingDoc.title}
                  onChange={(e) => setEditingDoc({ ...editingDoc, title: e.target.value })}
                  className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">Кем выдан / Страховая компания</label>
                <input
                  type="text"
                  placeholder="ГИБДД, Ингосстрах, РЕСО, Автосервис..."
                  value={editingDoc.issuer || ''}
                  onChange={(e) => setEditingDoc({ ...editingDoc, issuer: e.target.value })}
                  className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-ink-2 mb-1">Дата выдачи</label>
                  <input
                    type="date"
                    value={editingDoc.issueDate || ''}
                    onChange={(e) => setEditingDoc({ ...editingDoc, issueDate: e.target.value })}
                    className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-2 mb-1">Срок действия (до)</label>
                  <input
                    type="date"
                    value={editingDoc.expiryDate || ''}
                    onChange={(e) => setEditingDoc({ ...editingDoc, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
                  />
                </div>
              </div>

              {/* Multi-page scans/photos for presentation */}
              <div className="space-y-3 p-3.5 rounded-xl bg-well border border-edge">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ink">
                    Фото / сканы для предъявления (до 4 стр.)
                  </span>
                  <span className="text-[10px] text-ink-muted">
                    Напр., лицевая и оборотная сторона СТС / ВУ
                  </span>
                </div>

                <PhotoPickerField
                  label="Страница / сторона 1 (основная)"
                  value={editingDoc.photoUrls?.[0] || editingDoc.photoUrl || ''}
                  onChange={(val) => {
                    const current = [...(editingDoc.photoUrls || (editingDoc.photoUrl ? [editingDoc.photoUrl] : []))];
                    if (val) {
                      current[0] = val;
                    } else {
                      current.splice(0, 1);
                    }
                    const cleaned = current.filter(Boolean);
                    setEditingDoc({
                      ...editingDoc,
                      photoUrls: cleaned,
                      photoUrl: cleaned[0] || undefined,
                    });
                  }}
                  aspectClass="aspect-[4/3]"
                  helperText="Сфотографируйте лицевую сторону документа или выберите фото с телефона"
                />

                {(editingDoc.photoUrls?.[0] || editingDoc.photoUrl || editingDoc.photoUrls?.[1]) && (
                  <PhotoPickerField
                    label="Страница / сторона 2 (оборотная, необязательно)"
                    value={editingDoc.photoUrls?.[1] || ''}
                    onChange={(val) => {
                      const first = editingDoc.photoUrls?.[0] || editingDoc.photoUrl || '';
                      const rest = (editingDoc.photoUrls || []).slice(2).filter(Boolean);
                      const nextList = [first, val, ...rest].filter(Boolean);
                      setEditingDoc({
                        ...editingDoc,
                        photoUrls: nextList,
                        photoUrl: nextList[0] || undefined,
                      });
                    }}
                    aspectClass="aspect-[4/3]"
                    helperText="Оборотная сторона СТС, водительских прав или 2-я страница полиса"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-2 mb-1">Заметки и комментарии</label>
                <textarea
                  rows={2}
                  placeholder="Особенности, сумма франшизы, где хранится оригинал..."
                  value={editingDoc.notes || ''}
                  onChange={(e) => setEditingDoc({ ...editingDoc, notes: e.target.value })}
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
                    if (!editingDoc.title.trim() || !editingDoc.docNumber.trim()) {
                      setModalError('Укажите название и серию/номер документа.');
                      return;
                    }
                    const photos = getDocPhotos(editingDoc);
                    onSaveDocument({
                      ...editingDoc,
                      title: editingDoc.title.trim(),
                      docNumber: editingDoc.docNumber.trim(),
                      photoUrls: photos,
                      photoUrl: photos[0] || undefined,
                    });
                    setIsModalOpen(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs cursor-pointer"
                >
                  Сохранить документ
                </button>
              </div>
            </div>
        </MobileModal>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Удалить документ?"
        description={
          deleteTarget
            ? `Документ «${deleteTarget.title}» будет удалён из цифрового бардачка.`
            : ''
        }
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteDocument(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
