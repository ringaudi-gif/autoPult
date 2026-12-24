import React, { useState } from 'react';
import { 
  Car, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  X,
  ExternalLink
} from 'lucide-react';
import { Vehicle, FuelType, TransmissionType, DriveType, AppSettings } from '../types';
import { ConfirmModal } from './ConfirmModal';
import { MobileModal } from './MobileModal';
import { PhotoPickerField } from './PhotoPickerField';

interface GarageViewProps {
  vehicles: Vehicle[];
  activeVehicleId: string;
  settings: AppSettings;
  onSelectActiveVehicle: (id: string) => void;
  onSaveVehicle: (vehicle: Vehicle) => void;
  onDeleteVehicle: (id: string) => void;
}

const FALLBACK_CAR_IMAGE = '/src/assets/images/car_sedan_dark_1798099319588.jpg';

export const GarageView: React.FC<GarageViewProps> = ({
  vehicles,
  activeVehicleId,
  onSelectActiveVehicle,
  onSaveVehicle,
  onDeleteVehicle,
}) => {
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const handleCreateNew = () => {
    const newCar: Vehicle = {
      id: `veh-${Date.now()}`,
      make: '',
      model: '',
      year: new Date().getFullYear(),
      generation: '',
      plateNumber: '',
      vin: '',
      engineType: 'Бензин Turbo',
      engineDisplacement: '2.0 л',
      enginePower: 200,
      transmission: 'АКПП',
      driveType: 'Полный (4WD/AWD)',
      fuelType: 'АИ-95',
      tankCapacity: 60,
      currentMileage: 10000,
      purchaseMileage: 0,
      purchaseDate: new Date().toISOString().split('T')[0],
      color: 'Черный металлик',
      photoUrl: FALLBACK_CAR_IMAGE,
      notes: '',
      createdAt: new Date().toISOString(),
    };
    setEditingVehicle(newCar);
    setIsModalOpen(true);
  };

  const handleEdit = (v: Vehicle) => {
    setEditingVehicle({ ...v });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink tracking-tight">
            Гараж автомобилей
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            Управление парком ваших транспортных средств и технические паспорта
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreateNew}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs tracking-tight transition-all shadow-md shadow-amber-500/20 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Добавить автомобиль</span>
        </button>
      </div>

      {/* Vehicles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicles.map((v) => {
          const isActive = v.id === activeVehicleId;
          const imgSrc = brokenImages[v.id] || !v.photoUrl ? FALLBACK_CAR_IMAGE : v.photoUrl;

          return (
            <div
              key={v.id}
              className={`rounded-2xl border transition-all overflow-hidden flex flex-col justify-between bg-panel ${
                isActive
                  ? 'border-amber-500/60 shadow-lg shadow-amber-500/5'
                  : 'border-edge hover:border-edge-strong'
              }`}
            >
              <div>
                {/* Photo Header */}
                <div className="aspect-16/9 relative bg-neutral-900 overflow-hidden">
                  <img
                    src={imgSrc}
                    alt={`${v.make} ${v.model}`}
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (!brokenImages[v.id]) {
                        setBrokenImages((prev) => ({ ...prev, [v.id]: true }));
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />

                  {/* Active Badge / Select Button */}
                  <div className="absolute top-3 right-3">
                    {isActive ? (
                      <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-neutral-950 text-[11px] font-bold shadow-md flex items-center gap-1 whitespace-nowrap">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Основной</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectActiveVehicle(v.id)}
                        className="px-2.5 py-1 rounded-lg bg-black/70 hover:bg-black/85 text-neutral-100 text-[11px] font-medium border border-white/15 backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Выбрать
                      </button>
                    )}
                  </div>

                  {/* License Plate & Drive2 badge on image */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-black/75 border border-white/15 text-neutral-100 font-mono text-xs font-bold tracking-wider truncate">
                      {v.plateNumber || 'БЕЗ НОМЕРА'}
                    </span>

                    {v.drive2Url && (
                      <a
                        href={v.drive2Url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-0.5 rounded bg-red-600/90 hover:bg-red-500 text-white text-[10px] font-bold flex items-center gap-1 shadow-sm transition-colors shrink-0 whitespace-nowrap"
                        title="Открыть бортовой журнал на Drive2.ru"
                      >
                        <span>D2 БЖ</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Car Details */}
                <div className="p-5 space-y-4">
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-ink truncate">
                      {v.make} {v.model}
                    </h3>
                    <p className="text-xs text-ink-muted truncate">
                      {v.generation ? `${v.generation} · ` : ''}{v.year} год выпуска
                    </p>
                  </div>

                  {/* Key specs summary */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 bg-well rounded-lg border border-edge min-w-0">
                      <span className="text-[11px] text-ink-muted block">Пробег</span>
                      <span className="font-semibold text-ink font-mono tabular-nums block truncate">
                        {v.currentMileage.toLocaleString('ru-RU')} км
                      </span>
                    </div>

                    <div className="p-2.5 bg-well rounded-lg border border-edge min-w-0">
                      <span className="text-[11px] text-ink-muted block">Двигатель</span>
                      <span className="font-semibold text-ink truncate block">
                        {v.enginePower} л.с. · {v.engineDisplacement}
                      </span>
                    </div>

                    <div className="p-2.5 bg-well rounded-lg border border-edge min-w-0">
                      <span className="text-[11px] text-ink-muted block">КПП и привод</span>
                      <span className="font-semibold text-ink truncate block">
                        {v.transmission} · {v.driveType.split(' ')[0]}
                      </span>
                    </div>

                    <div className="p-2.5 bg-well rounded-lg border border-edge min-w-0">
                      <span className="text-[11px] text-ink-muted block">Топливо и бак</span>
                      <span className="font-semibold text-ink truncate block">
                        {v.fuelType} · {v.tankCapacity} л
                      </span>
                    </div>
                  </div>

                  {v.vin && (
                    <div className="text-[11px] font-mono text-ink-muted bg-well p-2 rounded-lg border border-edge truncate">
                      VIN: <span className="text-ink-2">{v.vin}</span>
                    </div>
                  )}

                  {v.notes && (
                    <p className="text-xs text-ink-muted italic line-clamp-2">
                      «{v.notes}»
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 border-t border-edge bg-well/60 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(v)}
                  className="flex items-center gap-1.5 text-xs text-ink-2 hover:text-amber-600 dark:hover:text-amber-400 font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Паспорт / Редактировать</span>
                </button>

                {vehicles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(v)}
                    className="p-1.5 text-ink-muted hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                    title="Удалить автомобиль"
                    aria-label="Удалить автомобиль"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Vehicle Edit/Add Modal */}
      {isModalOpen && editingVehicle && (
        <VehicleModal
          vehicle={editingVehicle}
          onClose={() => setIsModalOpen(false)}
          onSave={(saved) => {
            onSaveVehicle(saved);
            setIsModalOpen(false);
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Удалить автомобиль из гаража?"
        description={
          deleteTarget
            ? `Автомобиль «${deleteTarget.make} ${deleteTarget.model}» будет удалён из списка активных машин.`
            : ''
        }
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteVehicle(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

// Modal for editing technical passport of car
const VehicleModal: React.FC<{
  vehicle: Vehicle;
  onClose: () => void;
  onSave: (v: Vehicle) => void;
}> = ({ vehicle, onClose, onSave }) => {
  const [formData, setFormData] = useState<Vehicle>({ ...vehicle });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const predefinedImages = [
    { label: 'Седан (Audi / BMW / Mercedes)', url: '/src/assets/images/car_sedan_dark_1798099319588.jpg' },
    { label: 'Кроссовер (Lexus / Mazda / Toyota)', url: '/src/assets/images/car_suv_blue_1798099322023.jpg' },
    { label: 'Спорткупе (Aston Martin / BMW M)', url: '/src/assets/images/car_coupe_white_1798099322519.jpg' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.make.trim() || !formData.model.trim()) {
      setErrorMsg('Пожалуйста, укажите марку и модель автомобиля.');
      return;
    }
    setErrorMsg(null);
    onSave({
      ...formData,
      make: formData.make.trim(),
      model: formData.model.trim(),
    });
  };

  return (
    <MobileModal isOpen={true} onClose={onClose} maxWidthClass="max-w-2xl">
        {/* Header */}
        <div
          data-modal-drag-zone="true"
          className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-edge shrink-0 bg-panel"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Car className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <h2 className="text-base font-bold text-ink truncate">
              {formData.make ? `Паспорт: ${formData.make} ${formData.model}` : 'Новый автомобиль в гараже'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-ink-muted hover:text-ink transition-colors cursor-pointer shrink-0"
            aria-label="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto modal-scroll-area space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* Main Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1">Марка *</label>
              <input
                type="text"
                placeholder="Audi, BMW, Mazda, Geely..."
                value={formData.make}
                onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1">Модель *</label>
              <input
                type="text"
                placeholder="A7, M340i, CX-5, Monjaro..."
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1">Год выпуска</label>
              <input
                type="number"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono"
                min={1970}
                max={2030}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1">Поколение / Кузов</label>
              <input
                type="text"
                placeholder="C8, G20, KF, W213..."
                value={formData.generation}
                onChange={(e) => setFormData({ ...formData, generation: e.target.value })}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1">Госномер</label>
              <input
                type="text"
                placeholder="А 777 АА 777"
                value={formData.plateNumber}
                onChange={(e) => setFormData({ ...formData, plateNumber: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-2 mb-1">Цвет кузова</label>
              <input
                type="text"
                placeholder="Серый металлик, синий..."
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-2 mb-1">VIN-номер (17 знаков)</label>
            <input
              type="text"
              placeholder="WAUZZZF28NA019482"
              value={formData.vin}
              onChange={(e) => setFormData({ ...formData, vin: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono tracking-wider uppercase"
              maxLength={17}
            />
          </div>

          {/* Powertrain & Transmission */}
          <div className="p-4 bg-well rounded-xl border border-edge space-y-3">
            <span className="text-xs font-semibold text-ink block">
              Технические характеристики силовой установки
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-ink-muted mb-1">Тип двигателя</label>
                <input
                  type="text"
                  placeholder="Бензин Turbo, Дизель..."
                  value={formData.engineType}
                  onChange={(e) => setFormData({ ...formData, engineType: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-ink-muted mb-1">Объём двигателя</label>
                <input
                  type="text"
                  placeholder="3.0 л, 2.5 л, 1.5 л"
                  value={formData.engineDisplacement}
                  onChange={(e) => setFormData({ ...formData, engineDisplacement: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-ink-muted mb-1">Мощность (л.с.)</label>
                <input
                  type="number"
                  value={formData.enginePower}
                  onChange={(e) => setFormData({ ...formData, enginePower: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs font-mono"
                  min={10}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-ink-muted mb-1">Коробка передач</label>
                <select
                  value={formData.transmission}
                  onChange={(e) => setFormData({ ...formData, transmission: e.target.value as TransmissionType })}
                  className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs"
                >
                  <option value="АКПП">АКПП (Гидроавтомат)</option>
                  <option value="Робот (DSG/DCT)">Робот (DSG/DCT)</option>
                  <option value="Вариатор (CVT)">Вариатор (CVT)</option>
                  <option value="МКПП">Механика (МКПП)</option>
                  <option value="Редуктор">Редуктор (Электро)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-ink-muted mb-1">Привод</label>
                <select
                  value={formData.driveType}
                  onChange={(e) => setFormData({ ...formData, driveType: e.target.value as DriveType })}
                  className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs"
                >
                  <option value="Полный (4WD/AWD)">Полный привод (4WD/AWD)</option>
                  <option value="Передний (FWD)">Передний привод (FWD)</option>
                  <option value="Задний (RWD)">Задний привод (RWD)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-ink-muted mb-1">Основное топливо</label>
                <select
                  value={formData.fuelType}
                  onChange={(e) => setFormData({ ...formData, fuelType: e.target.value as FuelType })}
                  className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs"
                >
                  <option value="АИ-95">АИ-95</option>
                  <option value="АИ-98">АИ-98</option>
                  <option value="АИ-100">АИ-100</option>
                  <option value="АИ-92">АИ-92</option>
                  <option value="Дизель">Дизель</option>
                  <option value="Газ (ГБО)">Газ (ГБО)</option>
                  <option value="Электро">Электро</option>
                  <option value="Гибрид">Гибрид</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-ink-muted mb-1">Объём бака (л / кВт·ч)</label>
                <input
                  type="number"
                  value={formData.tankCapacity}
                  onChange={(e) => setFormData({ ...formData, tankCapacity: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs font-mono"
                  min={1}
                />
              </div>

              <div>
                <label className="block text-[11px] text-ink-muted mb-1">Текущий пробег (км)</label>
                <input
                  type="number"
                  value={formData.currentMileage}
                  onChange={(e) => setFormData({ ...formData, currentMileage: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs font-mono"
                  min={0}
                />
              </div>

              <div>
                <label className="block text-[11px] text-ink-muted mb-1">Дата покупки</label>
                <input
                  type="date"
                  value={formData.purchaseDate}
                  onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-panel border border-edge-strong rounded-lg text-ink text-xs"
                />
              </div>
            </div>
          </div>

          {/* Vehicle Visual Showcase Photo */}
          <div className="space-y-2.5">
            <PhotoPickerField
              label="Фотография автомобиля"
              value={formData.photoUrl}
              onChange={(val) => setFormData({ ...formData, photoUrl: val })}
              aspectClass="aspect-16/9"
              allowUrlInput={true}
              urlPlaceholder="https://... или ссылка на фото"
              helperText="Выберите фото машины из галереи телефона или снимите на камеру"
            />

            <div>
              <span className="text-[11px] text-ink-muted block mb-1.5">Быстрые демонстрационные фото:</span>
              <div className="grid grid-cols-3 gap-2">
                {predefinedImages.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setFormData({ ...formData, photoUrl: img.url })}
                    className={`p-1 rounded-xl border text-left transition-all cursor-pointer min-w-0 ${
                      formData.photoUrl === img.url
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-edge-strong bg-well hover:bg-control'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full aspect-16/9 object-cover rounded-lg mb-1" />
                    <span className="text-[10px] text-ink-2 block truncate text-center">{img.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-2 mb-1">
              Ссылка на бортовой журнал Drive2.ru
            </label>
            <input
              type="url"
              placeholder="https://www.drive2.ru/r/audi/a7/610283918290/"
              value={formData.drive2Url || ''}
              onChange={(e) => setFormData({ ...formData, drive2Url: e.target.value })}
              className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs font-mono focus:ring-1 focus:ring-red-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-2 mb-1">Заметки и особенности</label>
            <textarea
              rows={2}
              placeholder="Комплектация, история покупки, доп. оборудование..."
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 bg-control border border-edge-strong rounded-xl text-ink text-xs focus:ring-1 focus:ring-amber-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-edge">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-colors shadow-md shadow-amber-500/20 cursor-pointer"
            >
              Сохранить паспорт
            </button>
          </div>
        </form>
    </MobileModal>
  );
};
