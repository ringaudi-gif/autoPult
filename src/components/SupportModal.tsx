import React from 'react';
import { Download, Heart, Mail, QrCode, User, X } from 'lucide-react';
import { MobileModal } from './MobileModal';
import { BrandIcon } from './BrandIcon';

export const AUTHOR_SUPPORT_QR_SRC = '/assets/aistudio/______________20261224_122606_5cba307b.png';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDownloaded?: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({
  isOpen,
  onClose,
  onDownloaded,
}) => {
  const handleDownloadQr = () => {
    const a = document.createElement('a');
    a.href = AUTHOR_SUPPORT_QR_SRC;
    a.download = 'autopult-support-qr.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onDownloaded?.();
  };

  return (
    <MobileModal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-md" zIndexClass="z-[60]">
      {/* Header */}
      <div
        data-modal-drag-zone="true"
        className="px-5 py-4 border-b border-edge flex items-center justify-between bg-panel shrink-0"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
            <Heart className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-ink truncate">Поддержать автора</h2>
            <p className="text-[11px] text-ink-muted truncate">Развитие проекта «АвтоПульт»</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-xl text-ink-muted hover:text-ink hover:bg-control transition-colors cursor-pointer shrink-0"
          aria-label="Закрыть окно поддержки"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-5 overflow-y-auto space-y-5 text-center">
        <p className="text-xs text-ink-2 leading-relaxed">
          «АвтоПульт» работает полностью локально, без рекламы и подписок. Если приложение помогает вам следить за автомобилем, вы можете поддержать автора по QR-коду:
        </p>

        {/* High-contrast white QR card for reliable scanning in dark and light modes */}
        <div className="inline-flex flex-col items-center p-4 rounded-2xl bg-white border border-neutral-200 shadow-lg mx-auto">
          <img
            src={AUTHOR_SUPPORT_QR_SRC}
            alt="QR-код для поддержки автора Gas=Eelbrus"
            className="w-56 h-56 sm:w-64 sm:h-64 object-contain rounded-lg select-none"
          />
          <div className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-700">
            <QrCode className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>Отсканируйте камерой или приложением банка</span>
          </div>
        </div>

        <p className="text-[11px] text-ink-muted leading-relaxed">
          На смартфоне вы можете сохранить QR-код в галерею и выбрать его для оплаты внутри банковского приложения.
        </p>

        {/* Author details */}
        <div className="p-3.5 rounded-xl bg-well border border-edge flex items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-3 min-w-0">
            <BrandIcon size={36} className="shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-ink truncate">
                <User className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Gas=Eelbrus</span>
              </div>
              <a
                href="mailto:chemicall2009@gmail.com"
                className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-700 dark:text-amber-400 hover:underline truncate"
              >
                <Mail className="w-3 h-3 shrink-0" />
                <span>chemicall2009@gmail.com</span>
              </a>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleDownloadQr}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-colors shadow-lg shadow-amber-500/20 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Сохранить QR-код</span>
          </button>

          <a
            href="mailto:chemicall2009@gmail.com?subject=%D0%90%D0%B2%D1%82%D0%BE%D0%9F%D1%83%D0%BB%D1%8C%D1%82%20%E2%80%94%20%D0%BE%D0%B1%D1%80%D0%B0%D1%82%D0%BD%D0%B0%D1%8F%20%D1%81%D0%B2%D1%8F%D0%B7%D1%8C"
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-control hover:bg-edge text-ink font-semibold text-xs border border-edge-strong transition-colors"
          >
            <Mail className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Написать автору</span>
          </a>
        </div>
      </div>
    </MobileModal>
  );
};
