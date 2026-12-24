import { AppSettings, FuelType, ExpenseRecord } from '../types';

export const formatCurrency = (amount: number, currency: AppSettings['currency'] = 'RUB'): string => {
  const rounded = Math.round(amount);
  const formattedNumber = new Intl.NumberFormat('ru-RU').format(rounded);
  
  switch (currency) {
    case 'RUB':
      return `${formattedNumber} ₽`;
    case 'USD':
      return `$${formattedNumber}`;
    case 'EUR':
      return `€${formattedNumber}`;
    case 'KZT':
      return `${formattedNumber} ₸`;
    case 'BYN':
      return `${formattedNumber} Br`;
    default:
      return `${formattedNumber} ₽`;
  }
};

export const formatDistance = (km: number, unit: AppSettings['distanceUnit'] = 'km'): string => {
  const formattedNumber = new Intl.NumberFormat('ru-RU').format(Math.round(km));
  return `${formattedNumber} ${unit === 'km' ? 'км' : 'миль'}`;
};

export const formatDate = (dateString: string): string => {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
};

export const formatShortDate = (dateString: string): string => {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
  } catch {
    return dateString;
  }
};

export const getDaysRemaining = (targetDate: string): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);
  const diffTime = target.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const calculateFuelConsumption = (
  expenses: ExpenseRecord[],
  vehicleId: string
): { average: number; latest: number | null } => {
  // Filter fuel records for this car with full tanks, sorted chronologically
  const fuelRecords = expenses
    .filter((e) => e.vehicleId === vehicleId && e.category === 'fuel' && e.fuelDetails)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime() || a.mileage - b.mileage);

  if (fuelRecords.length < 2) {
    return { average: 9.2, latest: null }; // sensible baseline fallback
  }

  let totalLiters = 0;
  let totalKm = 0;
  let latestCalc: number | null = null;

  for (let i = 1; i < fuelRecords.length; i++) {
    const prev = fuelRecords[i - 1];
    const curr = fuelRecords[i];
    const deltaKm = curr.mileage - prev.mileage;

    if (deltaKm > 0 && curr.fuelDetails?.isFullTank && curr.fuelDetails?.volume) {
      const consumption = (curr.fuelDetails.volume / deltaKm) * 100;
      if (consumption >= 3 && consumption <= 35) {
        totalLiters += curr.fuelDetails.volume;
        totalKm += deltaKm;
        latestCalc = Math.round(consumption * 10) / 10;
      }
    }
  }

  const average = totalKm > 0 ? Math.round((totalLiters / totalKm) * 100 * 10) / 10 : 9.2;
  return { average, latest: latestCalc };
};
