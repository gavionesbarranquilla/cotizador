import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Calculator,
  Check,
  Copy,
  Edit3,
  FileCheck2,
  Hash,
  Image as ImageIcon,
  MessageSquareText,
  Percent,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  UserCheck,
  Users
} from 'lucide-react';
import {
  ADVISORS,
  COMPANIES,
  PAYMENT_PRESETS,
  getCategoryById,
  getCompanyById
} from '../data/catalog.js';
import {
  buildItemBullets,
  buildItemTitle,
  computeItemMetrics,
  computeQuoteTotals,
  extractUniqueClients,
  formatCOP,
  formatCOPFull,
  formatNumberCO,
  formatPhoneDisplay
} from '../utils/formatters.js';
import ItemFormSheet from './ItemFormSheet.jsx';

const DELIVERY_SUGGESTIONS = ['Inmediata', '2 días hábiles', '3 días hábiles', '5 días hábiles'];
const DISCOUNT_PRESETS = [0, 3, 5, 8, 10];

export default function QuoteBuilderView({
  quote,
  setQuote,
  quotesHistory = [],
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
  const [clientFocused, setClientFocused] = useState(false);
  const [clientAutocompleted, setClientAutocompleted] = useState(false);
  const [showDiscountTools, setShowDiscountTools] = useState(
    () => Number(quote.discountPercent) > 0
  );

  const company = getCompanyById(quote.companyId);
  const totals = computeQuoteTotals(quote.items || [], quote.discountPercent || 0);

  // Deduplicated list of historical clients for 1-tap autocomplete
  const knownClients = useMemo(() => extractUniqueClients(quotesHistory), [quotesHistory]);

  const matchingClients = useMemo(() => {
    if (!knownClients.length) return [];
    const q = (quote.clientName || '').trim().toLowerCase();
    if (!q) return knownClients.slice(0, 4);
    return knownClients
      .filter(
        (c) =>
          c.clientName.toLowerCase().includes(q) &&
          c.clientName.toLowerCase() !== q
      )
      .slice(0, 4);
  }, [knownClients, quote.clientName]);

  const handleSelectClientSuggestion = (client) => {
    setQuote((prev) => ({
      ...prev,
      clientName: client.clientName,
      clientNit: client.clientNit || prev.clientNit || '',
      clientCity: client.clientCity || prev.clientCity || 'Barranquilla',
      clientPhone: client.clientPhone || prev.clientPhone || ''
    }));
    setClientFocused(false);
    setClientAutocompleted(true);
    setValidationError('');
    setTimeout(() => setClientAutocompleted(false), 3500);
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setSheetOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setSheetOpen(true);
  };

  const handleDuplicateItem = (item) => {
    const cloned = {
      ...item,
      id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    };
    setQuote((prev) => ({
      ...prev,
      items: [...prev.items, cloned]
    }));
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
          className="w-full text-left bg-amber-50 border-2 border-amber-400 rounded-2xl p-3 flex items-center justify-between gap-3 active:scale-[0.99]"
        >
          <div className="flex items-start gap-2.5">
            <ImageIcon className="w-5 h-5 text-amber-700 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs font-black text-amber-950">
                Faltan {missingAssetsCount} imágenes por cargar
              </div>
              <div className="text-[11px] font-semibold text-amber-900">
                Carga tus logos, firmas y 8 fotos modelo para personalizar tus PDFs.
              </div>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-[11px] font-black flex-shrink-0">
            Cargar
          </span>
        </button>
      )}

      {/* Editing Existing Quote Indicator */}
      {quote.id && (
        <div className="bg-blue-50 border-2 border-blue-300 rounded-2xl px-3.5 py-2.5 flex items-center justify-between">
          <div className="text-xs font-extrabold text-blue-950 tabular-nums">
            Editando cotización <strong>No. {quote.consecutive}</strong>
          </div>
          <button
            type="button"
            onClick={onResetNewQuote}
            className="text-xs font-black text-blue-800 underline px-2 py-1"
          >
            Crear nueva
          </button>
        </div>
      )}

      {/* 1. SELECTOR DE EMPRESA (1 TOQUE) */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-300/80 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Building2 className="w-4 h-4" />
            1. Empresa emisora (1 toque)
          </h2>
          <span className="text-[11px] font-extrabold text-slate-500">3 marcas</span>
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
                  active ? 'shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-800'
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
                    className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden border"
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
                      <span className="text-xs font-black" style={{ color: c.textOnPrimary }}>
                        {c.name.slice(0, 2)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-slate-900 truncate">{c.name}</div>
                    <div className="text-[11px] text-slate-600 font-bold tabular-nums">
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
                      : { borderColor: '#94A3B8', backgroundColor: '#FFFFFF' }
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
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-300/80 space-y-3.5">
        <h2 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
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
                className={`min-h-[44px] py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                  active ? 'shadow-sm' : 'bg-slate-50 border-slate-300 text-slate-700'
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
                {active && <Check className="w-4 h-4 stroke-[3]" />}
                {adv.name}
              </button>
            );
          })}
        </div>

        {/* Consecutive & Date */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 mb-1">
              Consecutivo (editable)
            </label>
            <div className="flex gap-1">
              <div className="relative flex-1">
                <Hash className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={quote.consecutive}
                  onChange={(e) => setQuote((prev) => ({ ...prev, consecutive: e.target.value }))}
                  className="w-full min-h-[42px] pl-7 pr-2 py-2 rounded-xl border border-slate-300 text-xs font-black text-slate-900 tabular-nums"
                />
              </div>
              <button
                type="button"
                onClick={() => onRegenerateConsecutive(quote.date)}
                title="Recalcular consecutivo"
                aria-label="Recalcular consecutivo"
                className="min-w-[40px] px-2.5 rounded-xl bg-slate-100 border border-slate-300 text-slate-700 active:scale-95 flex items-center justify-center"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 mb-1">Fecha</label>
            <input
              type="date"
              value={quote.date}
              onChange={(e) => {
                const nextDate = e.target.value;
                setQuote((prev) => ({ ...prev, date: nextDate }));
                if (!quote.id) onRegenerateConsecutive(nextDate);
              }}
              className="w-full min-h-[42px] px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-extrabold text-slate-900 tabular-nums"
            />
          </div>
        </div>
      </section>

      {/* 3. DATOS DEL CLIENTE (WITH 1-TAP SMART AUTOCOMPLETE + NIT/CC) */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-300/80 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            3. Datos del cliente
          </h2>
          {clientAutocompleted && (
            <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Autocompletado
            </span>
          )}
        </div>

        <div className="relative">
          <label className="block text-xs font-extrabold text-slate-800 mb-1">
            Nombre del cliente o empresa *
          </label>
          <input
            type="text"
            value={quote.clientName}
            onFocus={() => setClientFocused(true)}
            onBlur={() => setTimeout(() => setClientFocused(false), 180)}
            onChange={(e) => {
              setQuote((prev) => ({ ...prev, clientName: e.target.value }));
              setClientFocused(true);
              setValidationError('');
            }}
            placeholder="Ej. Constructora del Caribe S.A.S."
            className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />

          {/* Smart 1-Tap Client Suggestions Dropdown */}
          {clientFocused && matchingClients.length > 0 && (
            <div className="mt-1.5 rounded-2xl border-2 border-slate-300 bg-white shadow-xl overflow-hidden divide-y divide-slate-100">
              <div className="px-3 py-1.5 bg-slate-100 text-[10px] font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-emerald-600" />
                Clientes anteriores (toca para autocompletar)
              </div>
              {matchingClients.map((c, idx) => (
                <button
                  key={idx}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSelectClientSuggestion(c)}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50 active:bg-emerald-100 flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-black text-slate-900 truncate">
                      {c.clientName}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-600 truncate tabular-nums">
                      {[
                        c.clientCity,
                        c.clientNit ? `NIT: ${c.clientNit}` : null,
                        c.clientPhone ? `WA: ${formatPhoneDisplay(c.clientPhone)}` : null
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  </div>
                  <span className="px-2 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-extrabold flex-shrink-0">
                    Usar
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-extrabold text-slate-800 mb-1">
              NIT / CC (opcional)
            </label>
            <input
              type="text"
              value={quote.clientNit || ''}
              onChange={(e) => setQuote((prev) => ({ ...prev, clientNit: e.target.value }))}
              placeholder="Ej. 900.123.456-7"
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-800 mb-1">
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
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-extrabold text-slate-800 mb-1">
              Ciudad / Destino
            </label>
            <input
              type="text"
              value={quote.clientCity}
              onChange={(e) => setQuote((prev) => ({ ...prev, clientCity: e.target.value }))}
              placeholder="Ej. Barranquilla"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-800 mb-1">Asunto</label>
            <input
              type="text"
              value={quote.subject}
              onChange={(e) => setQuote((prev) => ({ ...prev, subject: e.target.value }))}
              placeholder="Ej. Suministro de gaviones y malla"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
            />
          </div>
        </div>
      </section>

      {/* 4. PRODUCTOS / ÍTEMS */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-300/80 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-wider text-slate-700">
            4. Productos cotizados ({quote.items.length})
          </h2>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1 shadow-sm active:scale-95"
            style={{
              backgroundColor: company.primaryColor,
              color: company.textOnPrimary
            }}
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            Agregar
          </button>
        </div>

        {quote.items.length === 0 ? (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="w-full py-7 px-4 rounded-2xl border-2 border-dashed border-slate-400 bg-slate-50 text-center space-y-1.5 active:scale-[0.99]"
          >
            <div
              className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
              style={{ backgroundColor: company.softBg, color: company.accentTextOnLight }}
            >
              <Plus className="w-6 h-6" />
            </div>
            <div className="text-sm font-black text-slate-900">
              Toca para agregar el primer producto
            </div>
            <div className="text-xs font-semibold text-slate-600">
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
                  className="p-3 rounded-2xl border border-slate-300 bg-slate-50 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span
                        className="inline-block text-[10px] font-black px-2 py-0.5 rounded-md mb-1 tabular-nums"
                        style={{
                          backgroundColor: company.softBg,
                          color: company.accentTextOnLight
                        }}
                      >
                        ÍTEM {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="text-xs font-black text-slate-900 leading-snug">
                        {buildItemTitle(item)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        className="min-w-[36px] min-h-[36px] p-2 rounded-xl bg-white border border-slate-300 text-slate-700 active:scale-95 flex items-center justify-center"
                        title="Editar ítem"
                        aria-label="Editar ítem"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateItem(item)}
                        className="min-w-[36px] min-h-[36px] p-2 rounded-xl bg-white border border-slate-300 text-slate-700 active:scale-95 flex items-center justify-center"
                        title="Duplicar ítem"
                        aria-label="Duplicar ítem"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="min-w-[36px] min-h-[36px] p-2 rounded-xl bg-white border border-slate-300 text-red-600 active:scale-95 flex items-center justify-center"
                        title="Eliminar ítem"
                        aria-label="Eliminar ítem"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {bullets.map((b, i) => (
                      <span
                        key={i}
                        className="text-[11px] bg-white border border-slate-300 rounded-lg px-2 py-0.5 text-slate-800 font-semibold"
                      >
                        ✓ {b}
                      </span>
                    ))}
                  </div>

                  <div className="pt-1.5 border-t border-slate-200 flex items-center justify-between text-xs tabular-nums">
                    <span className="text-slate-700 font-bold">
                      {formatNumberCO(metrics.qty, 2)} {unitDisplay} ×{' '}
                      {formatCOP(metrics.unitPrice)}
                    </span>
                    <span className="font-black text-slate-950 text-sm">
                      {formatCOP(metrics.lineTotal)}
                    </span>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={handleOpenAdd}
              className="w-full min-h-[44px] py-2.5 rounded-xl border-2 border-dashed border-slate-400 text-xs font-black text-slate-800 flex items-center justify-center gap-1.5 bg-slate-50 active:scale-[0.99]"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              Agregar otro ítem
            </button>
          </div>
        )}
      </section>

      {/* 5. LIQUIDACIÓN (SUBTOTAL + DESCUENTO OPCIONAL + IVA 19%) */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-300/80 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Calculator className="w-4 h-4" />
            5. Liquidación (IVA 19%)
          </h2>
          <button
            type="button"
            onClick={() => setShowDiscountTools((v) => !v)}
            className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-300 text-slate-800 flex items-center gap-1 active:scale-95"
          >
            <Percent className="w-3 h-3" />
            {Number(quote.discountPercent) > 0
              ? `Dcto. ${quote.discountPercent}% activo`
              : showDiscountTools
                ? 'Ocultar dcto.'
                : '+ Descuento %'}
          </button>
        </div>

        {(showDiscountTools || Number(quote.discountPercent) > 0) && (
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-300 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-slate-800">
                Descuento comercial antes de IVA (%)
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  inputMode="decimal"
                  value={quote.discountPercent || ''}
                  onChange={(e) => {
                    const val = e.target.value === '' ? 0 : Math.min(100, Math.max(0, Number(e.target.value)));
                    setQuote((prev) => ({ ...prev, discountPercent: val }));
                  }}
                  placeholder="0"
                  className="w-16 px-2 py-1 rounded-lg border border-slate-300 text-right text-xs font-black text-slate-900 tabular-nums"
                />
                <span className="text-xs font-black text-slate-700">%</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DISCOUNT_PRESETS.map((pct) => {
                const active = Number(quote.discountPercent || 0) === pct;
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setQuote((prev) => ({ ...prev, discountPercent: pct }))}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold border tabular-nums ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {pct === 0 ? 'Sin dcto.' : `${pct}%`}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-1.5 text-sm tabular-nums">
          {totals.discountAmount > 0 ? (
            <>
              <div className="flex justify-between text-slate-700">
                <span className="font-semibold">Subtotal bruto</span>
                <span className="font-bold text-slate-900">{formatCOP(totals.grossSubtotal)}</span>
              </div>
              <div className="flex justify-between text-red-700">
                <span className="font-bold">
                  Descuento ({formatNumberCO(totals.discountPercent, 2)}%)
                </span>
                <span className="font-extrabold">- {formatCOP(totals.discountAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-700 pt-1 border-t border-slate-200">
                <span className="font-semibold">Subtotal neto</span>
                <span className="font-bold text-slate-900">{formatCOP(totals.subtotal)}</span>
              </div>
            </>
          ) : (
            <div className="flex justify-between text-slate-700">
              <span className="font-semibold">Subtotal</span>
              <span className="font-bold text-slate-900">{formatCOP(totals.subtotal)}</span>
            </div>
          )}

          <div className="flex justify-between text-slate-700">
            <span className="font-semibold">IVA (19%)</span>
            <span className="font-bold text-slate-900">{formatCOP(totals.iva)}</span>
          </div>
        </div>

        <div
          className="p-3.5 rounded-2xl flex items-center justify-between tabular-nums"
          style={{
            backgroundColor: company.primaryColor,
            color: company.textOnPrimary
          }}
        >
          <span className="text-xs font-black tracking-wide uppercase">Total cotizado</span>
          <span className="text-lg font-black">{formatCOPFull(totals.total)}</span>
        </div>
      </section>

      {/* 6. CONDICIONES COMERCIALES Y OBSERVACIONES */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-300/80 space-y-3.5">
        <h2 className="text-xs font-black uppercase tracking-wider text-slate-700">
          6. Condiciones comerciales y notas
        </h2>

        {/* Payment preset chips */}
        <div>
          <label className="block text-xs font-extrabold text-slate-800 mb-1.5">
            Forma de pago
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {PAYMENT_PRESETS.map((p) => {
              const active = quote.conditions.paymentPreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePaymentPreset(p)}
                  className={`min-h-[36px] px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition-all ${
                    active
                      ? 'border-transparent shadow-sm'
                      : 'bg-slate-50 border-slate-300 text-slate-800'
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
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900"
          />
        </div>

        {/* Delivery time */}
        <div>
          <label className="block text-xs font-extrabold text-slate-800 mb-1">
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
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-300 text-[11px] font-extrabold text-slate-800 active:scale-95"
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
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[11px] font-extrabold text-slate-800 mb-1">Flete</label>
            <input
              type="text"
              value={quote.conditions.freight}
              onChange={(e) =>
                setQuote((prev) => ({
                  ...prev,
                  conditions: { ...prev.conditions, freight: e.target.value }
                }))
              }
              className="w-full min-h-[42px] px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-extrabold text-slate-800 mb-1">Validez</label>
            <input
              type="text"
              value={quote.conditions.validity}
              onChange={(e) =>
                setQuote((prev) => ({
                  ...prev,
                  conditions: { ...prev.conditions, validity: e.target.value }
                }))
              }
              className="w-full min-h-[42px] px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-extrabold text-slate-800 mb-1">
              Garantía
            </label>
            <input
              type="text"
              value={quote.conditions.warranty}
              onChange={(e) =>
                setQuote((prev) => ({
                  ...prev,
                  conditions: { ...prev.conditions, warranty: e.target.value }
                }))
              }
              className="w-full min-h-[42px] px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900"
            />
          </div>
        </div>

        {/* Optional punctual observation */}
        <div>
          <label className="block text-xs font-extrabold text-slate-800 mb-1 flex items-center gap-1.5">
            <MessageSquareText className="w-3.5 h-3.5 text-slate-600" />
            Nota u observación puntual (opcional)
          </label>
          <input
            type="text"
            value={quote.observations || ''}
            onChange={(e) => setQuote((prev) => ({ ...prev, observations: e.target.value }))}
            placeholder="Ej. Precios puestos en planta Barranquilla · Sujeto a disponibilidad"
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900"
          />
        </div>
      </section>

      {/* Validation Error */}
      {validationError && (
        <div className="p-3.5 rounded-2xl bg-red-50 border-2 border-red-300 text-xs font-extrabold text-red-800 flex items-center gap-2">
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
            className="w-full min-h-[54px] py-4 px-5 rounded-2xl font-black text-sm shadow-xl flex items-center justify-between gap-3 active:scale-[0.98] transition-transform tabular-nums"
            style={{
              backgroundColor: company.primaryColor,
              color: company.textOnPrimary
            }}
          >
            <span className="flex items-center gap-2">
              <FileCheck2 className="w-5 h-5" />
              Guardar y Generar PDF
            </span>
            <span className="px-3 py-1 rounded-xl bg-black/20 text-xs font-black">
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
