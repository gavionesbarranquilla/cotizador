import React, { useState } from 'react';
import {
  AlertCircle,
  Building2,
  Calculator,
  Check,
  Edit3,
  FileCheck2,
  Hash,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  Trash2,
  UserCheck
} from 'lucide-react';
import {
  ADVISORS,
  COMPANIES,
  PAYMENT_PRESETS,
  getCategoryById,
  getCompanyById
} from '../data/catalog';
import {
  buildItemBullets,
  buildItemTitle,
  computeItemMetrics,
  computeQuoteTotals,
  formatCOP,
  formatCOPFull,
  formatNumberCO,
  formatPhoneDisplay
} from '../utils/formatters';
import ItemFormSheet from './ItemFormSheet';

const DELIVERY_SUGGESTIONS = ['Inmediata', '2 días hábiles', '3 días hábiles', '5 días hábiles'];

export default function QuoteBuilderView({
  quote,
  setQuote,
  assetsMap,
  publicAssetsMap,
  missingAssetsCount,
  onGoToResources,
  onRegenerateConsecutive,
  onResetNewQuote,
  onSaveAndPreview
}) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [validationError, setValidationError] = useState('');

  const company = getCompanyById(quote.companyId);
  const totals = computeQuoteTotals(quote.items || []);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setSheetOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setSheetOpen(true);
  };

  const handleSaveItem = (savedItem) => {
    setQuote((prev) => {
      const exists = prev.items.some((i) => i.id === savedItem.id);
      const nextItems = exists
        ? prev.items.map((i) => (i.id === savedItem.id ? savedItem : i))
        : [...prev.items, savedItem];
      return { ...prev, items: nextItems };
    });
    setSheetOpen(false);
    setEditingItem(null);
    setValidationError('');
  };

  const handleRemoveItem = (itemId) => {
    setQuote((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== itemId)
    }));
  };

  const handlePaymentPreset = (preset) => {
    setQuote((prev) => ({
      ...prev,
      conditions: {
        ...prev.conditions,
        paymentPreset: preset.id,
        paymentTerms: preset.id === 'manual' ? prev.conditions.paymentTerms : preset.text
      }
    }));
  };

  const handleGenerateClick = () => {
    if (!quote.clientName.trim()) {
      setValidationError('Ingresa el nombre del cliente antes de generar el PDF.');
      return;
    }
    if (!quote.items || quote.items.length === 0) {
      setValidationError('Agrega al menos un producto o ítem a la cotización.');
      return;
    }
    setValidationError('');
    onSaveAndPreview();
  };

  return (
    <div className="max-w-lg mx-auto px-3.5 pt-3 pb-36 space-y-4">
      {/* Initial Setup Alert if Assets Missing */}
      {missingAssetsCount > 0 && (
        <button
          type="button"
          onClick={onGoToResources}
          className="w-full text-left bg-amber-50 border border-amber-300 rounded-2xl p-3 flex items-center justify-between gap-3 active:scale-[0.99]"
        >
          <div className="flex items-start gap-2.5">
            <ImageIcon className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs font-extrabold text-amber-950">
                Faltan {missingAssetsCount} imágenes por cargar
              </div>
              <div className="text-[11px] text-amber-800">
                Carga tus logos, firmas y 8 fotos modelo para personalizar tus PDFs.
              </div>
            </div>
          </div>
          <span className="px-2.5 py-1.5 rounded-xl bg-amber-500 text-white text-[11px] font-extrabold flex-shrink-0">
            Cargar
          </span>
        </button>
      )}

      {/* Editing Existing Quote Indicator */}
      {quote.id && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl px-3.5 py-2.5 flex items-center justify-between">
          <div className="text-xs font-bold text-blue-900">
            Editando cotización <strong>No. {quote.consecutive}</strong>
          </div>
          <button
            type="button"
            onClick={onResetNewQuote}
            className="text-xs font-extrabold text-blue-700 underline"
          >
            Crear nueva
          </button>
        </div>
      )}

      {/* 1. SELECTOR DE EMPRESA (1 TOQUE) */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Building2 className="w-4 h-4" />
            1. Empresa emisora (1 toque)
          </h2>
          <span className="text-[11px] font-bold text-slate-400">3 marcas</span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {COMPANIES.map((c) => {
            const active = quote.companyId === c.id;
            const logoUrl = assetsMap[c.logoAssetKey]?.dataUrl || publicAssetsMap[c.logoAssetKey];
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setQuote((prev) => ({ ...prev, companyId: c.id }))}
                className={`w-full text-left p-3 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 active:scale-[0.99] ${
                  active
                    ? 'shadow-sm'
                    : 'bg-slate-50/70 border-slate-200 text-slate-700'
                }`}
                style={
                  active
                    ? {
                        borderColor: c.primaryColor,
                        backgroundColor: c.softBg
                      }
                    : undefined
                }
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden border"
                    style={{
                      backgroundColor: logoUrl ? '#FFFFFF' : c.primaryColor,
                      borderColor: c.borderColor
                    }}
                  >
                    {logoUrl ? (
                      <img
                        src={logoUrl}
                        alt={c.shortName}
                        className="w-full h-full object-contain p-0.5"
                      />
                    ) : (
                      <span
                        className="text-xs font-black"
                        style={{ color: c.textOnPrimary }}
                      >
                        {c.name.slice(0, 2)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {c.name}
                    </div>
                    <div className="text-[11px] text-slate-500 font-semibold">
                      Tel/WA: {formatPhoneDisplay(c.phone)}
                    </div>
                  </div>
                </div>
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 border-2"
                  style={
                    active
                      ? {
                          backgroundColor: c.primaryColor,
                          borderColor: c.primaryColor,
                          color: c.textOnPrimary
                        }
                      : { borderColor: '#CBD5E1', backgroundColor: '#FFFFFF' }
                  }
                >
                  {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. ASESOR, CONSECUTIVO Y FECHA */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-3.5">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <UserCheck className="w-4 h-4" />
          2. Asesor y consecutivo
        </h2>

        {/* Advisor Selector */}
        <div className="grid grid-cols-2 gap-2">
          {ADVISORS.map((adv) => {
            const active = quote.advisorId === adv.id;
            return (
              <button
                key={adv.id}
                type="button"
                onClick={() => setQuote((prev) => ({ ...prev, advisorId: adv.id }))}
                className={`py-2.5 px-3 rounded-xl border-2 text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 ${
                  active ? 'shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
                style={
                  active
                    ? {
                        backgroundColor: company.primaryColor,
                        borderColor: company.primaryColor,
                        color: company.textOnPrimary
                      }
                    : undefined
                }
              >
                {active && <Check className="w-3.5 h-3.5" />}
                {adv.name}
              </button>
            );
          })}
        </div>

        {/* Consecutive & Date */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Consecutivo (editable)
            </label>
            <div className="flex gap-1">
              <div className="relative flex-1">
                <Hash className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={quote.consecutive}
                  onChange={(e) => setQuote((prev) => ({ ...prev, consecutive: e.target.value }))}
                  className="w-full pl-7 pr-2 py-2 rounded-xl border border-slate-300 text-xs font-extrabold text-slate-900"
                />
              </div>
              <button
                type="button"
                onClick={() => onRegenerateConsecutive(quote.date)}
                title="Recalcular consecutivo"
                className="px-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Fecha</label>
            <input
              type="date"
              value={quote.date}
              onChange={(e) => {
                const nextDate = e.target.value;
                setQuote((prev) => ({ ...prev, date: nextDate }));
                if (!quote.id) onRegenerateConsecutive(nextDate);
              }}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900"
            />
          </div>
        </div>
      </section>

      {/* 3. DATOS DEL CLIENTE */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-3">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          3. Datos del cliente
        </h2>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Nombre del cliente o empresa *
          </label>
          <input
            type="text"
            value={quote.clientName}
            onChange={(e) => {
              setQuote((prev) => ({ ...prev, clientName: e.target.value }));
              setValidationError('');
            }}
            placeholder="Ej. Constructora del Caribe S.A.S."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Ciudad / Destino
            </label>
            <input
              type="text"
              value={quote.clientCity}
              onChange={(e) => setQuote((prev) => ({ ...prev, clientCity: e.target.value }))}
              placeholder="Ej. Barranquilla"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              WhatsApp cliente (opc.)
            </label>
            <input
              type="tel"
              inputMode="numeric"
              value={quote.clientPhone || ''}
              onChange={(e) =>
                setQuote((prev) => ({
                  ...prev,
                  clientPhone: e.target.value.replace(/[^\d]/g, '').slice(0, 10)
                }))
              }
              placeholder="3001234567"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-medium"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Asunto</label>
          <input
            type="text"
            value={quote.subject}
            onChange={(e) => setQuote((prev) => ({ ...prev, subject: e.target.value }))}
            placeholder="Ej. Suministro de gaviones y malla ciclón"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium"
          />
        </div>
      </section>

      {/* 4. PRODUCTOS / ÍTEMS */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            4. Productos cotizados ({quote.items.length})
          </h2>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 shadow-sm active:scale-95"
            style={{
              backgroundColor: company.primaryColor,
              color: company.textOnPrimary
            }}
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            Agregar
          </button>
        </div>

        {quote.items.length === 0 ? (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="w-full py-7 px-4 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center space-y-1.5 active:scale-[0.99]"
          >
            <div
              className="w-11 h-11 rounded-2xl mx-auto flex items-center justify-center"
              style={{ backgroundColor: company.softBg, color: company.accentTextOnLight }}
            >
              <Plus className="w-6 h-6" />
            </div>
            <div className="text-sm font-extrabold text-slate-800">
              Toca para agregar el primer producto
            </div>
            <div className="text-xs text-slate-500">
              8 categorías de mallas y gaviones + ítem personalizado
            </div>
          </button>
        ) : (
          <div className="space-y-2.5">
            {quote.items.map((item, idx) => {
              const cat = getCategoryById(item.categoryId);
              const metrics = computeItemMetrics(item);
              const bullets = buildItemBullets(item);
              const unitDisplay = cat.calcType === 'custom' ? item.unit : cat.unit;

              return (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span
                        className="inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-md mb-1"
                        style={{
                          backgroundColor: company.softBg,
                          color: company.accentTextOnLight
                        }}
                      >
                        ÍTEM {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="text-xs font-extrabold text-slate-900 leading-snug">
                        {buildItemTitle(item)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 active:scale-95"
                        aria-label="Editar ítem"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-2 rounded-xl bg-white border border-slate-200 text-red-500 active:scale-95"
                        aria-label="Eliminar ítem"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {bullets.map((b, i) => (
                      <span
                        key={i}
                        className="text-[11px] bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-slate-700 font-medium"
                      >
                        ✓ {b}
                      </span>
                    ))}
                  </div>

                  <div className="pt-1.5 border-t border-slate-200 flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-semibold">
                      {formatNumberCO(metrics.qty, 2)} {unitDisplay} ×{' '}
                      {formatCOP(metrics.unitPrice)}
                    </span>
                    <span className="font-black text-slate-900">
                      {formatCOP(metrics.lineTotal)}
                    </span>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={handleOpenAdd}
              className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 text-xs font-extrabold text-slate-700 flex items-center justify-center gap-1.5 bg-slate-50 active:scale-[0.99]"
            >
              <Plus className="w-4 h-4" />
              Agregar otro ítem
            </button>
          </div>
        )}
      </section>

      {/* 5. TOTALES (SUBTOTAL + IVA 19%) */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-2.5">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Calculator className="w-4 h-4" />
          5. Liquidación (IVA 19%)
        </h2>
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-600">
            <span className="font-semibold">Subtotal</span>
            <span className="font-bold text-slate-900">{formatCOP(totals.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span className="font-semibold">IVA (19%)</span>
            <span className="font-bold text-slate-900">{formatCOP(totals.iva)}</span>
          </div>
        </div>
        <div
          className="p-3.5 rounded-2xl flex items-center justify-between"
          style={{
            backgroundColor: company.primaryColor,
            color: company.textOnPrimary
          }}
        >
          <span className="text-xs font-extrabold tracking-wide uppercase">Total cotizado</span>
          <span className="text-lg font-black">{formatCOPFull(totals.total)}</span>
        </div>
      </section>

      {/* 6. CONDICIONES COMERCIALES */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-3.5">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          6. Condiciones comerciales
        </h2>

        {/* Payment preset chips */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Forma de pago</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {PAYMENT_PRESETS.map((p) => {
              const active = quote.conditions.paymentPreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePaymentPreset(p)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition-all ${
                    active ? 'border-transparent shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-700'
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
                  {p.label}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={quote.conditions.paymentTerms}
            onChange={(e) =>
              setQuote((prev) => ({
                ...prev,
                conditions: {
                  ...prev.conditions,
                  paymentPreset: 'manual',
                  paymentTerms: e.target.value
                }
              }))
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800"
          />
        </div>

        {/* Delivery time */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Tiempo de entrega
          </label>
          <div className="flex flex-wrap gap-1.5 mb-1.5">
            {DELIVERY_SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() =>
                  setQuote((prev) => ({
                    ...prev,
                    conditions: { ...prev.conditions, deliveryTime: s }
                  }))
                }
                className="px-2 py-1 rounded-lg bg-slate-100 text-[11px] font-bold text-slate-700 active:scale-95"
              >
                {s}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={quote.conditions.deliveryTime}
            onChange={(e) =>
              setQuote((prev) => ({
                ...prev,
                conditions: { ...prev.conditions, deliveryTime: e.target.value }
              }))
            }
            placeholder="Ej. 3 días hábiles"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Flete</label>
            <input
              type="text"
              value={quote.conditions.freight}
              onChange={(e) =>
                setQuote((prev) => ({
                  ...prev,
                  conditions: { ...prev.conditions, freight: e.target.value }
                }))
              }
              className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Validez</label>
            <input
              type="text"
              value={quote.conditions.validity}
              onChange={(e) =>
                setQuote((prev) => ({
                  ...prev,
                  conditions: { ...prev.conditions, validity: e.target.value }
                }))
              }
              className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Garantía</label>
            <input
              type="text"
              value={quote.conditions.warranty}
              onChange={(e) =>
                setQuote((prev) => ({
                  ...prev,
                  conditions: { ...prev.conditions, warranty: e.target.value }
                }))
              }
              className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
            />
          </div>
        </div>
      </section>

      {/* Validation Error */}
      {validationError && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-bold text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Floating CTA Bar above bottom nav */}
      <div className="fixed bottom-[66px] left-0 right-0 z-30 px-3.5 pb-2 pointer-events-none">
        <div className="max-w-lg mx-auto pointer-events-auto">
          <button
            type="button"
            onClick={handleGenerateClick}
            className="w-full py-4 px-5 rounded-2xl font-extrabold text-sm shadow-xl flex items-center justify-between gap-3 active:scale-[0.98] transition-transform"
            style={{
              backgroundColor: company.primaryColor,
              color: company.textOnPrimary
            }}
          >
            <span className="flex items-center gap-2">
              <FileCheck2 className="w-5 h-5" />
              Guardar y Generar PDF
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-black/15 text-xs font-black">
              {formatCOP(totals.total)}
            </span>
          </button>
        </div>
      </div>

      {/* Item Form Sheet */}
      <ItemFormSheet
        isOpen={sheetOpen}
        initialItem={editingItem}
        company={company}
        assetsMap={assetsMap}
        publicAssetsMap={publicAssetsMap}
        onClose={() => {
          setSheetOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
      />
    </div>
  );
}
