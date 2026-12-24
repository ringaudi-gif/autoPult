export type FuelType = 'АИ-92' | 'АИ-95' | 'АИ-98' | 'АИ-100' | 'Дизель' | 'Газ (ГБО)' | 'Электро' | 'Гибрид';

export type TransmissionType = 'АКПП' | 'МКПП' | 'Робот (DSG/DCT)' | 'Вариатор (CVT)' | 'Редуктор';

export type DriveType = 'Полный (4WD/AWD)' | 'Передний (FWD)' | 'Задний (RWD)';

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  generation: string;
  plateNumber: string;
  vin: string;
  engineType: string;
  engineDisplacement: string;
  enginePower: number; // л.с.
  transmission: TransmissionType;
  driveType: DriveType;
  fuelType: FuelType;
  tankCapacity: number; // литры или кВт·ч
  currentMileage: number; // км
  purchaseMileage: number;
  purchaseDate: string; // YYYY-MM-DD
  color: string;
  photoUrl: string;
  drive2Url?: string; // e.g. https://www.drive2.ru/r/audi/a7/610283912/
  notes?: string;
  createdAt: string;
}

export type MaintenanceCategory =
  | 'oil_change'
  | 'scheduled_to'
  | 'filters'
  | 'brakes'
  | 'suspension'
  | 'engine'
  | 'transmission'
  | 'electrics'
  | 'tires'
  | 'body'
  | 'diy'
  | 'other';

export interface PartItem {
  id: string;
  name: string;
  partNumber?: string;
  brand?: string;
  quantity: number;
  cost: number;
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  date: string;
  mileage: number;
  category: MaintenanceCategory;
  title: string;
  description?: string;
  workCost: number;
  partsCost: number;
  totalCost: number;
  serviceCenter: string;
  isDiy: boolean;
  parts: PartItem[];
  nextDueMileage?: number;
  nextDueDate?: string;
  receiptPhoto?: string;
  drive2PostUrl?: string;
  createdAt: string;
}

export type ExpenseCategory =
  | 'fuel'
  | 'maintenance'
  | 'repair'
  | 'insurance'
  | 'tax'
  | 'fines'
  | 'wash'
  | 'parking'
  | 'toll'
  | 'tuning'
  | 'other';

export interface ExpenseRecord {
  id: string;
  vehicleId: string;
  date: string;
  mileage: number;
  category: ExpenseCategory;
  title: string;
  amount: number;
  comment?: string;
  fuelDetails?: {
    fuelType: FuelType;
    volume: number; // литры
    pricePerLiter: number;
    isFullTank: boolean;
    gasStation: string;
    consumptionLPer100Km?: number;
  };
  createdAt: string;
}

export type ReminderType =
  | 'oil'
  | 'filters'
  | 'brakes'
  | 'spark_plugs'
  | 'transmission_fluid'
  | 'coolant'
  | 'osago'
  | 'kasko'
  | 'inspection'
  | 'tax'
  | 'seasonal_tires'
  | 'custom';

export interface Reminder {
  id: string;
  vehicleId: string;
  title: string;
  type: ReminderType;
  dueMileage?: number;
  dueDate?: string;
  intervalMileage?: number; // e.g. every 8000 km
  intervalMonths?: number;  // e.g. every 12 months
  lastCompletedDate?: string;
  lastCompletedMileage?: number;
  notes?: string;
  isCompleted: boolean;
  createdAt: string;
}

export type DocumentType =
  | 'sts'
  | 'pts'
  | 'osago'
  | 'kasko'
  | 'diagnostic_card'
  | 'license'
  | 'warranty'
  | 'invoice'
  | 'other';

export interface InsuranceDetails {
  policyType: 'osago' | 'kasko';
  insurer: string; // e.g. СПАО «Ингосстрах», «РЕСО-Гарантия», «АльфаСтрахование», «Т-Страхование»
  policyNumber: string; // e.g. ХХХ 0284910294
  policyCost?: number; // e.g. 11 400 ₽
  kbm?: number; // Коэффициент бонус-малус, e.g. 0.46
  franchise?: string; // e.g. "Без франшизы" or "15 000 ₽"
  driversAllowed?: 'unlimited' | 'named'; // Без ограничений / По списку
  emergencyPhone?: string; // Телефон поддержки при страховом случае
  startDate: string;
  endDate: string;
}

export interface VehicleDocument {
  id: string;
  vehicleId: string;
  type: DocumentType;
  title: string;
  docNumber: string;
  issueDate?: string;
  expiryDate?: string;
  issuer?: string;
  photoUrl?: string;
  photoUrls?: string[];
  notes?: string;
  insuranceDetails?: InsuranceDetails;
  createdAt: string;
}

export type TrafficFineStatus = 'unpaid' | 'paid' | 'appealed';

export interface TrafficFine {
  id: string;
  vehicleId: string;
  date: string; // YYYY-MM-DD (дата нарушения / постановления)
  uin: string; // УИН / № постановления (20–25 цифр)
  articleCode: string; // Статья КоАП РФ и описание
  location?: string; // Адрес / камера фиксации
  amount: number; // Полная сумма штрафа, ₽
  hasDiscount: boolean; // Доступна ли скидка 25% в течение 30 дней
  discountDeadline?: string; // Срок льготной оплаты (YYYY-MM-DD)
  dueDate?: string; // Крайний срок оплаты без просрочки (+70 дней)
  status: TrafficFineStatus;
  paidDate?: string;
  paidAmount?: number;
  photoUrl?: string; // Фото постановления / квитанции
  notes?: string;
  createdAt: string;
}

export interface AppSettings {
  currency: 'RUB' | 'USD' | 'EUR' | 'KZT' | 'BYN';
  distanceUnit: 'km' | 'mi';
  volumeUnit: 'l' | 'gal';
  consumptionUnit: 'l_per_100km' | 'mpg';
  theme: 'dark' | 'light';
  activeVehicleId: string;
  taxRegionCode?: string;
  soundEnabled?: boolean;
  hapticsEnabled?: boolean;
  notificationsEnabled?: boolean;
  swipeEnabled?: boolean;
}

export interface ConsumableItem {
  id: string;
  title: string;
  category: MaintenanceCategory;
  currentKm: number;
  targetIntervalKm: number;
  lastReplacedKm: number;
  lastReplacedDate: string;
  percentageRemaining: number;
  status: 'good' | 'warning' | 'urgent';
}
