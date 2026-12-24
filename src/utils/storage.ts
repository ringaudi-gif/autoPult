import { Vehicle, MaintenanceRecord, ExpenseRecord, Reminder, VehicleDocument, TrafficFine, AppSettings } from '../types';

const STORAGE_KEYS = {
  VEHICLES: 'autopult_vehicles',
  MAINTENANCE: 'autopult_maintenance',
  EXPENSES: 'autopult_expenses',
  REMINDERS: 'autopult_reminders',
  DOCUMENTS: 'autopult_documents',
  FINES: 'autopult_fines',
  SETTINGS: 'autopult_settings',
};

// Initial realistic demo vehicles
const DEFAULT_VEHICLES: Vehicle[] = [
  {
    id: 'veh-audi-a7',
    make: 'Audi',
    model: 'A7 Sportback 55 TFSI',
    year: 2022,
    generation: 'C8 (4K)',
    plateNumber: 'А 777 АА 777',
    vin: 'WAUZZZF28NA019482',
    engineType: 'Бензин V6 Turbo (EA839)',
    engineDisplacement: '3.0 л',
    enginePower: 340,
    transmission: 'Робот (DSG/DCT)',
    driveType: 'Полный (4WD/AWD)',
    fuelType: 'АИ-100',
    tankCapacity: 73,
    currentMileage: 48250,
    purchaseMileage: 18400,
    purchaseDate: '2023-05-12',
    color: 'Daytona Gray Pearl',
    photoUrl: '/src/assets/images/car_sedan_dark_1798099319588.jpg',
    drive2Url: 'https://www.drive2.ru/r/audi/a7/610283918290/',
    notes: 'Куплен у официального дилера. Обслуживание строго каждые 7 500 – 8 000 км.',
    createdAt: '2023-05-12T10:00:00Z',
  },
  {
    id: 'veh-mazda-cx5',
    make: 'Mazda',
    model: 'CX-5 2.5 AWD Supreme',
    year: 2023,
    generation: 'KF Рестайлинг II',
    plateNumber: 'М 248 ОВ 199',
    vin: 'JMZKF4W7A00349182',
    engineType: 'Бензин Skyactiv-G',
    engineDisplacement: '2.5 л',
    enginePower: 194,
    transmission: 'АКПП',
    driveType: 'Полный (4WD/AWD)',
    fuelType: 'АИ-95',
    tankCapacity: 58,
    currentMileage: 33822,
    purchaseMileage: 0,
    purchaseDate: '2023-08-20',
    color: 'Deep Crystal Blue',
    photoUrl: '/src/assets/images/car_suv_blue_1798099322023.jpg',
    drive2Url: 'https://www.drive2.ru/r/mazda/cx_5/582910481920/',
    notes: 'Семейный кроссовер для города и загородных поездок. Бережная эксплуатация.',
    createdAt: '2023-08-20T12:00:00Z',
  },
  {
    id: 'veh-bmw-m4',
    make: 'BMW',
    model: 'M4 Competition Coupé',
    year: 2023,
    generation: 'G82',
    plateNumber: 'К 004 МР 799',
    vin: 'WBS33AZ090FP81903',
    engineType: 'Бензин 3.0 Bi-Turbo (S58)',
    engineDisplacement: '3.0 л',
    enginePower: 510,
    transmission: 'АКПП',
    driveType: 'Задний (RWD)',
    fuelType: 'АИ-100',
    tankCapacity: 59,
    currentMileage: 16740,
    purchaseMileage: 5200,
    purchaseDate: '2024-03-10',
    color: 'Alpine White',
    photoUrl: '/src/assets/images/car_coupe_white_1798099322519.jpg',
    drive2Url: 'https://www.drive2.ru/r/bmw/m4/691028491029/',
    notes: 'Автомобиль выходного дня. Керамические тормоза, карбоновый обвес.',
    createdAt: '2024-03-10T14:30:00Z',
  },
];

const DEFAULT_MAINTENANCE: MaintenanceRecord[] = [
  {
    id: 'maint-1',
    vehicleId: 'veh-audi-a7',
    date: '2026-11-20',
    mileage: 46800,
    category: 'oil_change',
    title: 'Межсервисная замена моторного масла и фильтра',
    description: 'Плановая замена масла с промывкой масляного контура. Проверка ходовой части.',
    workCost: 2800,
    partsCost: 11400,
    totalCost: 14200,
    serviceCenter: 'Apex European Auto / СТО',
    isDiy: false,
    parts: [
      { id: 'p1', name: 'Масло моторное Motul 8100 X-clean+ 0W-30 (8 л)', partNumber: '109289', brand: 'Motul', quantity: 8, cost: 9600 },
      { id: 'p2', name: 'Масляный фильтр VAG', partNumber: '06M198405F', brand: 'VAG', quantity: 1, cost: 1800 },
    ],
    nextDueMileage: 54500,
    nextDueDate: '2027-05-20',
    createdAt: '2026-11-20T14:00:00Z',
  },
  {
    id: 'maint-2',
    vehicleId: 'veh-audi-a7',
    date: '2026-09-15',
    mileage: 44200,
    category: 'brakes',
    title: 'Замена тормозных колодок и тормозной жидкости',
    description: 'Передние и задние колодки, аппаратная замена DOT 4 LV под давлением.',
    workCost: 6500,
    partsCost: 24800,
    totalCost: 31300,
    serviceCenter: 'VAG Motorsport Service',
    isDiy: false,
    parts: [
      { id: 'p3', name: 'Тормозные колодки передние керамические', partNumber: 'P85165X', brand: 'Brembo', quantity: 1, cost: 16400 },
      { id: 'p4', name: 'Тормозные колодки задние', partNumber: 'P85170', brand: 'Brembo', quantity: 1, cost: 6800 },
      { id: 'p5', name: 'Тормозная жидкость DOT 4 Low Viscosity (1 л)', partNumber: 'B000750M3', brand: 'VAG', quantity: 1, cost: 1600 },
    ],
    nextDueMileage: 84000,
    nextDueDate: '2028-09-15',
    createdAt: '2026-09-15T11:00:00Z',
  },
  {
    id: 'maint-3',
    vehicleId: 'veh-audi-a7',
    date: '2026-04-10',
    mileage: 39500,
    category: 'filters',
    title: 'Замена воздушного и салонного фильтра',
    description: 'Угольный антиаллергенный салонный фильтр + продувка воздухозаборника.',
    workCost: 1200,
    partsCost: 4900,
    totalCost: 6100,
    serviceCenter: 'Своими руками',
    isDiy: true,
    parts: [
      { id: 'p6', name: 'Фильтр воздушный двигателя', partNumber: '4K0133844A', brand: 'Mann-Filter', quantity: 1, cost: 2600 },
      { id: 'p7', name: 'Фильтр салонный биофункциональный', partNumber: 'FP31003', brand: 'Mann-Filter', quantity: 1, cost: 2300 },
    ],
    nextDueMileage: 55000,
    nextDueDate: '2027-04-10',
    createdAt: '2026-04-10T16:00:00Z',
  },
  {
    id: 'maint-4',
    vehicleId: 'veh-mazda-cx5',
    date: '2026-10-05',
    mileage: 30000,
    category: 'scheduled_to',
    title: 'Плановое ТО-2 (30 000 км)',
    description: 'Полный комплекс регламентных работ, компьютерная диагностика, замена масла и свечей.',
    workCost: 7500,
    partsCost: 19500,
    totalCost: 27000,
    serviceCenter: 'Официальный дилер Mazda',
    isDiy: false,
    parts: [
      { id: 'p8', name: 'Масло моторное Mazda Supra-X 0W-20 (5 л)', partNumber: '830077986', brand: 'Mazda', quantity: 1, cost: 7800 },
      { id: 'p9', name: 'Комплект фильтров ТО', partNumber: 'KT-CX5-30', brand: 'OEM Mazda', quantity: 1, cost: 4900 },
      { id: 'p10', name: 'Свечи зажигания иридиевые (4 шт)', partNumber: 'PE5R18110', brand: 'NGK / Mazda', quantity: 4, cost: 6800 },
    ],
    nextDueMileage: 40000,
    nextDueDate: '2027-10-05',
    createdAt: '2026-10-05T12:00:00Z',
  },
];

const DEFAULT_EXPENSES: ExpenseRecord[] = [
  {
    id: 'exp-1',
    vehicleId: 'veh-audi-a7',
    date: '2026-12-22',
    mileage: 48250,
    category: 'fuel',
    title: 'Заправка АИ-100 полный бак',
    amount: 4560,
    comment: 'Лукойл на Новорижском шоссе',
    fuelDetails: {
      fuelType: 'АИ-100',
      volume: 60.8,
      pricePerLiter: 75.0,
      isFullTank: true,
      gasStation: 'Лукойл',
      consumptionLPer100Km: 10.4,
    },
    createdAt: '2026-12-22T08:30:00Z',
  },
  {
    id: 'exp-2',
    vehicleId: 'veh-audi-a7',
    date: '2026-12-14',
    mileage: 47665,
    category: 'wash',
    title: 'Детейлинг 3-фазная мойка + воск',
    amount: 3200,
    comment: 'Koch Chemie детейлинг-центр',
    createdAt: '2026-12-14T15:20:00Z',
  },
  {
    id: 'exp-3',
    vehicleId: 'veh-audi-a7',
    date: '2026-12-08',
    mileage: 47400,
    category: 'fuel',
    title: 'Заправка АИ-100 полный бак',
    amount: 4200,
    comment: 'Газпромнефть G-Drive 100',
    fuelDetails: {
      fuelType: 'АИ-100',
      volume: 56.0,
      pricePerLiter: 75.0,
      isFullTank: true,
      gasStation: 'Газпромнефть',
      consumptionLPer100Km: 10.2,
    },
    createdAt: '2026-12-08T18:10:00Z',
  },
  {
    id: 'exp-4',
    vehicleId: 'veh-audi-a7',
    date: '2026-11-20',
    mileage: 46800,
    category: 'maintenance',
    title: 'Межсервисная замена моторного масла и фильтра',
    amount: 14200,
    comment: 'Apex European Auto',
    createdAt: '2026-11-20T14:00:00Z',
  },
  {
    id: 'exp-5',
    vehicleId: 'veh-audi-a7',
    date: '2026-11-12',
    mileage: 46500,
    category: 'parking',
    title: 'Городская парковка (центр)',
    amount: 1200,
    comment: 'Парковка на Тверской',
    createdAt: '2026-11-12T19:00:00Z',
  },
  {
    id: 'exp-6',
    vehicleId: 'veh-audi-a7',
    date: '2026-10-18',
    mileage: 45700,
    category: 'insurance',
    title: 'Полис КАСКО (продление)',
    amount: 118000,
    comment: 'Ингосстрах Премиум без франшизы',
    createdAt: '2026-10-18T10:00:00Z',
  },
  {
    id: 'exp-7',
    vehicleId: 'veh-audi-a7',
    date: '2026-10-18',
    mileage: 45700,
    category: 'insurance',
    title: 'Полис ОСАГО',
    amount: 11400,
    comment: 'ОСАГО электронный полис',
    createdAt: '2026-10-18T10:15:00Z',
  },
  {
    id: 'exp-8',
    vehicleId: 'veh-audi-a7',
    date: '2026-09-15',
    mileage: 44200,
    category: 'repair',
    title: 'Замена передних и задних колодок Brembo',
    amount: 31300,
    comment: 'Включая тормозную жидкость VAG DOT 4 LV',
    createdAt: '2026-09-15T11:00:00Z',
  },
  {
    id: 'exp-9',
    vehicleId: 'veh-audi-a7',
    date: '2026-11-28',
    mileage: 47100,
    category: 'tax',
    title: 'Транспортный налог (за 2025 год)',
    amount: 51000,
    comment: '340 л.с. х 150 руб = 51 000 руб',
    createdAt: '2026-11-28T09:00:00Z',
  },
];

const DEFAULT_REMINDERS: Reminder[] = [
  {
    id: 'rem-1',
    vehicleId: 'veh-audi-a7',
    title: 'Замена моторного масла и фильтра',
    type: 'oil',
    dueMileage: 54500,
    dueDate: '2027-05-20',
    intervalMileage: 7700,
    intervalMonths: 6,
    lastCompletedDate: '2026-11-20',
    lastCompletedMileage: 46800,
    notes: 'Motul X-clean+ 0W-30 (допуск VAG 504.00/507.00)',
    isCompleted: false,
    createdAt: '2026-11-20T14:05:00Z',
  },
  {
    id: 'rem-2',
    vehicleId: 'veh-audi-a7',
    title: 'Плановое ТО-3 (Комплексный осмотр подвески)',
    type: 'custom',
    dueMileage: 50000,
    dueDate: '2027-02-15',
    notes: 'Диагностика пневмобаллонов и сайлентблоков передних рычагов',
    isCompleted: false,
    createdAt: '2026-10-01T12:00:00Z',
  },
  {
    id: 'rem-3',
    vehicleId: 'veh-audi-a7',
    title: 'Продление полиса ОСАГО (Ингосстрах)',
    type: 'osago',
    dueDate: '2027-10-17',
    notes: 'Полис ХХХ 0284910294. Проверить сохранение КБМ 0.46 (скидка 54%)',
    isCompleted: false,
    createdAt: '2026-10-18T10:30:00Z',
  },
  {
    id: 'rem-3b',
    vehicleId: 'veh-audi-a7',
    title: 'Продление полиса КАСКО Премиум',
    type: 'kasko',
    dueDate: '2027-10-17',
    notes: 'Полис KSK-990-28192. Ущерб + Угон без франшизы, ремонт у дилера',
    isCompleted: false,
    createdAt: '2026-10-18T10:35:00Z',
  },
  {
    id: 'rem-4',
    vehicleId: 'veh-audi-a7',
    title: 'Сезонный шиномонтаж (на лето)',
    type: 'seasonal_tires',
    dueDate: '2027-04-15',
    notes: 'Комплект R21 Pirelli P Zero на кованых дисках',
    isCompleted: false,
    createdAt: '2026-11-01T10:00:00Z',
  },
];

const DEFAULT_DOCUMENTS: VehicleDocument[] = [
  {
    id: 'doc-1',
    vehicleId: 'veh-audi-a7',
    type: 'sts',
    title: 'Свидетельство о регистрации (СТС)',
    docNumber: '99 44 819201',
    issueDate: '2023-05-15',
    issuer: '1 ОЭР МРЭО ГИБДД ГУ МВД по г. Москве',
    notes: 'Оригинал в бардачке, копия в паспорте водителя',
    createdAt: '2023-05-15T10:00:00Z',
  },
  {
    id: 'doc-2',
    vehicleId: 'veh-audi-a7',
    type: 'osago',
    title: 'Страховой полис ОСАГО',
    docNumber: 'ХХХ 0284910294',
    issueDate: '2026-10-18',
    expiryDate: '2027-10-17',
    issuer: 'СПАО «Ингосстрах»',
    notes: 'Электронный полис (е-ОСАГО). Без ограничений по водителям. КБМ 0.46.',
    insuranceDetails: {
      policyType: 'osago',
      insurer: 'СПАО «Ингосстрах»',
      policyNumber: 'ХХХ 0284910294',
      policyCost: 11400,
      kbm: 0.46,
      driversAllowed: 'unlimited',
      emergencyPhone: '8 (800) 100-77-55',
      startDate: '2026-10-18',
      endDate: '2027-10-17',
    },
    createdAt: '2026-10-18T10:00:00Z',
  },
  {
    id: 'doc-3',
    vehicleId: 'veh-audi-a7',
    type: 'kasko',
    title: 'Полис КАСКО Премиум',
    docNumber: 'KSK-990-28192',
    issueDate: '2026-10-18',
    expiryDate: '2027-10-17',
    issuer: 'СПАО «Ингосстрах»',
    notes: 'Полное покрытие: ущерб, тоталь, угон, эвакуация 24/7, ремонт у официального дилера.',
    insuranceDetails: {
      policyType: 'kasko',
      insurer: 'СПАО «Ингосстрах»',
      policyNumber: 'KSK-990-28192',
      policyCost: 118000,
      franchise: 'Без франшизы',
      driversAllowed: 'named',
      emergencyPhone: '8 (800) 100-77-55',
      startDate: '2026-10-18',
      endDate: '2027-10-17',
    },
    createdAt: '2026-10-18T10:00:00Z',
  },
  {
    id: 'doc-4',
    vehicleId: 'veh-audi-a7',
    type: 'diagnostic_card',
    title: 'Диагностическая карта (Техосмотр)',
    docNumber: 'ЕАИСТО 2026-88192-1',
    issueDate: '2025-05-10',
    expiryDate: '2027-05-09',
    issuer: 'ПТО «АвтоСтандарт»',
    notes: 'Действует до мая 2027 года',
    createdAt: '2025-05-10T12:00:00Z',
  },
];

const DEFAULT_FINES: TrafficFine[] = (() => {
  const now = new Date();
  const recent = new Date(now);
  recent.setDate(now.getDate() - 6);
  const recentIso = recent.toISOString().split('T')[0];

  const discountEnd = new Date(recent);
  discountEnd.setDate(recent.getDate() + 30);
  const discountIso = discountEnd.toISOString().split('T')[0];

  const due = new Date(recent);
  due.setDate(recent.getDate() + 70);
  const dueIso = due.toISOString().split('T')[0];

  return [
    {
      id: 'fine-1',
      vehicleId: 'veh-audi-a7',
      date: recentIso,
      uin: '18810177260415829104',
      articleCode: '12.9 ч.2 — Превышение скорости на 20–40 км/ч',
      location: 'г. Москва, ТТК внутреннее, камера № 418',
      amount: 750,
      hasDiscount: true,
      discountDeadline: discountIso,
      dueDate: dueIso,
      status: 'unpaid',
      notes: 'Фиксация камерой 84 км/ч при ограничении 60 км/ч. Действует скидка 25% в течение 30 дней.',
      createdAt: `${recentIso}T14:20:00Z`,
    },
    {
      id: 'fine-2',
      vehicleId: 'veh-audi-a7',
      date: '2025-11-18',
      uin: '18810177251118492017',
      articleCode: '12.16 ч.1 — Несоблюдение требований разметки',
      location: 'г. Москва, Ленинградский проспект, д. 39',
      amount: 750,
      hasDiscount: true,
      discountDeadline: '2025-12-18',
      dueDate: '2026-01-27',
      status: 'paid',
      paidDate: '2025-11-21',
      paidAmount: 562.5,
      notes: 'Оплачено через Госуслуги со скидкой.',
      createdAt: '2025-11-18T09:15:00Z',
    },
  ];
})();

const DEFAULT_SETTINGS: AppSettings = {
  currency: 'RUB',
  distanceUnit: 'km',
  volumeUnit: 'l',
  consumptionUnit: 'l_per_100km',
  theme: 'dark',
  activeVehicleId: 'veh-audi-a7',
  taxRegionCode: '77',
  soundEnabled: true,
  hapticsEnabled: true,
  notificationsEnabled: true,
  swipeEnabled: true,
};

// Storage helper class
export class AutoPultStorage {
  static getVehicles(): Vehicle[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.VEHICLES);
      return data ? JSON.parse(data) : DEFAULT_VEHICLES;
    } catch {
      return DEFAULT_VEHICLES;
    }
  }

  static saveVehicles(vehicles: Vehicle[]): void {
    localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(vehicles));
  }

  static getMaintenance(): MaintenanceRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MAINTENANCE);
      return data ? JSON.parse(data) : DEFAULT_MAINTENANCE;
    } catch {
      return DEFAULT_MAINTENANCE;
    }
  }

  static saveMaintenance(records: MaintenanceRecord[]): void {
    localStorage.setItem(STORAGE_KEYS.MAINTENANCE, JSON.stringify(records));
  }

  static getExpenses(): ExpenseRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EXPENSES);
      return data ? JSON.parse(data) : DEFAULT_EXPENSES;
    } catch {
      return DEFAULT_EXPENSES;
    }
  }

  static saveExpenses(expenses: ExpenseRecord[]): void {
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  }

  static getReminders(): Reminder[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.REMINDERS);
      return data ? JSON.parse(data) : DEFAULT_REMINDERS;
    } catch {
      return DEFAULT_REMINDERS;
    }
  }

  static saveReminders(reminders: Reminder[]): void {
    localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
  }

  static getDocuments(): VehicleDocument[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
      return data ? JSON.parse(data) : DEFAULT_DOCUMENTS;
    } catch {
      return DEFAULT_DOCUMENTS;
    }
  }

  static saveDocuments(docs: VehicleDocument[]): void {
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(docs));
  }

  static getFines(): TrafficFine[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FINES);
      return data ? JSON.parse(data) : DEFAULT_FINES;
    } catch {
      return DEFAULT_FINES;
    }
  }

  static saveFines(fines: TrafficFine[]): void {
    localStorage.setItem(STORAGE_KEYS.FINES, JSON.stringify(fines));
  }

  static getSettings(): AppSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  static saveSettings(settings: AppSettings): void {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  // Export full JSON bundle
  static exportAllData(): string {
    const bundle = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      appName: 'АвтоПульт',
      vehicles: this.getVehicles(),
      maintenance: this.getMaintenance(),
      expenses: this.getExpenses(),
      reminders: this.getReminders(),
      documents: this.getDocuments(),
      fines: this.getFines(),
      settings: this.getSettings(),
    };
    return JSON.stringify(bundle, null, 2);
  }

  // Import full JSON bundle
  static importAllData(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      if (data.vehicles && Array.isArray(data.vehicles)) {
        this.saveVehicles(data.vehicles);
      }
      if (data.maintenance && Array.isArray(data.maintenance)) {
        this.saveMaintenance(data.maintenance);
      }
      if (data.expenses && Array.isArray(data.expenses)) {
        this.saveExpenses(data.expenses);
      }
      if (data.reminders && Array.isArray(data.reminders)) {
        this.saveReminders(data.reminders);
      }
      if (data.documents && Array.isArray(data.documents)) {
        this.saveDocuments(data.documents);
      }
      if (data.fines && Array.isArray(data.fines)) {
        this.saveFines(data.fines);
      }
      if (data.settings && typeof data.settings === 'object') {
        this.saveSettings(data.settings);
      }
      return true;
    } catch (e) {
      console.error('Failed to import AutoPult data:', e);
      return false;
    }
  }

  // Web Crypto AES-GCM password-based encryption for secure backups
  static async exportEncryptedBackup(password: string): Promise<string> {
    const rawData = this.exportAllData();
    const enc = new TextEncoder();
    const dataBytes = enc.encode(rawData);

    // Derive AES-GCM key from password via PBKDF2
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const passwordKey = await window.crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      'PBKDF2',
      false,
      ['deriveKey']
    );

    const aesKey = await window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations: 100000,
        hash: 'SHA-256',
      },
      passwordKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );

    const ciphertext = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      aesKey,
      dataBytes
    );

    // Return combined base64 JSON container
    const payload = {
      type: 'AUTOPULT_ENCRYPTED_BACKUP',
      salt: btoa(String.fromCharCode(...salt)),
      iv: btoa(String.fromCharCode(...iv)),
      data: btoa(String.fromCharCode(...new Uint8Array(ciphertext))),
      timestamp: new Date().toISOString(),
    };

    return JSON.stringify(payload, null, 2);
  }

  // Restore encrypted backup
  static async importEncryptedBackup(payloadJson: string, password: string): Promise<boolean> {
    try {
      const payload = JSON.parse(payloadJson);
      if (payload.type !== 'AUTOPULT_ENCRYPTED_BACKUP') {
        return false;
      }

      const salt = new Uint8Array(atob(payload.salt).split('').map(c => c.charCodeAt(0)));
      const iv = new Uint8Array(atob(payload.iv).split('').map(c => c.charCodeAt(0)));
      const ciphertext = new Uint8Array(atob(payload.data).split('').map(c => c.charCodeAt(0)));

      const enc = new TextEncoder();
      const passwordKey = await window.crypto.subtle.importKey(
        'raw',
        enc.encode(password),
        'PBKDF2',
        false,
        ['deriveKey']
      );

      const aesKey = await window.crypto.subtle.deriveKey(
        {
          name: 'PBKDF2',
          salt,
          iterations: 100000,
          hash: 'SHA-256',
        },
        passwordKey,
        { name: 'AES-GCM', length: 256 },
        false,
        ['decrypt']
      );

      const decrypted = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        aesKey,
        ciphertext
      );

      const dec = new TextDecoder();
      const plainJson = dec.decode(decrypted);
      return this.importAllData(plainJson);
    } catch (e) {
      console.error('Decryption failed:', e);
      return false;
    }
  }

  static resetToDefault(): void {
    localStorage.removeItem(STORAGE_KEYS.VEHICLES);
    localStorage.removeItem(STORAGE_KEYS.MAINTENANCE);
    localStorage.removeItem(STORAGE_KEYS.EXPENSES);
    localStorage.removeItem(STORAGE_KEYS.REMINDERS);
    localStorage.removeItem(STORAGE_KEYS.DOCUMENTS);
    localStorage.removeItem(STORAGE_KEYS.FINES);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  }
}
