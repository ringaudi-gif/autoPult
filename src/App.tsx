import React, { useState, useEffect, useMemo } from 'react';
import { 
  Vehicle, 
  MaintenanceRecord, 
  ExpenseRecord, 
  Reminder, 
  VehicleDocument, 
  TrafficFine,
  AppSettings,
  FuelType,
  ExpenseCategory,
  MaintenanceCategory,
  PartItem
} from './types';
import { AutoPultStorage } from './utils/storage';
import { Navbar, NavTab } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { GarageView } from './components/GarageView';
import { MaintenanceView } from './components/MaintenanceView';
import { FinanceView, FinanceTab } from './components/FinanceView';
import { RemindersView } from './components/RemindersView';
import { DocumentsView } from './components/DocumentsView';
import { ToolsView, ToolsTab } from './components/ToolsView';
import { SettingsView } from './components/SettingsView';
import { QuickActionModals, QuickModalType } from './components/QuickActionModals';
import { Drive2Modal } from './components/Drive2Modal';
import { Heart } from 'lucide-react';
import { SplashScreen } from './components/SplashScreen';
import { SupportModal } from './components/SupportModal';
import { ToastBanner, ToastNotification } from './components/ToastBanner';
import { useAndroidBack, useFullscreenMode, useHorizontalSwipe, useMobileViewport } from './utils/mobileViewport';
import { findUrgentReminders, sendSystemNotification, triggerFeedback } from './utils/feedback';

const TAB_ORDER: NavTab[] = [
  'dashboard',
  'garage',
  'maintenance',
  'finance',
  'calendar',
  'documents',
  'tools',
  'settings',
];

export default function App() {
  // Load data from offline storage
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => AutoPultStorage.getVehicles());
  const [maintenance, setMaintenance] = useState<MaintenanceRecord[]>(() => AutoPultStorage.getMaintenance());
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() => AutoPultStorage.getExpenses());
  const [reminders, setReminders] = useState<Reminder[]>(() => AutoPultStorage.getReminders());
  const [documents, setDocuments] = useState<VehicleDocument[]>(() => AutoPultStorage.getDocuments());
  const [fines, setFines] = useState<TrafficFine[]>(() => AutoPultStorage.getFines());
  const [settings, setSettings] = useState<AppSettings>(() => AutoPultStorage.getSettings());

  // UI state
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [toolsTab, setToolsTab] = useState<ToolsTab>('tax');
  const [financeTab, setFinanceTab] = useState<FinanceTab>('all');
  const [quickModal, setQuickModal] = useState<QuickModalType>(null);
  const [drive2ModalState, setDrive2ModalState] = useState<{
    isOpen: boolean;
    record?: MaintenanceRecord | null;
  }>({ isOpen: false, record: null });
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('autopult_theme') as 'dark' | 'light') || 'dark';
  });
  const [showSplash, setShowSplash] = useState(true);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastNotification | null>(null);
  const [swipeEnterDir, setSwipeEnterDir] = useState<'left' | 'right' | null>(null);

  const showToast = (
    title: string,
    message: string,
    variant: ToastNotification['variant'] = 'success',
    action?: { label: string; onClick: () => void }
  ) => {
    const id = `toast-${Date.now()}`;
    setToast({
      id,
      title,
      message,
      variant,
      actionLabel: action?.label,
      onAction: action?.onClick,
    });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4500);
  };

  // Mobile & Android viewport, status-bar theme-color, keyboard & fullscreen hooks
  useMobileViewport(theme);
  const { isFullscreen, isStandalone, canFullscreen, toggleFullscreen } = useFullscreenMode();

  // Android system Back gesture navigates from sub-tabs back to Dashboard
  useAndroidBack(currentTab !== 'dashboard', () => setCurrentTab('dashboard'));

  // Sync theme with <html> class
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
    localStorage.setItem('autopult_theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    triggerFeedback('tap', settings);
    const nextTheme: 'dark' | 'light' = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    const updatedSettings: AppSettings = { ...settings, theme: nextTheme };
    setSettings(updatedSettings);
    AutoPultStorage.saveSettings(updatedSettings);
  };

  // Handle splash completion & check urgent reminders
  const handleSplashFinish = () => {
    setShowSplash(false);
    if (activeVehicle && settings.notificationsEnabled !== false) {
      const urgent = findUrgentReminders(activeVehicle, reminders);
      if (urgent.length > 0) {
        const first = urgent[0];
        const title = urgent.length === 1 ? 'Срочное напоминание' : `Напоминаний по авто: ${urgent.length}`;
        const body = `${activeVehicle.make} ${activeVehicle.model}: ${first.title}`;
        showToast(title, body, 'warning', {
          label: 'Открыть календарь',
          onClick: () => setCurrentTab('calendar'),
        });
        sendSystemNotification(title, body, 'autopult-urgent', true);
      }
    }
  };

  // Reload all data (used after restore/import/reset)
  const handleReloadAll = () => {
    setVehicles(AutoPultStorage.getVehicles());
    setMaintenance(AutoPultStorage.getMaintenance());
    setExpenses(AutoPultStorage.getExpenses());
    setReminders(AutoPultStorage.getReminders());
    setDocuments(AutoPultStorage.getDocuments());
    setFines(AutoPultStorage.getFines());
    setSettings(AutoPultStorage.getSettings());
  };

  // Active vehicle resolution
  const activeVehicle = useMemo(() => {
    const found = vehicles.find((v) => v.id === settings.activeVehicleId);
    return found || vehicles[0] || null;
  }, [vehicles, settings.activeVehicleId]);

  const handleSelectActiveVehicle = (vehicleId: string) => {
    triggerFeedback('tap', settings);
    const newSettings = { ...settings, activeVehicleId: vehicleId };
    setSettings(newSettings);
    AutoPultStorage.saveSettings(newSettings);
  };

  // Update single vehicle mileage & persist
  const handleUpdateVehicleMileage = (vehicleId: string, newMileage: number) => {
    const updated = vehicles.map((v) =>
      v.id === vehicleId ? { ...v, currentMileage: newMileage } : v
    );
    setVehicles(updated);
    AutoPultStorage.saveVehicles(updated);
    triggerFeedback('success', settings);
    showToast('Пробег обновлён', `Новое значение: ${newMileage.toLocaleString('ru-RU')} км`, 'success');
  };

  // Save new / edited vehicle
  const handleSaveVehicle = (vehicle: Vehicle) => {
    let updated: Vehicle[];
    if (vehicles.some((v) => v.id === vehicle.id)) {
      updated = vehicles.map((v) => (v.id === vehicle.id ? vehicle : v));
    } else {
      updated = [vehicle, ...vehicles];
    }
    setVehicles(updated);
    AutoPultStorage.saveVehicles(updated);
    if (!settings.activeVehicleId) {
      handleSelectActiveVehicle(vehicle.id);
    }
    triggerFeedback('success', settings);
    showToast('Автомобиль сохранён', `${vehicle.make} ${vehicle.model}`, 'success');
  };

  // Delete vehicle
  const handleDeleteVehicle = (vehicleId: string) => {
    const updated = vehicles.filter((v) => v.id !== vehicleId);
    setVehicles(updated);
    AutoPultStorage.saveVehicles(updated);
    if (settings.activeVehicleId === vehicleId && updated.length > 0) {
      handleSelectActiveVehicle(updated[0].id);
    }
    triggerFeedback('delete', settings);
  };

  // Save Fuel Action
  const handleSaveFuel = (data: {
    vehicleId: string;
    date: string;
    mileage: number;
    volume: number;
    pricePerLiter: number;
    totalAmount: number;
    fuelType: FuelType;
    gasStation: string;
    isFullTank: boolean;
    comment?: string;
  }) => {
    const newExpense: ExpenseRecord = {
      id: `exp-fuel-${Date.now()}`,
      vehicleId: data.vehicleId,
      date: data.date,
      mileage: data.mileage,
      category: 'fuel',
      title: `Заправка ${data.volume} л ${data.fuelType}`,
      amount: data.totalAmount,
      comment: data.comment,
      fuelDetails: {
        fuelType: data.fuelType,
        volume: data.volume,
        pricePerLiter: data.pricePerLiter,
        isFullTank: data.isFullTank,
        gasStation: data.gasStation,
      },
      createdAt: new Date().toISOString(),
    };

    const updatedExpenses = [newExpense, ...expenses];
    setExpenses(updatedExpenses);
    AutoPultStorage.saveExpenses(updatedExpenses);

    // Auto-update car mileage if fuel was logged with higher odometer
    if (activeVehicle && data.mileage > activeVehicle.currentMileage) {
      handleUpdateVehicleMileage(data.vehicleId, data.mileage);
    } else {
      triggerFeedback('success', settings);
      showToast('Заправка сохранена', `${data.volume} л · ${data.totalAmount.toLocaleString('ru-RU')} ₽`, 'success');
    }
  };

  // Save General Expense
  const handleSaveExpense = (data: {
    vehicleId: string;
    date: string;
    mileage: number;
    category: ExpenseCategory;
    title: string;
    amount: number;
    comment?: string;
  }) => {
    const newExpense: ExpenseRecord = {
      id: `exp-${Date.now()}`,
      vehicleId: data.vehicleId,
      date: data.date,
      mileage: data.mileage,
      category: data.category,
      title: data.title,
      amount: data.amount,
      comment: data.comment,
      createdAt: new Date().toISOString(),
    };

    const updatedExpenses = [newExpense, ...expenses];
    setExpenses(updatedExpenses);
    AutoPultStorage.saveExpenses(updatedExpenses);

    if (activeVehicle && data.mileage > activeVehicle.currentMileage) {
      handleUpdateVehicleMileage(data.vehicleId, data.mileage);
    } else {
      triggerFeedback('success', settings);
      showToast('Расход записан', `${data.title} · ${data.amount.toLocaleString('ru-RU')} ₽`, 'success');
    }
  };

  // Save Maintenance Record & auto-create next reminder
  const handleSaveMaintenance = (data: {
    vehicleId: string;
    date: string;
    mileage: number;
    category: MaintenanceCategory;
    title: string;
    description?: string;
    workCost: number;
    partsCost: number;
    serviceCenter: string;
    isDiy: boolean;
    parts: PartItem[];
    nextDueMileage?: number;
    nextDueDate?: string;
    receiptPhoto?: string;
  }) => {
    const totalCost = data.workCost + data.partsCost;
    const newRecord: MaintenanceRecord = {
      id: `maint-${Date.now()}`,
      vehicleId: data.vehicleId,
      date: data.date,
      mileage: data.mileage,
      category: data.category,
      title: data.title,
      description: data.description,
      workCost: data.workCost,
      partsCost: data.partsCost,
      totalCost,
      serviceCenter: data.serviceCenter,
      isDiy: data.isDiy,
      parts: data.parts,
      nextDueMileage: data.nextDueMileage,
      nextDueDate: data.nextDueDate,
      receiptPhoto: data.receiptPhoto,
      createdAt: new Date().toISOString(),
    };

    const updatedMaint = [newRecord, ...maintenance];
    setMaintenance(updatedMaint);
    AutoPultStorage.saveMaintenance(updatedMaint);

    // Also register in Expenses automatically so it reflects in analytics!
    const newExpense: ExpenseRecord = {
      id: `exp-maint-${Date.now()}`,
      vehicleId: data.vehicleId,
      date: data.date,
      mileage: data.mileage,
      category: 'maintenance',
      title: data.title,
      amount: totalCost,
      comment: data.serviceCenter,
      createdAt: new Date().toISOString(),
    };
    const updatedExpenses = [newExpense, ...expenses];
    setExpenses(updatedExpenses);
    AutoPultStorage.saveExpenses(updatedExpenses);

    // Auto-create/update reminder if next due mileage or date was scheduled
    if (data.nextDueMileage || data.nextDueDate) {
      const nextReminder: Reminder = {
        id: `rem-auto-${Date.now()}`,
        vehicleId: data.vehicleId,
        title: `Следующее ТО: ${data.title}`,
        type: data.category === 'oil_change' ? 'oil' : 'custom',
        dueMileage: data.nextDueMileage,
        dueDate: data.nextDueDate,
        lastCompletedDate: data.date,
        lastCompletedMileage: data.mileage,
        isCompleted: false,
        createdAt: new Date().toISOString(),
      };
      const updatedReminders = [nextReminder, ...reminders];
      setReminders(updatedReminders);
      AutoPultStorage.saveReminders(updatedReminders);
    }

    if (activeVehicle && data.mileage > activeVehicle.currentMileage) {
      handleUpdateVehicleMileage(data.vehicleId, data.mileage);
    } else {
      triggerFeedback('success', settings);
      showToast('Запись ТО сохранена', data.title, 'success');
    }
  };

  // Edit maintenance record
  const handleEditMaintenance = (updatedRecord: MaintenanceRecord) => {
    const updated = maintenance.map((m) => (m.id === updatedRecord.id ? updatedRecord : m));
    setMaintenance(updated);
    AutoPultStorage.saveMaintenance(updated);
    triggerFeedback('success', settings);
  };

  // Delete maintenance record
  const handleDeleteMaintenance = (id: string) => {
    const updated = maintenance.filter((m) => m.id !== id);
    setMaintenance(updated);
    AutoPultStorage.saveMaintenance(updated);
    triggerFeedback('delete', settings);
  };

  // Edit expense / fuel record
  const handleEditExpense = (updatedExpense: ExpenseRecord) => {
    const updated = expenses.map((e) => (e.id === updatedExpense.id ? updatedExpense : e));
    setExpenses(updated);
    AutoPultStorage.saveExpenses(updated);
    triggerFeedback('success', settings);
  };

  // Delete expense record
  const handleDeleteExpense = (id: string) => {
    const updated = expenses.filter((e) => e.id !== id);
    setExpenses(updated);
    AutoPultStorage.saveExpenses(updated);
    triggerFeedback('delete', settings);
  };

  // Update Vehicle Drive2.ru URL
  const handleUpdateVehicleDrive2Url = (vehicleId: string, drive2Url: string) => {
    const updated = vehicles.map((v) =>
      v.id === vehicleId ? { ...v, drive2Url } : v
    );
    setVehicles(updated);
    AutoPultStorage.saveVehicles(updated);
    triggerFeedback('success', settings);
  };

  // Import maintenance record from Drive2.ru
  const handleImportDrive2Record = (importedRecord: MaintenanceRecord) => {
    const updatedMaint = [importedRecord, ...maintenance];
    setMaintenance(updatedMaint);
    AutoPultStorage.saveMaintenance(updatedMaint);

    if (importedRecord.totalCost > 0) {
      const newExpense: ExpenseRecord = {
        id: `exp-d2-${Date.now()}`,
        vehicleId: importedRecord.vehicleId,
        date: importedRecord.date,
        mileage: importedRecord.mileage,
        category: 'maintenance',
        title: importedRecord.title,
        amount: importedRecord.totalCost,
        comment: `Импорт из Drive2.ru (${importedRecord.serviceCenter})`,
        createdAt: new Date().toISOString(),
      };
      const updatedExpenses = [newExpense, ...expenses];
      setExpenses(updatedExpenses);
      AutoPultStorage.saveExpenses(updatedExpenses);
    }

    if (activeVehicle && importedRecord.mileage > activeVehicle.currentMileage) {
      handleUpdateVehicleMileage(importedRecord.vehicleId, importedRecord.mileage);
    } else {
      triggerFeedback('success', settings);
      showToast('Импорт из Drive2 завершён', importedRecord.title, 'success');
    }
  };

  // Save Reminder
  const handleSaveReminder = (reminder: Reminder) => {
    let updated: Reminder[];
    if (reminders.some((r) => r.id === reminder.id)) {
      updated = reminders.map((r) => (r.id === reminder.id ? reminder : r));
    } else {
      updated = [reminder, ...reminders];
    }
    setReminders(updated);
    AutoPultStorage.saveReminders(updated);
    triggerFeedback('success', settings);
    showToast('Напоминание сохранено', reminder.title, 'info');
  };

  const handleDeleteReminder = (id: string) => {
    const updated = reminders.filter((r) => r.id !== id);
    setReminders(updated);
    AutoPultStorage.saveReminders(updated);
    triggerFeedback('delete', settings);
  };

  const handleToggleReminderComplete = (id: string) => {
    let completedNow = false;
    const updated = reminders.map((r) => {
      if (r.id === id) {
        completedNow = !r.isCompleted;
        return { ...r, isCompleted: !r.isCompleted };
      }
      return r;
    });
    setReminders(updated);
    AutoPultStorage.saveReminders(updated);
    triggerFeedback(completedNow ? 'success' : 'tap', settings);
  };

  // Save Insurance Policy (OSAGO / KASKO)
  const handleSaveInsurance = (data: {
    vehicleId: string;
    policyType: 'osago' | 'kasko';
    insurer: string;
    policyNumber: string;
    startDate: string;
    endDate: string;
    cost?: number;
    kbm?: number;
    franchise?: string;
    driversAllowed?: 'unlimited' | 'named';
    emergencyPhone?: string;
    notes?: string;
    addToExpenses: boolean;
  }) => {
    // 1. Create or update document
    const title = data.policyType === 'osago' ? 'Страховой полис ОСАГО' : 'Полис КАСКО';
    const newDoc: VehicleDocument = {
      id: `doc-${data.policyType}-${Date.now()}`,
      vehicleId: data.vehicleId,
      type: data.policyType,
      title: `${title} (${data.insurer})`,
      docNumber: data.policyNumber,
      issueDate: data.startDate,
      expiryDate: data.endDate,
      issuer: data.insurer,
      notes: data.notes,
      insuranceDetails: {
        policyType: data.policyType,
        insurer: data.insurer,
        policyNumber: data.policyNumber,
        policyCost: data.cost,
        kbm: data.kbm,
        franchise: data.franchise,
        driversAllowed: data.driversAllowed,
        emergencyPhone: data.emergencyPhone,
        startDate: data.startDate,
        endDate: data.endDate,
      },
      createdAt: new Date().toISOString(),
    };

    const updatedDocs = [
      newDoc,
      ...documents.filter((d) => !(d.vehicleId === data.vehicleId && d.type === data.policyType)),
    ];
    setDocuments(updatedDocs);
    AutoPultStorage.saveDocuments(updatedDocs);

    // 2. Add to Expenses if requested
    if (data.addToExpenses && data.cost && data.cost > 0) {
      const newExp: ExpenseRecord = {
        id: `exp-ins-${Date.now()}`,
        vehicleId: data.vehicleId,
        date: data.startDate,
        mileage: activeVehicle?.currentMileage || 0,
        category: 'insurance',
        title: `${data.policyType.toUpperCase()} (${data.insurer})`,
        amount: data.cost,
        comment: `Полис № ${data.policyNumber}`,
        createdAt: new Date().toISOString(),
      };
      const updatedExpenses = [newExp, ...expenses];
      setExpenses(updatedExpenses);
      AutoPultStorage.saveExpenses(updatedExpenses);
    }

    // 3. Create reminder for expiration
    const newReminder: Reminder = {
      id: `rem-ins-${Date.now()}`,
      vehicleId: data.vehicleId,
      title: `Продление полиса ${data.policyType.toUpperCase()} (${data.insurer})`,
      type: data.policyType,
      dueDate: data.endDate,
      notes: `Полис № ${data.policyNumber}. Проверьте сохранение КБМ и предложения страховых.`,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };
    const updatedReminders = [
      newReminder,
      ...reminders.filter(
        (r) => !(r.vehicleId === data.vehicleId && r.type === data.policyType && !r.isCompleted)
      ),
    ];
    setReminders(updatedReminders);
    AutoPultStorage.saveReminders(updatedReminders);
    triggerFeedback('success', settings);
    showToast('Полис и напоминания сохранены', `${data.policyType.toUpperCase()} (${data.insurer})`, 'success');
  };

  // Documents handlers
  const handleSaveDocument = (doc: VehicleDocument) => {
    let updated: VehicleDocument[];
    if (documents.some((d) => d.id === doc.id)) {
      updated = documents.map((d) => (d.id === doc.id ? doc : d));
    } else {
      updated = [doc, ...documents];
    }
    setDocuments(updated);
    AutoPultStorage.saveDocuments(updated);
    triggerFeedback('success', settings);
    showToast('Документ сохранён', doc.title, 'success');
  };

  const handleDeleteDocument = (id: string) => {
    const updated = documents.filter((d) => d.id !== id);
    setDocuments(updated);
    AutoPultStorage.saveDocuments(updated);
    triggerFeedback('delete', settings);
  };

  // GIBDD Traffic Fines handlers
  const handleSaveFine = (fine: TrafficFine, createReminder = false) => {
    let updated: TrafficFine[];
    if (fines.some((f) => f.id === fine.id)) {
      updated = fines.map((f) => (f.id === fine.id ? fine : f));
    } else {
      updated = [fine, ...fines];
    }
    setFines(updated);
    AutoPultStorage.saveFines(updated);

    if (createReminder && fine.status === 'unpaid' && (fine.discountDeadline || fine.dueDate)) {
      const rem: Reminder = {
        id: `rem-fine-${fine.id}`,
        vehicleId: fine.vehicleId,
        title: `Оплатить штраф ГИБДД (${fine.articleCode.split(' — ')[0]})`,
        type: 'custom',
        dueDate: fine.discountDeadline || fine.dueDate,
        notes: fine.uin ? `УИН: ${fine.uin}. Сумма: ${fine.amount} ₽` : `Сумма: ${fine.amount} ₽`,
        isCompleted: false,
        createdAt: new Date().toISOString(),
      };
      const updatedRems = [rem, ...reminders];
      setReminders(updatedRems);
      AutoPultStorage.saveReminders(updatedRems);
    }

    triggerFeedback('success', settings);
    showToast('Штраф сохранён', `${fine.articleCode} · ${fine.amount.toLocaleString('ru-RU')} ₽`, 'success');
  };

  const handlePayFine = (fine: TrafficFine, paidAmount: number) => {
    const today = new Date().toISOString().split('T')[0];
    const updatedFine: TrafficFine = {
      ...fine,
      status: 'paid',
      paidDate: today,
      paidAmount,
    };
    const updatedFines = fines.map((f) => (f.id === fine.id ? updatedFine : f));
    setFines(updatedFines);
    AutoPultStorage.saveFines(updatedFines);

    // Automatically log expense in Finance
    const veh = vehicles.find((v) => v.id === fine.vehicleId);
    const fineExpense: ExpenseRecord = {
      id: `exp-fine-${Date.now()}`,
      vehicleId: fine.vehicleId,
      date: today,
      mileage: veh?.currentMileage || 0,
      category: 'fines',
      title: `Штраф ГИБДД: ${fine.articleCode.split(' — ')[0]}`,
      amount: paidAmount,
      comment: fine.uin ? `УИН ${fine.uin}` : fine.location,
      createdAt: new Date().toISOString(),
    };
    const updatedExpenses = [fineExpense, ...expenses];
    setExpenses(updatedExpenses);
    AutoPultStorage.saveExpenses(updatedExpenses);

    // Mark matching reminder completed if exists
    const remId = `rem-fine-${fine.id}`;
    if (reminders.some((r) => r.id === remId && !r.isCompleted)) {
      const updatedRems = reminders.map((r) =>
        r.id === remId ? { ...r, isCompleted: true } : r
      );
      setReminders(updatedRems);
      AutoPultStorage.saveReminders(updatedRems);
    }

    triggerFeedback('success', settings);
    showToast('Штраф отмечен оплаченным', `В расходы записано ${paidAmount.toLocaleString('ru-RU')} ₽`, 'success');
  };

  const handleDeleteFine = (id: string) => {
    const updated = fines.filter((f) => f.id !== id);
    setFines(updated);
    AutoPultStorage.saveFines(updated);
    triggerFeedback('delete', settings);
  };

  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    AutoPultStorage.saveSettings(newSettings);
  };

  const handleSelectTab = (tab: NavTab) => {
    if (tab === 'finance') {
      setFinanceTab('all');
    }
    if (tab !== currentTab) {
      triggerFeedback('tap', settings);
    }
    setCurrentTab(tab);
  };

  const currentTabIdx = TAB_ORDER.indexOf(currentTab);
  const isSwipeAllowed =
    settings.swipeEnabled !== false &&
    !showSplash &&
    quickModal === null &&
    !drive2ModalState.isOpen &&
    !isSupportModalOpen;

  const triggerSwipeToIndex = (targetIdx: number, dir: 'left' | 'right') => {
    const nextTab = TAB_ORDER[targetIdx];
    if (!nextTab) return;
    triggerFeedback('tap', settings);
    setSwipeEnterDir(dir);
    setCurrentTab(nextTab);
    if (window.scrollY > 40) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setTimeout(() => setSwipeEnterDir(null), 240);
  };

  const { dragOffsetX, isDragging, touchHandlers } = useHorizontalSwipe({
    enabled: isSwipeAllowed,
    canSwipeLeft: currentTabIdx < TAB_ORDER.length - 1,
    canSwipeRight: currentTabIdx > 0,
    onSwipeLeft: () => triggerSwipeToIndex(currentTabIdx + 1, 'left'),
    onSwipeRight: () => triggerSwipeToIndex(currentTabIdx - 1, 'right'),
  });

  return (
    <div className="min-h-dvh overflow-x-clip bg-canvas text-ink flex flex-col antialiased selection:bg-amber-500/20 selection:text-amber-600 dark:selection:text-amber-300 transition-colors">
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}

      {/* Universal Top Bar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        vehicles={vehicles}
        activeVehicle={activeVehicle}
        onSelectVehicle={handleSelectActiveVehicle}
        onOpenQuickAction={() => {
          triggerFeedback('tap', settings);
          setQuickModal('menu');
        }}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        isFullscreen={isFullscreen}
        isStandalone={isStandalone}
        canFullscreen={canFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />

      {/* Main Viewport Container (supports horizontal swipe between sections) */}
      <div className="safe-x flex-1 flex flex-col touch-pan-y" {...touchHandlers}>
        <main
          style={
            dragOffsetX !== 0
              ? { transform: `translateX(${dragOffsetX}px)`, transition: 'none' }
              : { transition: isDragging ? 'none' : 'transform 180ms ease-out' }
          }
          className={`flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 ${
            swipeEnterDir === 'left'
              ? 'animate-[ap-slide-from-right_200ms_cubic-bezier(0.22,1,0.36,1)]'
              : swipeEnterDir === 'right'
              ? 'animate-[ap-slide-from-left_200ms_cubic-bezier(0.22,1,0.36,1)]'
              : ''
          }`}
        >
          {/* Compact mobile section pagination indicator */}
          {settings.swipeEnabled !== false && (
            <div
              className="xl:hidden flex items-center justify-center gap-1.5 mb-3"
              aria-label="Навигация свайпами по разделам"
            >
              {TAB_ORDER.map((tab, idx) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => handleSelectTab(tab)}
                  aria-label={`Раздел ${idx + 1} из ${TAB_ORDER.length}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === currentTabIdx
                      ? 'w-5 bg-amber-500'
                      : 'w-1.5 bg-edge-strong hover:bg-ink-muted'
                  }`}
                />
              ))}
            </div>
          )}
        {activeVehicle ? (
          <>
            {currentTab === 'dashboard' && (
              <DashboardView
                vehicle={activeVehicle}
                allVehicles={vehicles}
                maintenance={maintenance}
                expenses={expenses}
                reminders={reminders}
                documents={documents}
                fines={fines}
                settings={settings}
                onOpenQuickModal={(type) => setQuickModal(type)}
                onNavigateToTab={setCurrentTab}
                onMarkReminderDone={handleToggleReminderComplete}
                onOpenDrive2Modal={() => setDrive2ModalState({ isOpen: true, record: null })}
                onOpenFines={() => {
                  setFinanceTab('fines');
                  setCurrentTab('finance');
                }}
              />
            )}

            {currentTab === 'garage' && (
              <GarageView
                vehicles={vehicles}
                activeVehicleId={activeVehicle.id}
                settings={settings}
                onSelectActiveVehicle={handleSelectActiveVehicle}
                onSaveVehicle={handleSaveVehicle}
                onDeleteVehicle={handleDeleteVehicle}
              />
            )}

            {currentTab === 'maintenance' && (
              <MaintenanceView
                vehicle={activeVehicle}
                maintenance={maintenance}
                settings={settings}
                onOpenNewRecordModal={() => setQuickModal('maintenance')}
                onEditRecord={handleEditMaintenance}
                onDeleteRecord={handleDeleteMaintenance}
                onOpenDrive2Modal={(record) =>
                  setDrive2ModalState({ isOpen: true, record: record || null })
                }
              />
            )}

            {currentTab === 'finance' && (
              <FinanceView
                vehicle={activeVehicle}
                expenses={expenses}
                fines={fines}
                documents={documents}
                settings={settings}
                initialTab={financeTab}
                onOpenFuelModal={() => setQuickModal('fuel')}
                onOpenExpenseModal={() => setQuickModal('expense')}
                onEditExpense={handleEditExpense}
                onDeleteExpense={handleDeleteExpense}
                onOpenTaxCalculator={() => {
                  setToolsTab('tax');
                  setCurrentTab('tools');
                }}
                onSaveFine={handleSaveFine}
                onPayFine={handlePayFine}
                onDeleteFine={handleDeleteFine}
              />
            )}

            {currentTab === 'calendar' && (
              <RemindersView
                vehicle={activeVehicle}
                reminders={reminders}
                settings={settings}
                onSaveReminder={handleSaveReminder}
                onDeleteReminder={handleDeleteReminder}
                onToggleComplete={handleToggleReminderComplete}
              />
            )}

            {currentTab === 'documents' && (
              <DocumentsView
                vehicle={activeVehicle}
                documents={documents}
                settings={settings}
                onSaveDocument={handleSaveDocument}
                onDeleteDocument={handleDeleteDocument}
                onOpenInsuranceModal={() => setQuickModal('insurance')}
              />
            )}

            {currentTab === 'tools' && (
              <ToolsView
                vehicle={activeVehicle}
                settings={settings}
                initialTab={toolsTab}
                onUpdateSettings={handleUpdateSettings}
                onAddTaxExpense={(data) =>
                  handleSaveExpense({
                    ...data,
                    category: 'tax',
                  })
                }
                onAddTaxReminder={handleSaveReminder}
              />
            )}

            {currentTab === 'settings' && (
              <SettingsView
                settings={settings}
                vehiclesCount={vehicles.length}
                maintenanceCount={maintenance.length}
                expensesCount={expenses.length}
                remindersCount={reminders.length}
                documentsCount={documents.length}
                onUpdateSettings={handleUpdateSettings}
                onReloadAllData={handleReloadAll}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                isFullscreen={isFullscreen}
                isStandalone={isStandalone}
                canFullscreen={canFullscreen}
                onToggleFullscreen={toggleFullscreen}
                onReplaySplash={() => {
                  triggerFeedback('startup', settings);
                  setShowSplash(true);
                }}
                onOpenSupport={() => {
                  triggerFeedback('tap', settings);
                  setIsSupportModalOpen(true);
                }}
                onNotifyToast={(title, msg, variant = 'info') => showToast(title, msg, variant)}
              />
            )}
          </>
        ) : (
          <div className="text-center py-24 space-y-4">
            <h2 className="text-xl font-bold text-ink">Гараж пуст</h2>
            <p className="text-xs text-ink-muted">Добавьте свой первый автомобиль для начала работы с АвтоПульт.</p>
            <button
              type="button"
              onClick={() => {
                setCurrentTab('garage');
              }}
              className="px-5 py-2.5 rounded-xl bg-amber-500 text-neutral-950 font-bold text-xs cursor-pointer"
            >
              + Добавить автомобиль
            </button>
          </div>
        )}
        </main>
      </div>

      {/* Quick Action Modal Component */}
      <QuickActionModals
        type={quickModal}
        isOpen={quickModal !== null}
        onClose={() => setQuickModal(null)}
        activeVehicle={activeVehicle}
        settings={settings}
        onSaveFuel={handleSaveFuel}
        onSaveExpense={handleSaveExpense}
        onSaveMaintenance={handleSaveMaintenance}
        onSaveInsurance={handleSaveInsurance}
        onUpdateMileage={(vId, newKm) => handleUpdateVehicleMileage(vId, newKm)}
        onOpenSpecific={(type) => setQuickModal(type)}
      />

      {/* Drive2.ru Integration Modal */}
      {activeVehicle && (
        <Drive2Modal
          isOpen={drive2ModalState.isOpen}
          onClose={() => setDrive2ModalState({ isOpen: false, record: null })}
          vehicle={activeVehicle}
          recordToExport={drive2ModalState.record}
          onImportRecord={handleImportDrive2Record}
          onUpdateVehicleDrive2Url={handleUpdateVehicleDrive2Url}
        />
      )}

      {/* Support Author QR Modal */}
      <SupportModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
        onDownloaded={() => {
          triggerFeedback('success', settings);
          showToast('QR-код сохранён', 'Файл autopult-support-qr.png загружен на устройство.', 'success');
        }}
      />

      {/* Floating Notification Toast */}
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      {/* Footer */}
      <footer className="border-t border-edge bg-panel safe-bottom safe-x text-center text-xs text-ink-muted transition-colors">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>«АвтоПульт» — Персональная система управления автомобилями</span>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-ink-muted">
            <span>Офлайн-режим</span>
            <span aria-hidden="true">·</span>
            <span>
              Автор: <strong className="font-semibold text-ink-2">Gas=Eelbrus</strong>
            </span>
            <span aria-hidden="true">·</span>
            <a
              href="mailto:chemicall2009@gmail.com"
              className="font-mono hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              chemicall2009@gmail.com
            </a>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                triggerFeedback('tap', settings);
                setIsSupportModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/12 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 font-semibold transition-colors cursor-pointer"
            >
              <Heart className="w-3 h-3 shrink-0" />
              <span>Поддержать автора</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
