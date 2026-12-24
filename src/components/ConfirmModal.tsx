import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { MobileModal } from './MobileModal';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  description,
  confirmLabel = 'Удалить',
  cancelLabel = 'Отмена',
  danger = true,
  onConfirm,
  onCancel,
}) => {
  return (
    <MobileModal
      isOpen={isOpen}
      onClose={onCancel}
      maxWidthClass="max-w-sm"
      zIndexClass="z-[60]"
      alignMobileBottom={false}
    >
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-3" data-modal-drag-zone="true">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                danger
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-ink leading-snug">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1 rounded-lg text-ink-muted hover:text-ink hover:bg-control transition-colors shrink-0 cursor-pointer"
            aria-label="Закрыть"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-ink-2 leading-relaxed">{description}</p>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-edge">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-xl bg-control hover:bg-edge text-ink-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              danger
                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                : 'bg-amber-500 hover:bg-amber-400 text-neutral-950'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </MobileModal>
  );
};
