import { Vehicle, MaintenanceRecord, ExpenseRecord } from '../types';

/**
 * Formats a maintenance or expense record into a clean, ready-to-publish Drive2.ru logbook post.
 */
export const formatRecordForDrive2 = (
  vehicle: Vehicle,
  record: MaintenanceRecord
): { title: string; content: string; tags: string[] } => {
  const partsTable = record.parts && record.parts.length > 0
    ? record.parts
        .map((p, idx) => {
          const brandStr = p.brand ? `[${p.brand}] ` : '';
          const partNumStr = p.partNumber ? ` (арт. ${p.partNumber})` : '';
          const costStr = p.cost > 0 ? ` — ${p.cost.toLocaleString('ru-RU')} ₽` : '';
          return `${idx + 1}. ${brandStr}${p.name}${partNumStr}${costStr}`;
        })
        .join('\n')
    : 'Оригинальные расходные материалы';

  const title = `${record.title} на ${record.mileage.toLocaleString('ru-RU')} км`;

  const content = `Приветствую всех драйвовчан и подписчиков бортового журнала ${vehicle.make} ${vehicle.model}!

Подошло время для очередных работ по автомобилю.
Текущий пробег: ${record.mileage.toLocaleString('ru-RU')} км
Дата: ${new Date(record.date).toLocaleDateString('ru-RU')}
Место проведения: ${record.isDiy ? 'Своими руками в гараже' : record.serviceCenter || 'Профильный автосервис'}

${record.description ? `Описание работ:\n${record.description}\n` : ''}
Использованные запчасти и материалы:
${partsTable}

Стоимость работ: ${record.workCost.toLocaleString('ru-RU')} ₽
Стоимость запчастей: ${record.partsCost.toLocaleString('ru-RU')} ₽
----------------------------------------
Цена вопроса: ${record.totalCost.toLocaleString('ru-RU')} ₽
Пробег: ${record.mileage.toLocaleString('ru-RU')} км

Запись сформирована через бортовую систему «АвтоПульт».`;

  const tags = [
    `#${vehicle.make.toLowerCase()}`,
    `#${vehicle.model.toLowerCase().replace(/[\s-]/g, '')}`,
    `#бортовойжурнал`,
    `#drive2`,
    `#автопульт`,
    record.category === 'oil_change' ? '#заменамасла' : '#ремонто'
  ];

  return { title, content, tags };
};

/**
 * Intelligent parser to extract data from a pasted Drive2 logbook post or receipt.
 */
export const parseDrive2Text = (
  text: string,
  vehicleId: string
): Partial<MaintenanceRecord> => {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  
  // 1. Detect mileage: e.g. "Пробег: 48 250 км", "на 33800 км", "48250 км"
  let mileage = 0;
  const mileageMatch = text.match(/(?:пробег|пробеге|одометр|на)\s*[:\-]?\s*([0-9\s]{3,7})\s*(?:км|km)/i);
  if (mileageMatch && mileageMatch[1]) {
    mileage = parseInt(mileageMatch[1].replace(/\s/g, ''), 10) || 0;
  }

  // 2. Detect total cost: e.g. "Цена вопроса: 14 200 ₽", "Итого: 14200 руб", "14 200 р"
  let totalCost = 0;
  const costMatch = text.match(/(?:цена вопроса|итого|стоимость|бюджет)\s*[:\-]?\s*([0-9\s]{3,8})\s*(?:₽|руб|р|rub)/i);
  if (costMatch && costMatch[1]) {
    totalCost = parseInt(costMatch[1].replace(/\s/g, ''), 10) || 0;
  }

  // 3. Detect title from first non-empty line or keywords
  let title = lines[0] || 'Запись из Drive2';
  if (title.length > 70) {
    title = title.substring(0, 67) + '...';
  }

  // 4. Detect Category
  let category: MaintenanceRecord['category'] = 'other';
  const lower = text.toLowerCase();
  if (lower.includes('масло') || lower.includes('маслян')) category = 'oil_change';
  else if (lower.includes('то-') || lower.includes('то ') || lower.includes('регламент')) category = 'scheduled_to';
  else if (lower.includes('фильтр')) category = 'filters';
  else if (lower.includes('колодк') || lower.includes('диск') || lower.includes('тормоз')) category = 'brakes';
  else if (lower.includes('амортизатор') || lower.includes('рычаг') || lower.includes('подвеск')) category = 'suspension';
  else if (lower.includes('свеч') || lower.includes('грм') || lower.includes('двигател')) category = 'engine';
  else if (lower.includes('кпп') || lower.includes('dsg') || lower.includes('трансмисси')) category = 'transmission';
  else if (lower.includes('колес') || lower.includes('резин') || lower.includes('шин')) category = 'tires';

  // 5. Detect service center
  let serviceCenter = 'Своими руками';
  let isDiy = true;
  const serviceMatch = text.match(/(?:сервис|сто|делал в|мастерская)\s*[:\-]?\s*([A-Za-zА-Яа-я0-9\s"«»-]{3,40})/i);
  if (serviceMatch && serviceMatch[1]) {
    serviceCenter = serviceMatch[1].trim();
    isDiy = false;
  } else if (!lower.includes('своими руками') && !lower.includes('в гараже')) {
    serviceCenter = 'СТО';
    isDiy = false;
  }

  // 6. Extract parts lines if enumerated (e.g. "1. Масло Motul 0W-30 (арт. 109289) - 8000")
  const parts: MaintenanceRecord['parts'] = [];
  const partLines = lines.filter((l) => /^[0-9]+[.)-]/.test(l) || l.includes('арт') || l.includes('VAG') || l.includes('Motul') || l.includes('Brembo'));
  
  partLines.forEach((pLine, idx) => {
    const cleanLine = pLine.replace(/^[0-9]+[.)-]\s*/, '');
    const priceMatch = cleanLine.match(/([0-9\s]{3,7})\s*(?:₽|руб|р)/);
    const cost = priceMatch ? parseInt(priceMatch[1].replace(/\s/g, ''), 10) : 0;
    const artMatch = cleanLine.match(/(?:арт\.?|артикул|номер)\s*[:\-]?\s*([A-Za-z0-9_-]{4,15})/i);
    
    parts.push({
      id: `part-p-${idx}-${Date.now()}`,
      name: cleanLine.split('—')[0].split('-')[0].trim(),
      partNumber: artMatch ? artMatch[1] : undefined,
      quantity: 1,
      cost,
    });
  });

  const partsTotal = parts.reduce((sum, p) => sum + p.cost, 0);
  const workCost = Math.max(0, totalCost - partsTotal);

  return {
    vehicleId,
    title,
    date: new Date().toISOString().split('T')[0],
    mileage: mileage || 0,
    category,
    serviceCenter,
    isDiy,
    description: text.substring(0, 500),
    parts,
    workCost,
    partsCost: partsTotal,
    totalCost: totalCost || (workCost + partsTotal),
  };
};
