import React, { useId, useState } from 'react';
import {
  Camera,
  Image as ImageIcon,
  Link2,
  Loader2,
  Maximize2,
  Trash2,
  X,
} from 'lucide-react';
import { estimateDataUrlKb, processPickedImageFile } from '../utils/imagePicker';
import { MobileModal } from './MobileModal';

interface PhotoPickerFieldProps {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  aspectClass?: string;
  allowUrlInput?: boolean;
  urlPlaceholder?: string;
  maxDimension?: number;
  helperText?: string;
}

export const PhotoPickerField: React.FC<PhotoPickerFieldProps> = ({
  label,
  value = '',
  onChange,
  aspectClass = 'aspect-16/9',
  allowUrlInput = false,
  urlPlaceholder = 'https://... или локальный файл',
  maxDimension = 1280,
  helperText,
}) => {
  const galleryInputId = useId();
  const cameraInputId = useId();

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUrlField, setShowUrlField] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  const approxKb = estimateDataUrlKb(value);
  const hasImage = Boolean(value && value.trim().length > 0);

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    setIsProcessing(true);
    try {
      const result = await processPickedImageFile(file, {
        maxDimension,
        quality: 0.82,
      });
      onChange(result.dataUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Не удалось обработать фото. Попробуйте другой снимок.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-medium text-ink-2">{label}</label>
        {approxKb !== null && (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
            Сохранено в телефоне (~{approxKb} КБ)
          </span>
        )}
      </div>

      {/* Preview box when an image is attached */}
      {hasImage ? (
        <div className="relative rounded-xl overflow-hidden border border-edge-strong bg-well group">
          <img
            src={value}
            alt={label}
            onClick={() => setIsZoomOpen(true)}
            className={`w-full ${aspectClass} max-h-56 object-cover cursor-zoom-in block`}
          />

          <div className="absolute top-2 right-2 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              className="p-2 rounded-lg bg-black/65 hover:bg-black/80 text-white backdrop-blur-xs transition-colors cursor-pointer"
              title="Открыть фото крупнее"
              aria-label="Открыть фото крупнее"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onChange('');
                setError(null);
              }}
              className="p-2 rounded-lg bg-rose-600/85 hover:bg-rose-600 text-white backdrop-blur-xs transition-colors cursor-pointer"
              title="Удалить фото"
              aria-label="Удалить фото"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-xl border border-dashed border-edge-strong bg-well/60 text-center space-y-1">
          <ImageIcon className="w-6 h-6 text-ink-muted mx-auto" />
          <p className="text-[11px] text-ink-muted">
            {helperText || 'Выберите снимок из галереи телефона или сфотографируйте на камеру'}
          </p>
        </div>
      )}

      {/* Primary mobile-friendly photo picker buttons */}
      <div className="grid grid-cols-2 gap-2">
        <label
          htmlFor={galleryInputId}
          className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-edge-strong bg-control hover:bg-edge text-ink font-semibold text-xs transition-colors cursor-pointer text-center ${
            isProcessing ? 'opacity-60 pointer-events-none' : ''
          }`}
        >
          {isProcessing ? (
            <Loader2 className="w-4 h-4 animate-spin text-amber-600 dark:text-amber-400 shrink-0" />
          ) : (
            <ImageIcon className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          )}
          <span className="truncate">{isProcessing ? 'Сжимаем...' : 'Из галереи'}</span>
          <input
            id={galleryInputId}
            type="file"
            accept="image/*"
            onChange={handleFilePicked}
            className="sr-only"
          />
        </label>

        <label
          htmlFor={cameraInputId}
          className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-amber-500/35 bg-amber-500/12 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-semibold text-xs transition-colors cursor-pointer text-center ${
            isProcessing ? 'opacity-60 pointer-events-none' : ''
          }`}
        >
          <Camera className="w-4 h-4 shrink-0" />
          <span className="truncate">Сделать фото</span>
          <input
            id={cameraInputId}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFilePicked}
            className="sr-only"
          />
        </label>
      </div>

      {/* Optional URL input toggle */}
      {allowUrlInput && (
        <div className="space-y-1.5">
          {!showUrlField ? (
            <button
              type="button"
              onClick={() => setShowUrlField(true)}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Или указать ссылку на изображение</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <input
                type="url"
                placeholder={urlPlaceholder}
                value={value.startsWith('data:image/') ? '' : value}
                onChange={(e) => onChange(e.target.value)}
                className="flex-1 min-w-0 px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
              />
              <button
                type="button"
                onClick={() => setShowUrlField(false)}
                className="p-2 rounded-xl bg-control hover:bg-edge text-ink-muted hover:text-ink border border-edge-strong cursor-pointer shrink-0"
                aria-label="Скрыть поле ссылки"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="text-[11px] text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-lg px-2.5 py-1.5">
          {error}
        </p>
      )}

      {/* Fullscreen Photo Preview Modal */}
      {isZoomOpen && hasImage && (
        <MobileModal
          isOpen={true}
          onClose={() => setIsZoomOpen(false)}
          maxWidthClass="max-w-2xl"
          zIndexClass="z-[75]"
        >
          <div
            data-modal-drag-zone="true"
            className="px-4 py-3 border-b border-edge flex items-center justify-between bg-panel shrink-0"
          >
            <span className="text-xs font-bold text-ink truncate">{label}</span>
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-control cursor-pointer"
              aria-label="Закрыть просмотр фото"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3 bg-black/90 flex items-center justify-center overflow-auto max-h-[75dvh]">
            <img
              src={value}
              alt={label}
              className="max-w-full max-h-[70dvh] object-contain rounded-lg"
            />
          </div>
        </MobileModal>
      )}
    </div>
  );
};
