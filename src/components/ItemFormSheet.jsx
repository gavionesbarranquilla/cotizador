import React, { useEffect, useState } from 'react';
import {
  Calculator,
  Check,
  ImagePlus,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { PRODUCT_CATEGORIES, getCategoryById } from '../data/catalog.js';
import { getRememberedPrice } from '../db/database.js';
import {
  computeItemMetrics,
  formatCOP,
  formatNumberCO,
  parseCOPInput
} from '../utils/formatters.js';
import { readAndOptimizeImage } from '../utils/imageHelpers.js';

const CUSTOM_UNITS = ['Unidad', 'm²', 'ml', 'Global', 'Viaje', 'kg', 'Rollo'];

function createDefaultDraft(categoryId = 'ciclon_pvc') {
  const cat = getCategoryById(categoryId);
  return {
    id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    categoryId: cat.id,
    calibre: cat.calibres[0] || '',
    mesh: cat.meshes[0] || '',
    height: cat.defaultHeight || '',
    dimension: cat.defaultDimension || '',
    unit: cat.unit || 'Unidad',
    quantity: '',
    unitPrice: '',
    customTitle: '',
    customDescription: '',
    customPhoto: '',
    extraNote: ''
  };
}

export default function ItemFormSheet({
  isOpen,
  initialItem,
  company,
  assetsMap = {},
  publicAssetsMap = {},
  onClose,
  onSave
}) {
  const [draft, setDraft] = useState(() => createDefaultDraft());
  const [remembered, setRemembered] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialItem) {
      setDraft({ ...initialItem });
    } else {
      setDraft(createDefaultDraft('ciclon_pvc'));
    }
    setErrorMsg('');
  }, [isOpen, initialItem]);

  // Smart Price Memory lookup whenever exact spec combination changes
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    getRememberedPrice(draft).then((found) => {
      if (active) setRemembered(found);
    });
    return () => {
      active = false;
    };
  }, [
    isOpen,
    draft.categoryId,
    draft.calibre,
    draft.mesh,
    draft.height,
    draft.dimension,
    draft.customTitle,
    draft.unit
  ]);

  if (!isOpen) return null;

  const cat = getCategoryById(draft.categoryId);
  const metrics = computeItemMetrics(draft);
  const resolvedPreviewPhoto =
    draft.customPhoto ||
    (cat.assetKey ? assetsMap[cat.assetKey]?.dataUrl || publicAssetsMap[cat.assetKey] : null);

  const handleSelectCategory = (nextCatId) => {
    const nextCat = getCategoryById(nextCatId);
    setDraft((prev) => ({
      ...prev,
      categoryId: nextCat.id,
      calibre: nextCat.calibres[0] || '',
      mesh: nextCat.meshes[0] || '',
      height: nextCat.defaultHeight || '',
      dimension: nextCat.defaultDimension || '',
      unit: nextCat.unit || 'Unidad',
      unitPrice: initialItem && initialItem.categoryId === nextCat.id ? prev.unitPrice : ''
    }));
    setErrorMsg('');
  };

  const handleCustomPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const optimized = await readAndOptimizeImage(file, {
        maxWidth: 640,
        maxHeight: 480,
        preserveTransparency: false
      });
      setDraft((prev) => ({ ...prev, customPhoto: optimized.dataUrl }));
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const qty = Number(draft.quantity);
    const price = Number(draft.unitPrice);

    if (cat.calcType === 'custom' && !draft.customTitle.trim()) {
      setErrorMsg('Digita el nombre o título del ítem personalizado.');
      return;
    }
    if (cat.calcType === 'cyclone') {
      const h = Number(draft.height);
      if (!Number.isFinite(h) || h <= 0) {
        setErrorMsg('Ingresa una altura válida del rollo en metros (ej. 2.00).');
        return;
      }
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      setErrorMsg('Ingresa una cantidad mayor a cero.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setErrorMsg('Ingresa el valor unitario en pesos (COP).');
      return;
    }

    onSave({
      ...draft,
      quantity: qty,
      unitPrice: Math.round(price),
      unit: cat.calcType === 'custom' ? draft.unit.trim() || 'Unidad' : cat.unit
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full max-w-lg max-h-[93vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div
          className="px-5 py-4 flex items-center justify-between border-b border-slate-200"
          style={{ backgroundColor: company.softBg }}
        >
          <div>
            <h3 className="text-base font-black text-slate-900">
              {initialItem ? 'Editar ítem cotizado' : 'Agregar producto / ítem'}
            </h3>
            <p className="text-xs font-semibold text-slate-700">
              Selecciona categoría, especificaciones y valor unitario
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-700 active:scale-95 shadow-sm"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-4 space-y-4 flex-1">
          {/* Category Selector */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-2">
              Categoría de producto (8 modelos + libre)
            </label>
            <div className="grid grid-cols-1 gap-1.5 max-h-44 overflow-y-auto pr-1 border border-slate-300 rounded-2xl p-1.5 bg-slate-50">
              {PRODUCT_CATEGORIES.map((p, idx) => {
                const active = p.id === draft.categoryId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectCategory(p.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 transition-all text-xs font-bold ${
                      active
                        ? 'shadow-sm'
                        : 'bg-white text-slate-800 hover:bg-slate-100 border border-slate-200'
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: company.primaryColor,
                            color: company.textOnPrimary
                          }
                        : undefined
                    }
                  >
                    <span className="leading-snug">
                      {p.id === 'custom' ? '★ ' : `${idx + 1}. `}
                      {p.name}
                    </span>
                    {active && <Check className="w-4 h-4 flex-shrink-0 stroke-[3]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Model Photo Status Chip */}
          {cat.calcType !== 'custom' && (
            <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-slate-50 border border-slate-300">
              <div className="w-16 h-12 rounded-xl overflow-hidden bg-white border border-slate-300 flex items-center justify-center flex-shrink-0">
                {resolvedPreviewPhoto ? (
                  <img
                    src={resolvedPreviewPhoto}
                    alt={cat.shortName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-[10px] font-bold text-slate-500 text-center px-1">
                    Ilustr. auto
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-slate-900 truncate">{cat.name}</div>
                <div className="text-[11px] font-semibold text-slate-600">
                  Unidad: <strong className="text-slate-900">{cat.unit}</strong> ·{' '}
                  {resolvedPreviewPhoto ? 'Foto modelo activa ✓' : 'Ilustración técnica activa'}
                </div>
              </div>
            </div>
          )}

          {/* Custom Item Fields */}
          {cat.calcType === 'custom' ? (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-800 mb-1">
                  Nombre / Título del ítem *
                </label>
                <input
                  type="text"
                  value={draft.customTitle}
                  onChange={(e) => setDraft({ ...draft, customTitle: e.target.value })}
                  placeholder="Ej. Servicio de flete, Postes galvanizados, Alambre de amarre"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-800 mb-1">
                  Viñetas de descripción (una por línea)
                </label>
                <textarea
                  rows={3}
                  value={draft.customDescription}
                  onChange={(e) => setDraft({ ...draft, customDescription: e.target.value })}
                  placeholder={'Especificación 1\nEspecificación 2'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-800 mb-1">Unidad</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {CUSTOM_UNITS.map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setDraft({ ...draft, unit: u })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border ${
                        draft.unit === u
                          ? 'border-transparent shadow-sm'
                          : 'bg-white border-slate-300 text-slate-700'
                      }`}
                      style={
                        draft.unit === u
                          ? {
                              backgroundColor: company.primaryColor,
                              color: company.textOnPrimary
                            }
                          : undefined
                      }
                    >
                      {u}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={draft.unit}
                  onChange={(e) => setDraft({ ...draft, unit: e.target.value })}
                  placeholder="Unidad personalizada"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-900"
                />
              </div>

              {/* Optional photo for custom item */}
              <div>
                <label className="block text-xs font-extrabold text-slate-800 mb-1">
                  Foto opcional del ítem
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-400 bg-slate-50 text-xs font-extrabold text-slate-800 cursor-pointer active:scale-95">
                    <ImagePlus className="w-4 h-4" />
                    {draft.customPhoto ? 'Cambiar foto' : 'Subir foto'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCustomPhotoUpload}
                      className="hidden"
                    />
                  </label>
                  {draft.customPhoto && (
                    <>
                      <img
                        src={draft.customPhoto}
                        alt="Ítem"
                        className="w-12 h-9 rounded-lg object-cover border border-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() => setDraft({ ...draft, customPhoto: '' })}
                        className="text-red-600 p-2 rounded-lg hover:bg-red-50"
                        aria-label="Quitar foto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Catalog Product Specs */
            <div className="space-y-3.5">
              {/* Calibre */}
              <div>
                <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
                  Calibre
                </label>
                <div className="flex flex-wrap gap-2">
                  {cat.calibres.map((cal) => {
                    const active = draft.calibre === cal;
                    return (
                      <button
                        key={cal}
                        type="button"
                        onClick={() => setDraft({ ...draft, calibre: cal })}
                        className={`min-w-[58px] min-h-[40px] px-3 py-2 rounded-xl text-xs font-extrabold border transition-all tabular-nums ${
                          active
                            ? 'border-transparent shadow-sm scale-[1.02]'
                            : 'bg-white border-slate-300 text-slate-800'
                        }`}
                        style={
                          active
                            ? {
                                backgroundColor: company.primaryColor,
                                color: company.textOnPrimary
                              }
                            : undefined
                        }
                      >
                        Cal. {cal}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ojo / Hueco */}
              <div>
                <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
                  {cat.meshLabel}
                </label>
                <div className="flex flex-wrap gap-2">
                  {cat.meshes.map((m) => {
                    const active = draft.mesh === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDraft({ ...draft, mesh: m })}
                        className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all tabular-nums ${
                          active
                            ? 'border-transparent shadow-sm scale-[1.02]'
                            : 'bg-white border-slate-300 text-slate-800'
                        }`}
                        style={
                          active
                            ? {
                                backgroundColor: company.primaryColor,
                                color: company.textOnPrimary
                              }
                            : undefined
                        }
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cyclone height field */}
              {cat.calcType === 'cyclone' && (
                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1">
                    Altura del rollo (metros lineales) *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.05"
                      min="0.1"
                      inputMode="decimal"
                      value={draft.height}
                      onChange={(e) => setDraft({ ...draft, height: e.target.value })}
                      placeholder="Ej. 2.00"
                      className="flex-1 min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-extrabold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <div className="flex gap-1">
                      {['1.50', '2.00', '2.50', '3.00'].map((hPreset) => (
                        <button
                          key={hPreset}
                          type="button"
                          onClick={() => setDraft({ ...draft, height: hPreset })}
                          className={`min-h-[42px] px-2.5 py-2 rounded-xl text-[11px] font-extrabold border tabular-nums ${
                            String(draft.height) === hPreset
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-slate-100 text-slate-800 border-slate-300'
                          }`}
                        >
                          {hPreset}m
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Fixed dimension info for Malla Gavión 2m */}
              {cat.calcType === 'gabion_roll' && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 font-semibold">
                  <strong>Dimensión referencial:</strong> {cat.fixedDimension}
                </div>
              )}

              {/* Editable dimension for Gaviones / Colcho-Gaviones */}
              {cat.calcType === 'unit_box' && (
                <div>
                  <label className="block text-xs font-extrabold text-slate-800 mb-1">
                    Dimensiones (editable)
                  </label>
                  <input
                    type="text"
                    value={draft.dimension}
                    onChange={(e) => setDraft({ ...draft, dimension: e.target.value })}
                    placeholder={cat.defaultDimension}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-extrabold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              )}

              {/* Optional extra bullet note for catalog item */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Detalle adicional del ítem (opcional)
                </label>
                <input
                  type="text"
                  value={draft.extraNote || ''}
                  onChange={(e) => setDraft({ ...draft, extraNote: e.target.value })}
                  placeholder="Ej. Color verde oscuro · Incluye alambre tensor"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>
          )}

          {/* Quantity & Unit Price */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-extrabold text-slate-800 mb-1">
                Cantidad ({cat.calcType === 'custom' ? draft.unit || 'Und' : cat.unit}) *
              </label>
              <input
                type="number"
                step="any"
                min="0"
                inputMode="decimal"
                value={draft.quantity}
                onChange={(e) => setDraft({ ...draft, quantity: e.target.value })}
                placeholder="Ej. 100"
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-base font-black text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-800 mb-1">
                Valor unitario (COP) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-black text-slate-600">
                  $
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={
                    draft.unitPrice !== '' && draft.unitPrice !== null
                      ? String(draft.unitPrice).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
                      : ''
                  }
                  onChange={(e) =>
                    setDraft({ ...draft, unitPrice: parseCOPInput(e.target.value) })
                  }
                  placeholder="Digitar precio"
                  className="w-full min-h-[48px] pl-7 pr-3 py-2.5 rounded-xl border border-slate-300 text-base font-black text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>
          </div>

          {/* Smart Price Memory Suggestion Chip */}
          {remembered && (
            <button
              type="button"
              onClick={() => setDraft({ ...draft, unitPrice: remembered.unitPrice })}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 border-2 border-emerald-400 text-emerald-950 active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center gap-2 text-xs font-extrabold text-left tabular-nums">
                <Sparkles className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                <span>
                  Último precio usado: <strong>{formatCOP(remembered.unitPrice)}</strong>
                </span>
              </div>
              <span className="px-3 py-1 rounded-lg bg-emerald-700 text-white text-[11px] font-black flex-shrink-0">
                Usar
              </span>
            </button>
          )}

          {/* Automatic Calculation Box */}
          {cat.calcType === 'cyclone' && metrics.rollLengthMl !== null && (
            <div
              className="p-3 rounded-xl border-2 flex items-center justify-between gap-2 tabular-nums"
              style={{ backgroundColor: company.softBg, borderColor: company.borderColor }}
            >
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                <Calculator className="w-4 h-4" style={{ color: company.accentTextOnLight }} />
                <span>Largo del rollo calculado:</span>
              </div>
              <span
                className="text-sm font-black"
                style={{ color: company.accentTextOnLight }}
              >
                {formatNumberCO(metrics.rollLengthMl, 2)} ml
              </span>
            </div>
          )}

          {cat.calcType === 'gabion_roll' && metrics.equivalentRolls !== null && (
            <div
              className="p-3 rounded-xl border-2 flex items-center justify-between gap-2 tabular-nums"
              style={{ backgroundColor: company.softBg, borderColor: company.borderColor }}
            >
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                <Calculator className="w-4 h-4" style={{ color: company.accentTextOnLight }} />
                <span>Equivalencia en rollos (20 m² c/u):</span>
              </div>
              <span
                className="text-sm font-black"
                style={{ color: company.accentTextOnLight }}
              >
                {formatNumberCO(metrics.equivalentRolls, 2)}{' '}
                {metrics.equivalentRolls === 1 ? 'rollo' : 'rollos'}
              </span>
            </div>
          )}

          {/* Live Line Total */}
          <div className="p-3.5 rounded-2xl bg-slate-900 text-white flex items-center justify-between tabular-nums">
            <span className="text-xs font-bold text-slate-200">Subtotal de este ítem</span>
            <span className="text-lg font-black">{formatCOP(metrics.lineTotal)} COP</span>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-xs font-extrabold text-red-800">
              {errorMsg}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="w-full min-h-[50px] py-3.5 rounded-2xl font-black text-sm shadow-md active:scale-[0.98] transition-transform"
            style={{
              backgroundColor: company.primaryColor,
              color: company.textOnPrimary
            }}
          >
            {initialItem ? 'Guardar cambios del ítem' : 'Agregar ítem a la cotización'}
          </button>
        </form>
      </div>
    </div>
  );
}
