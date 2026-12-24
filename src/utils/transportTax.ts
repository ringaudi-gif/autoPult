export interface TaxBracket {
  maxHp: number; // e.g. 100, 125, 150, 200, 250, Infinity
  label: string;
  rate: number; // руб. за 1 л.с.
}

export interface RegionTaxProfile {
  code: string;
  name: string;
  federalDistrict: string;
  evExempt: boolean; // Освобождение от налога на электромобили
  notes?: string;
  brackets: TaxBracket[];
}

const stdBrackets = (r100: number, r150: number, r200: number, r250: number, rOver: number): TaxBracket[] => [
  { maxHp: 100, label: 'до 100 л.с.', rate: r100 },
  { maxHp: 150, label: '101 – 150 л.с.', rate: r150 },
  { maxHp: 200, label: '151 – 200 л.с.', rate: r200 },
  { maxHp: 250, label: '201 – 250 л.с.', rate: r250 },
  { maxHp: Infinity, label: 'свыше 250 л.с.', rate: rOver },
];

/**
 * Актуальные региональные ставки транспортного налога РФ (руб./л.с. для легковых авто)
 * с учётом региональных коэффициентов и индексации 2025–2026 гг.
 */
export const TRANSPORT_TAX_REGIONS: RegionTaxProfile[] = [
  {
    code: '77',
    name: 'г. Москва',
    federalDistrict: 'ЦФО',
    evExempt: true,
    notes: 'Учтено поэтапное повышение ставок Москвы (14 / 31 / 35 / 50 / 75 / 150 ₽). Электромобили освобождены.',
    brackets: [
      { maxHp: 100, label: 'до 100 л.с.', rate: 14 },
      { maxHp: 125, label: '101 – 125 л.с.', rate: 31 },
      { maxHp: 150, label: '126 – 150 л.с.', rate: 35 },
      { maxHp: 200, label: '151 – 200 л.с.', rate: 50 },
      { maxHp: 250, label: '201 – 250 л.с.', rate: 75 },
      { maxHp: Infinity, label: 'свыше 250 л.с.', rate: 150 },
    ],
  },
  {
    code: '50',
    name: 'Московская область',
    federalDistrict: 'ЦФО',
    evExempt: true,
    notes: 'Ставки 2026 г. по закону МО. Электромобили освобождены от уплаты налога.',
    brackets: stdBrackets(14, 35, 50, 75, 150),
  },
  {
    code: '78',
    name: 'г. Санкт-Петербург',
    federalDistrict: 'СЗФО',
    evExempt: true,
    notes: 'Максимальные ставки СЗФО. Льгота для электромобилей (до 150 л.с. и резидентов при регистрации).',
    brackets: stdBrackets(24, 35, 50, 75, 150),
  },
  {
    code: '47',
    name: 'Ленинградская область',
    federalDistrict: 'СЗФО',
    evExempt: false,
    brackets: stdBrackets(18, 35, 50, 75, 150),
  },
  {
    code: '16',
    name: 'Республика Татарстан',
    federalDistrict: 'ПФО',
    evExempt: true,
    notes: 'Для физлиц до 100 л.с. — 10 ₽/л.с. Электромобили освобождены от налога.',
    brackets: stdBrackets(10, 35, 50, 75, 150),
  },
  {
    code: '23',
    name: 'Краснодарский край',
    federalDistrict: 'ЮФО',
    evExempt: true,
    notes: 'Льгота 100% на электромобили до 150 л.с. (в ряде случаев полная).',
    brackets: stdBrackets(12, 25, 50, 75, 150),
  },
  {
    code: '66',
    name: 'Свердловская область',
    federalDistrict: 'УФО',
    evExempt: true,
    notes: 'Отменена льгота для авто до 100 л.с. (введена ставка 10 ₽). Электромобили освобождены.',
    brackets: stdBrackets(10, 14, 33, 49.6, 99.2),
  },
  {
    code: '54',
    name: 'Новосибирская область',
    federalDistrict: 'СФО',
    evExempt: true,
    notes: 'Индексированные ставки с 2026 г. (+10.9%). Электромобили освобождены.',
    brackets: stdBrackets(11, 16.5, 33, 55, 150),
  },
  {
    code: '52',
    name: 'Нижегородская область',
    federalDistrict: 'ПФО',
    evExempt: true,
    notes: 'Для электромобилей действует скидка/освобождение 50–100%.',
    brackets: stdBrackets(22.5, 35, 50, 75, 150),
  },
  {
    code: '63',
    name: 'Самарская область',
    federalDistrict: 'ПФО',
    evExempt: false,
    brackets: stdBrackets(16, 35, 50, 75, 150),
  },
  {
    code: '61',
    name: 'Ростовская область',
    federalDistrict: 'ЮФО',
    evExempt: true,
    notes: 'Повышенные с 1 января 2026 г. ставки: 16 / 25 / 50 / 75 / 150 ₽.',
    brackets: stdBrackets(16, 25, 50, 75, 150),
  },
  {
    code: '74',
    name: 'Челябинская область',
    federalDistrict: 'УФО',
    evExempt: true,
    notes: 'Пониженные ставки до 150 л.с. и освобождение электромобилей.',
    brackets: stdBrackets(5.16, 13.4, 35, 75, 150),
  },
  {
    code: '02',
    name: 'Республика Башкортостан',
    federalDistrict: 'ПФО',
    evExempt: false,
    brackets: stdBrackets(25, 35, 50, 75, 150),
  },
  {
    code: '59',
    name: 'Пермский край',
    federalDistrict: 'ПФО',
    evExempt: true,
    brackets: stdBrackets(25, 35, 50, 75, 150),
  },
  {
    code: '24',
    name: 'Красноярский край',
    federalDistrict: 'СФО',
    evExempt: false,
    brackets: stdBrackets(5, 16, 29, 51, 102),
  },
  {
    code: '36',
    name: 'Воронежская область',
    federalDistrict: 'ЦФО',
    evExempt: false,
    brackets: stdBrackets(20, 30, 50, 75, 150),
  },
  {
    code: '34',
    name: 'Волгоградская область',
    federalDistrict: 'ЮФО',
    evExempt: false,
    brackets: stdBrackets(10, 22, 45, 75, 150),
  },
  {
    code: '72',
    name: 'Тюменская область',
    federalDistrict: 'УФО',
    evExempt: true,
    notes: 'Льгота для автомобилей до 100 л.с. (0 ₽ в ряде категорий) и электрокаров.',
    brackets: stdBrackets(0, 30, 45, 70, 150),
  },
  {
    code: '38',
    name: 'Иркутская область',
    federalDistrict: 'СФО',
    evExempt: true,
    brackets: stdBrackets(10, 17, 36, 54, 108),
  },
  {
    code: '39',
    name: 'Калининградская область',
    federalDistrict: 'СЗФО',
    evExempt: true,
    brackets: stdBrackets(2.5, 25, 45, 66, 147),
  },
  {
    code: '25',
    name: 'Приморский край',
    federalDistrict: 'ДФО',
    evExempt: true,
    notes: 'Дифференцированные ставки с учётом возраста ТС.',
    brackets: stdBrackets(10, 20, 35, 60, 150),
  },
  {
    code: '55',
    name: 'Омская область',
    federalDistrict: 'СФО',
    evExempt: false,
    brackets: stdBrackets(12, 20, 40, 65, 130),
  },
  {
    code: '64',
    name: 'Саратовская область',
    federalDistrict: 'ПФО',
    evExempt: false,
    brackets: stdBrackets(10, 28, 45, 75, 150),
  },
  {
    code: '71',
    name: 'Тульская область',
    federalDistrict: 'ЦФО',
    evExempt: true,
    brackets: stdBrackets(15, 27, 45, 75, 150),
  },
  {
    code: '76',
    name: 'Ярославская область',
    federalDistrict: 'ЦФО',
    evExempt: false,
    brackets: stdBrackets(15, 28, 47, 75, 150),
  },
  {
    code: '40',
    name: 'Калужская область',
    federalDistrict: 'ЦФО',
    evExempt: true,
    brackets: stdBrackets(15, 28, 45, 72, 148),
  },
  {
    code: '42',
    name: 'Кемеровская область — Кузбасс',
    federalDistrict: 'СФО',
    evExempt: true,
    brackets: stdBrackets(11, 20, 36, 65, 130),
  },
  {
    code: '22',
    name: 'Алтайский край',
    federalDistrict: 'СФО',
    evExempt: false,
    brackets: stdBrackets(10, 20, 37.5, 60, 150),
  },
  {
    code: '27',
    name: 'Хабаровский край',
    federalDistrict: 'ДФО',
    evExempt: false,
    brackets: stdBrackets(10, 22, 42, 70, 150),
  },
  {
    code: '26',
    name: 'Ставропольский край',
    federalDistrict: 'СКФО',
    evExempt: true,
    brackets: stdBrackets(9, 20, 38, 65, 145),
  },
  {
    code: '31',
    name: 'Белгородская область',
    federalDistrict: 'ЦФО',
    evExempt: false,
    brackets: stdBrackets(15, 25, 45, 75, 150),
  },
  {
    code: '56',
    name: 'Оренбургская область',
    federalDistrict: 'ПФО',
    evExempt: false,
    brackets: stdBrackets(5, 15, 40, 65, 150),
  },
  {
    code: '18',
    name: 'Удмуртская Республика',
    federalDistrict: 'ПФО',
    evExempt: true,
    brackets: stdBrackets(14, 29, 49, 75, 150),
  },
  {
    code: '21',
    name: 'Чувашская Республика',
    federalDistrict: 'ПФО',
    evExempt: false,
    brackets: stdBrackets(14, 27, 45, 75, 150),
  },
  {
    code: '86',
    name: 'Ханты-Мансийский АО — Югра',
    federalDistrict: 'УФО',
    evExempt: true,
    notes: 'В ХМАО действуют сниженные ставки до 150 л.с. и освобождение для первого авто до 150 л.с.',
    brackets: stdBrackets(5, 7, 30, 50, 150),
  },
  {
    code: '89',
    name: 'Ямало-Ненецкий АО',
    federalDistrict: 'УФО',
    evExempt: true,
    brackets: stdBrackets(0, 11, 27, 50, 150),
  },
  {
    code: '82',
    name: 'Республика Крым',
    federalDistrict: 'ЮФО',
    evExempt: true,
    brackets: stdBrackets(5, 7, 25, 50, 100),
  },
  {
    code: '92',
    name: 'г. Севастополь',
    federalDistrict: 'ЮФО',
    evExempt: true,
    brackets: stdBrackets(5, 7, 25, 50, 100),
  },
  {
    code: '95',
    name: 'Чеченская Республика',
    federalDistrict: 'СКФО',
    evExempt: false,
    notes: 'Минимальные региональные ставки РФ по легковым автомобилям.',
    brackets: stdBrackets(5, 7, 10, 12, 15),
  },
  {
    code: '05',
    name: 'Республика Дагестан',
    federalDistrict: 'СКФО',
    evExempt: false,
    brackets: stdBrackets(8, 12, 20, 40, 80),
  },
  {
    code: '00',
    name: 'Базовая ставка НК РФ (ст. 361)',
    federalDistrict: 'РФ',
    evExempt: false,
    notes: 'Федеральная базовая ставка без региональных повышающих коэффициентов.',
    brackets: stdBrackets(2.5, 3.5, 5, 7.5, 15),
  },
];

export interface TaxCalculationInput {
  regionCode: string;
  powerHp: number;
  monthsOwned: number;
  luxuryMultiplier: 1 | 3;
  isElectric: boolean;
  customRate?: number;
}

export interface TaxCalculationResult {
  region: RegionTaxProfile;
  bracket: TaxBracket;
  baseRate: number;
  effectiveRate: number;
  monthsOwned: number;
  monthsFactor: number;
  luxuryMultiplier: 1 | 3;
  evExemptApplied: boolean;
  annualTax: number;
  totalTax: number;
  monthlyEquivalent: number;
}

export const calculateTransportTax = (input: TaxCalculationInput): TaxCalculationResult => {
  const region =
    TRANSPORT_TAX_REGIONS.find((r) => r.code === input.regionCode) || TRANSPORT_TAX_REGIONS[0];

  const hp = Math.max(1, input.powerHp);
  const bracket =
    region.brackets.find((b) => hp <= b.maxHp) || region.brackets[region.brackets.length - 1];

  const baseRate = input.customRate !== undefined && input.customRate >= 0 ? input.customRate : bracket.rate;
  const evExemptApplied = input.isElectric && region.evExempt && input.customRate === undefined;
  const effectiveRate = evExemptApplied ? 0 : baseRate;

  const monthsOwned = Math.min(12, Math.max(1, Math.round(input.monthsOwned)));
  const monthsFactor = monthsOwned / 12;

  const annualTax = Math.round(hp * effectiveRate * input.luxuryMultiplier);
  const totalTax = Math.round(hp * effectiveRate * monthsFactor * input.luxuryMultiplier);
  const monthlyEquivalent = Math.round(totalTax / monthsOwned);

  return {
    region,
    bracket,
    baseRate,
    effectiveRate,
    monthsOwned,
    monthsFactor,
    luxuryMultiplier: input.luxuryMultiplier,
    evExemptApplied,
    annualTax,
    totalTax,
    monthlyEquivalent,
  };
};
