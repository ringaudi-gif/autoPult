import React, { useState } from 'react';
import {
  Download,
  Upload,
  Lock,
  Unlock,
  RefreshCw,
  HardDrive,
  Sun,
  Moon,
  X,
  Maximize2,
  Minimize2,
  Smartphone,
  Volume2,
  VolumeX,
  Vibrate,
  Bell,
  Mail,
  Sparkles,
  User,
  Heart,
  QrCode,
  MoveHorizontal,
} from 'lucide-react';
import { AppSettings } from '../types';
import { AutoPultStorage } from '../utils/storage';
import { ConfirmModal } from './ConfirmModal';
import { BrandIcon } from './BrandIcon';
import { AUTHOR_SUPPORT_QR_SRC } from './SupportModal';
import {
  getNotificationPermission,
  playSound,
  requestNotificationPermission,
  sendSystemNotification,
  triggerHaptic,
} from '../utils/feedback';

interface SettingsViewProps {
  settings: AppSettings;
  vehiclesCount: number;
  maintenanceCount: number;
  expensesCount: number;
  remindersCount: number;
  documentsCount: number;
  onUpdateSettings: (newSettings: AppSettings) => void;
  onReloadAllData: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  isFullscreen?: boolean;
  isStandalone?: boolean;
  canFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onReplaySplash?: () => void;
  onOpenSupport?: () => void;
  onNotifyToast?: (title: string, message: string, variant?: 'info' | 'success' | 'warning') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  vehiclesCount,
  maintenanceCount,
  expensesCount,
  remindersCount,
  documentsCount,
  onUpdateSettings,
  onReloadAllData,
  theme,
  onToggleTheme,
  isFullscreen = false,
  isStandalone = false,
  canFullscreen = false,
  onToggleFullscreen,
  onReplaySplash,
  onOpenSupport,
  onNotifyToast,
}) => {
  const [notifPerm, setNotifPerm] = useState(() => getNotificationPermission());
  const [encryptPassword, setEncryptPassword] = useState('');
  const [decryptPassword, setDecryptPassword] = useState('');
  const [encryptedFileText, setEncryptedFileText] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // 1-Click Export Plain JSON
  const handleExportJson = () => {
    try {
      const json = AutoPultStorage.exportAllData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `autopult_backup_${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage({ text: 'Резервная копия успешно экспортирована в файл!', type: 'success' });
    } catch {
      setStatusMessage({ text: 'Ошибка при экспорте данных.', type: 'error' });
    }
  };

  // Import Plain JSON from File Input
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const success = AutoPultStorage.importAllData(text);
        if (success) {
          onReloadAllData();
          setStatusMessage({ text: 'Данные успешно импортированы из файла!', type: 'success' });
        } else {
          setStatusMessage({ text: 'Неверный формат резервной копии.', type: 'error' });
        }
      } catch {
        setStatusMessage({ text: 'Ошибка чтения файла.', type: 'error' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Export Encrypted Backup
  const handleCreateEncryptedBackup = async () => {
    if (!encryptPassword || encryptPassword.length < 4) {
      setStatusMessage({
        text: 'Пожалуйста, введите надёжный пароль (минимум 4 символа).',
        type: 'error',
      });
      return;
    }

    try {
      const encryptedJson = await AutoPultStorage.exportEncryptedBackup(encryptPassword);
      const blob = new Blob([encryptedJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `autopult_encrypted_${dateStr}.apult`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setEncryptPassword('');
      setStatusMessage({ text: 'Зашифрованная копия AES-GCM создана и скачана!', type: 'success' });
    } catch (e) {
      console.error(e);
      setStatusMessage({ text: 'Ошибка при шифровании резервной копии.', type: 'error' });
    }
  };

  // Restore Encrypted Backup
  const handleRestoreEncryptedBackup = async () => {
    if (!encryptedFileText) {
      setStatusMessage({ text: 'Пожалуйста, выберите зашифрованный файл (.apult).', type: 'error' });
      return;
    }
    if (!decryptPassword) {
      setStatusMessage({ text: 'Введите пароль расшифровки.', type: 'error' });
      return;
    }

    try {
      const success = await AutoPultStorage.importEncryptedBackup(encryptedFileText, decryptPassword);
      if (success) {
        onReloadAllData();
        setDecryptPassword('');
        setEncryptedFileText('');
        setStatusMessage({ text: 'Зашифрованная резервная копия успешно восстановлена!', type: 'success' });
      } else {
        setStatusMessage({ text: 'Неверный пароль или повреждённый файл резервной копии.', type: 'error' });
      }
    } catch {
      setStatusMessage({ text: 'Сбой расшифровки. Проверьте правильность пароля.', type: 'error' });
    }
  };

  const handleEncryptedFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setEncryptedFileText(event.target?.result as string);
      setStatusMessage(null);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const confirmResetToDemo = () => {
    AutoPultStorage.resetToDefault();
    onReloadAllData();
    setIsResetConfirmOpen(false);
    setStatusMessage({ text: 'Данные сброшены к начальному демонстрационному состоянию.', type: 'success' });
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-ink tracking-tight">
          Настройки и Резервные копии
        </h1>
        <p className="text-xs text-ink-muted mt-1">
          Управление локальной офлайн-базой, валютой, темой оформления и шифрованием
        </p>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-xs ${
            statusMessage.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="p-1 rounded-lg text-ink-muted hover:text-ink hover:bg-control transition-colors shrink-0 cursor-pointer"
            aria-label="Скрыть уведомление"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Storage & Privacy Info Card */}
      <div className="p-5 rounded-2xl bg-panel border border-edge space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <HardDrive className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <h3 className="text-sm font-bold text-ink">
              Локальная база данных (Offline-First)
            </h3>
          </div>
          <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full whitespace-nowrap">
            Работает без интернета
          </span>
        </div>

        <p className="text-xs text-ink-muted">
          Все ваши автомобили, ремонты, чеки и заправки сохраняются исключительно в вашем браузере в защищённом хранилище. Сервер не собирает персональные данные.
        </p>

        {/* Database counters */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 text-xs">
          <div className="p-2.5 bg-well rounded-xl border border-edge text-center">
            <span className="text-[10px] text-ink-muted block">Автомобили</span>
            <span className="font-bold text-ink font-mono tabular-nums text-sm">{vehiclesCount}</span>
          </div>

          <div className="p-2.5 bg-well rounded-xl border border-edge text-center">
            <span className="text-[10px] text-ink-muted block">Записи ТО</span>
            <span className="font-bold text-ink font-mono tabular-nums text-sm">{maintenanceCount}</span>
          </div>

          <div className="p-2.5 bg-well rounded-xl border border-edge text-center">
            <span className="text-[10px] text-ink-muted block">Расходы</span>
            <span className="font-bold text-ink font-mono tabular-nums text-sm">{expensesCount}</span>
          </div>

          <div className="p-2.5 bg-well rounded-xl border border-edge text-center">
            <span className="text-[10px] text-ink-muted block">События</span>
            <span className="font-bold text-ink font-mono tabular-nums text-sm">{remindersCount}</span>
          </div>

          <div className="p-2.5 bg-well rounded-xl border border-edge text-center col-span-2 sm:col-span-1">
            <span className="text-[10px] text-ink-muted block">Документы</span>
            <span className="font-bold text-ink font-mono tabular-nums text-sm">{documentsCount}</span>
          </div>
        </div>
      </div>

      {/* Preferences Section */}
      <div className="p-5 rounded-2xl bg-panel border border-edge space-y-4">
        <h3 className="text-sm font-bold text-ink">
          Региональные настройки и тема
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink-2 mb-1.5">
              Основная валюта
            </label>
            <select
              value={settings.currency}
              onChange={(e) => onUpdateSettings({ ...settings, currency: e.target.value as AppSettings['currency'] })}
              className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
            >
              <option value="RUB">Российский рубль (₽ RUB)</option>
              <option value="USD">Доллар США ($ USD)</option>
              <option value="EUR">Евро (€ EUR)</option>
              <option value="KZT">Казахстанский тенге (₸ KZT)</option>
              <option value="BYN">Белорусский рубль (Br BYN)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-2 mb-1.5">
              Единицы измерения расстояния
            </label>
            <select
              value={settings.distanceUnit}
              onChange={(e) => onUpdateSettings({ ...settings, distanceUnit: e.target.value as AppSettings['distanceUnit'] })}
              className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
            >
              <option value="km">Километры (км, л/100км)</option>
              <option value="mi">Мили (mi, mpg)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-2 mb-1.5">
              Тема оформления
            </label>
            <button
              type="button"
              onClick={onToggleTheme}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-control hover:bg-edge text-ink text-xs font-medium transition-colors border border-edge-strong cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Тёмная (переключить на светлую)</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-ink-2 shrink-0" />
                  <span>Светлая (переключить на тёмную)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Fullscreen Mode Row */}
        <div className="pt-3 border-t border-edge flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <Smartphone className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <span className="text-xs font-semibold text-ink block">
                Полноэкранный режим и статус-бар
              </span>
              <span className="text-[11px] text-ink-muted block">
                {isStandalone
                  ? 'Приложение запущено в автономном полноэкранном режиме (Standalone).'
                  : 'Скрывает системную строку навигации Android, адаптируется к вырезам экрана, клавиатуре и жесту «Назад».'}
              </span>
            </div>
          </div>

          {!isStandalone && canFullscreen && onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-control hover:bg-edge text-ink text-xs font-semibold border border-edge-strong transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Выйти из полноэкранного</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Полный экран</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Swipe Gestures Toggle Row */}
        <div className="pt-3 border-t border-edge flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <MoveHorizontal className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <span className="text-xs font-semibold text-ink block">
                Управление свайпами
              </span>
              <span className="text-[11px] text-ink-muted block">
                Свайп влево/вправо переключает разделы, свайп вниз закрывает всплывающие окна, свайп по уведомлению скрывает его.
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.swipeEnabled !== false}
            onChange={(e) => {
              const enabled = e.target.checked;
              onUpdateSettings({ ...settings, swipeEnabled: enabled });
              if (enabled) playSound('tap', settings.soundEnabled !== false);
            }}
            className="rounded border-edge-strong text-amber-500 focus:ring-amber-500 w-4 h-4 cursor-pointer shrink-0"
            aria-label="Включить управление свайпами"
          />
        </div>
      </div>

      {/* Sound, Haptics & Notifications Section */}
      <div className="p-5 rounded-2xl bg-panel border border-edge space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <h3 className="text-sm font-bold text-ink">
              Звуки, виброотклик и оповещения
            </h3>
          </div>
          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-control border border-edge text-ink-muted">
            Статус уведомлений:{' '}
            {notifPerm === 'granted'
              ? 'Разрешены'
              : notifPerm === 'denied'
              ? 'Отключены в браузере'
              : notifPerm === 'unsupported'
              ? 'Внутри приложения'
              : 'Ожидает разрешения'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Sound toggle + test */}
          <div className="p-3.5 rounded-xl bg-well border border-edge flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {settings.soundEnabled !== false ? (
                  <Volume2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                ) : (
                  <VolumeX className="w-4 h-4 text-ink-muted shrink-0" />
                )}
                <span className="text-xs font-semibold text-ink truncate">Звуковые сигналы</span>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEnabled !== false}
                onChange={(e) => {
                  const enabled = e.target.checked;
                  onUpdateSettings({ ...settings, soundEnabled: enabled });
                  if (enabled) playSound('tap', true);
                }}
                className="rounded border-edge-strong text-amber-500 focus:ring-amber-500 w-4 h-4 cursor-pointer shrink-0"
              />
            </div>
            <button
              type="button"
              onClick={() => playSound('success', true)}
              className="w-full py-1.5 px-3 rounded-lg bg-control hover:bg-edge text-ink-2 text-[11px] font-semibold border border-edge-strong transition-colors cursor-pointer"
            >
              Тест звука
            </button>
          </div>

          {/* Haptics toggle + test */}
          <div className="p-3.5 rounded-xl bg-well border border-edge flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Vibrate className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="text-xs font-semibold text-ink truncate">Виброотклик (Android)</span>
              </div>
              <input
                type="checkbox"
                checked={settings.hapticsEnabled !== false}
                onChange={(e) => {
                  const enabled = e.target.checked;
                  onUpdateSettings({ ...settings, hapticsEnabled: enabled });
                  if (enabled) triggerHaptic('light', true);
                }}
                className="rounded border-edge-strong text-amber-500 focus:ring-amber-500 w-4 h-4 cursor-pointer shrink-0"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                const vibrated = triggerHaptic('success', true);
                if (!vibrated) {
                  onNotifyToast?.(
                    'Виброотклик',
                    'Аппаратная вибрация поддерживается на мобильных устройствах Android.',
                    'info'
                  );
                }
              }}
              className="w-full py-1.5 px-3 rounded-lg bg-control hover:bg-edge text-ink-2 text-[11px] font-semibold border border-edge-strong transition-colors cursor-pointer"
            >
              Тест вибрации
            </button>
          </div>

          {/* Push/In-app notifications toggle + test */}
          <div className="p-3.5 rounded-xl bg-well border border-edge flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="text-xs font-semibold text-ink truncate">Оповещения ТО / ОСАГО</span>
              </div>
              <input
                type="checkbox"
                checked={settings.notificationsEnabled !== false}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, notificationsEnabled: e.target.checked })
                }
                className="rounded border-edge-strong text-amber-500 focus:ring-amber-500 w-4 h-4 cursor-pointer shrink-0"
              />
            </div>
            <button
              type="button"
              onClick={async () => {
                const nextPerm = await requestNotificationPermission();
                setNotifPerm(nextPerm);
                playSound('alert', settings.soundEnabled !== false);
                triggerHaptic('warning', settings.hapticsEnabled !== false);
                sendSystemNotification(
                  'АвтоПульт — Тест оповещений',
                  'Напоминания о замене масла, ОСАГО и КАСКО работают исправно.',
                  'autopult-test',
                  true
                );
                onNotifyToast?.(
                  'Проверка оповещений',
                  nextPerm === 'granted'
                    ? 'Системные и встроенные уведомления активны.'
                    : 'Включены встроенные экранные оповещения со звуком.',
                  'success'
                );
              }}
              className="w-full py-1.5 px-3 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 text-[11px] font-semibold border border-amber-500/30 transition-colors cursor-pointer"
            >
              Проверить уведомление
            </button>
          </div>
        </div>
      </div>

      {/* Backup & Export (Plain JSON) */}
      <div className="p-5 rounded-2xl bg-panel border border-edge space-y-4">
        <h3 className="text-sm font-bold text-ink">
          Экспорт и импорт данных (JSON)
        </h3>
        <p className="text-xs text-ink-muted">
          Выгрузите копию в 1 клик для переноса на другой компьютер или телефон, либо восстановите ранее сохранённый файл.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-colors shadow-lg shadow-amber-500/20 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 stroke-[2.5] shrink-0" />
            <span>Экспортировать всю базу (.json)</span>
          </button>

          <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-control hover:bg-edge text-ink font-semibold text-xs border border-edge-strong transition-colors cursor-pointer whitespace-nowrap">
            <Upload className="w-4 h-4 shrink-0" />
            <span>Импортировать из файла</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportFile}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Encrypted Backup (Web Crypto AES-GCM) */}
      <div className="p-5 rounded-2xl bg-panel border border-edge space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <h3 className="text-sm font-bold text-ink">
            Зашифрованная резервная копия (AES-GCM)
          </h3>
        </div>
        <p className="text-xs text-ink-muted">
          Защитите свои документы, VIN-коды и историю владения паролем по криптографическому стандарту AES-256 GCM.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Create Encrypted */}
          <div className="p-4 bg-well rounded-xl border border-edge space-y-3">
            <span className="text-xs font-semibold text-ink-2 block">Создать зашифрованный архив</span>
            <input
              type="password"
              placeholder="Придумайте пароль шифрования"
              value={encryptPassword}
              onChange={(e) => setEncryptPassword(e.target.value)}
              className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink placeholder-ink-muted text-xs"
            />
            <button
              type="button"
              onClick={handleCreateEncryptedBackup}
              className="w-full py-2 rounded-xl bg-control hover:bg-edge text-amber-700 dark:text-amber-300 font-semibold text-xs border border-amber-500/30 transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Скачать зашифрованный .apult</span>
            </button>
          </div>

          {/* Restore Encrypted */}
          <div className="p-4 bg-well rounded-xl border border-edge space-y-3">
            <span className="text-xs font-semibold text-ink-2 block">Восстановить из архива</span>

            <label className="w-full py-1.5 px-3 rounded-lg bg-control hover:bg-edge border border-edge-strong text-ink-2 text-xs text-center block cursor-pointer truncate">
              {encryptedFileText ? 'Файл .apult загружен' : 'Выбрать зашифрованный .apult'}
              <input
                type="file"
                accept=".apult,.json"
                onChange={handleEncryptedFileSelect}
                className="hidden"
              />
            </label>

            <input
              type="password"
              placeholder="Пароль для расшифровки"
              value={decryptPassword}
              onChange={(e) => setDecryptPassword(e.target.value)}
              className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink placeholder-ink-muted text-xs"
            />

            <button
              type="button"
              onClick={handleRestoreEncryptedBackup}
              className="w-full py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 font-semibold text-xs border border-amber-500/40 transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Unlock className="w-3.5 h-3.5 shrink-0" />
              <span>Расшифровать и восстановить</span>
            </button>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="p-5 rounded-2xl bg-panel border border-edge space-y-3">
        <h3 className="text-sm font-bold text-ink">
          Сброс и управление хранилищем
        </h3>
        <p className="text-xs text-ink-muted">
          Сбросьте базу данных к демонстрационному набору автомобилей (Audi A7, Mazda CX-5, BMW M4) с образцами записей.
        </p>

        <button
          type="button"
          onClick={() => setIsResetConfirmOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-control hover:bg-edge text-ink-2 hover:text-ink text-xs font-medium border border-edge-strong transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 shrink-0" />
          <span>Сбросить к демонстрационным данным</span>
        </button>
      </div>

      {/* Author, Support & About App */}
      <div className="p-5 rounded-2xl bg-panel border border-edge space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <BrandIcon size={52} className="shrink-0 drop-shadow-md" />
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-ink">АвтоПульт</h3>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-control border border-edge text-ink-muted">
                  Offline-First
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-2">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <User className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Автор: <strong className="text-ink">Gas=Eelbrus</strong></span>
                </span>
                <a
                  href="mailto:chemicall2009@gmail.com"
                  className="inline-flex items-center gap-1.5 font-mono text-amber-700 dark:text-amber-400 hover:underline"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>chemicall2009@gmail.com</span>
                </a>
              </div>
            </div>
          </div>

          {onReplaySplash && (
            <button
              type="button"
              onClick={onReplaySplash}
              className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-control hover:bg-edge text-ink text-xs font-semibold border border-edge-strong transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Показать заставку</span>
            </button>
          )}
        </div>

        {/* Support Author QR Block */}
        <div className="pt-4 border-t border-edge flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <button
            type="button"
            onClick={onOpenSupport}
            className="group relative p-2.5 rounded-2xl bg-white border border-neutral-200 shadow-sm hover:shadow-md transition-all shrink-0 cursor-pointer"
            title="Нажмите, чтобы увеличить QR-код"
          >
            <img
              src={AUTHOR_SUPPORT_QR_SRC}
              alt="QR-код поддержки автора Gas=Eelbrus"
              className="w-36 h-36 object-contain rounded-lg select-none"
            />
          </button>

          <div className="flex-1 min-w-0 space-y-3 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <Heart className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <h4 className="text-xs font-bold text-ink uppercase tracking-wider">
                Поддержка автора
              </h4>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              Приложение работает полностью без рекламы, подписок и скрытых платежей. Если «АвтоПульт» помогает вам в учёте расходов и обслуживания авто, вы можете поддержать дальнейшее развитие проекта с помощью QR-кода.
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              {onOpenSupport && (
                <button
                  type="button"
                  onClick={onOpenSupport}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-colors shadow-md shadow-amber-500/20 cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5 shrink-0" />
                  <span>Открыть QR крупнее</span>
                </button>
              )}
              <a
                href={AUTHOR_SUPPORT_QR_SRC}
                download="autopult-support-qr.png"
                onClick={() =>
                  onNotifyToast?.('QR-код сохранён', 'Файл autopult-support-qr.png загружен на устройство.', 'success')
                }
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-control hover:bg-edge text-ink font-semibold text-xs border border-edge-strong transition-colors"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Сохранить QR-код</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={isResetConfirmOpen}
        title="Сбросить базу данных?"
        description="Все текущие автомобили, записи ТО, расходы, напоминания и документы будут заменены демонстрационным набором. Перед сбросом можно скачать резервную копию."
        confirmLabel="Сбросить к демо"
        danger={true}
        onConfirm={confirmResetToDemo}
        onCancel={() => setIsResetConfirmOpen(false)}
      />
    </div>
  );
};
