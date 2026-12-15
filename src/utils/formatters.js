import { getCategoryById } from '../data/catalog.js';

export const QUOTE_STATUSES = [
  {
    id: 'pending',
    label: 'Pendiente',
    bgClass: 'bg-amber-50 text-amber-900 border-amber-300',
    activeClass: 'bg-amber-500 text-white border-amber-500',
    dotClass: 'bg-amber-500'
  },
  {
    id: 'sent',
    label: 'Enviada',
    bgClass: 'bg-blue-50 text-blue-900 border-blue-300',
    activeClass: 'bg-blue-600 text-white border-blue-600',
    dotClass: 'bg-blue-600'
  },
  {
    id: 'approved',
    label: 'Aprobada',
    bgClass: 'bg-emerald-50 text-emerald-900 border-emerald-300',
    activeClass: 'bg-emerald-600 text-white border-emerald-600',
    dotClass: 'bg-emerald-600'
  },
  {
    id: 'lost',
    label: 'Perdida',
    bgClass: 'bg-slate-100 text-slate-700 border-slate-300',
    activeClass: 'bg-slate-700 text-white border-slate-700',
    dotClass: 'bg-slate-500'
  }
];

export function getStatusMeta(statusId) {
  return QUOTE_STATUSES.find((s) => s.id === statusId) || QUOTE_STATUSES[0];
}

export function formatCOP(value) {
  const num = Math.round(Number(value) || 0);
  const abs = Math.abs(num);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return num < 0 ? `-$ ${formatted}` : `$ ${formatted}`;
}

export function formatCOPFull(value) {
  return `${formatCOP(value)} COP`;
}

export function formatNumberCO(value, maxDecimals = 2) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals
  }).format(num);
}

export function formatPhoneDisplay(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.length === 10) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  return digits || rawPhone;
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentYearMonth() {
  return getTodayISO().slice(0, 7);
}

export function getDateStamp(isoDate) {
  const clean = (isoDate || getTodayISO()).replace(/\D/g, '');
  if (clean.length === 8) return clean;
  return getTodayISO().replace(/\D/g, '');
}

const SPANISH_MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre'
];

export function formatSpanishDate(isoDate) {
  const str = isoDate || getTodayISO();
  const parts = str.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return str;
  const [year, month, day] = parts;
  return `${day} de ${SPANISH_MONTHS[month - 1] || ''} de ${year}`;
}

export function formatSpanishMonthYear(yearMonth) {
  const parts = String(yearMonth || getCurrentYearMonth())
    .split('-')
    .map(Number);
  if (parts.length < 2 || parts.some(Number.isNaN)) return yearMonth;
  const [year, month] = parts;
  const monthName = SPANISH_MONTHS[month - 1] || '';
  return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${year}`;
}

export function normalizeDimension(dim) {
  return String(dim || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');
}

export function buildPriceMemoryKey(item) {
  if (!item || !item.categoryId) return '';
  const cat = getCategoryById(item.categoryId);
  if (cat.calcType === 'custom') {
    const titleKey = normalizeDimension(item.customTitle);
    return titleKey ? `custom|${titleKey}|${normalizeDimension(item.unit || 'unidad')}` : '';
  }
  if (cat.calcType === 'cyclone') {
    const h = Number(item.height);
    const heightKey = Number.isFinite(h) && h > 0 ? `h:${h.toFixed(2)}m` : 'h:0';
    return `${item.categoryId}|cal:${item.calibre || ''}|ojo:${item.mesh || ''}|${heightKey}`;
  }
  if (cat.calcType === 'gabion_roll') {
    return `${item.categoryId}|cal:${item.calibre || ''}|hueco:${item.mesh || ''}|10x2m`;
  }
  return `${item.categoryId}|cal:${item.calibre || ''}|hueco:${item.mesh || ''}|dim:${normalizeDimension(
    item.dimension || cat.defaultDimension || ''
  )}`;
}

export function buildPriceMemoryLabel(item) {
  const cat = getCategoryById(item.categoryId);
  if (cat.calcType === 'custom') {
    return item.customTitle || 'Ítem personalizado';
  }
  if (cat.calcType === 'cyclone') {
    return `${cat.shortName} · Cal. ${item.calibre} · Ojo ${item.mesh} · Alt. ${formatNumberCO(
      item.height,
      2
    )} m`;
  }
  if (cat.calcType === 'gabion_roll') {
    return `${cat.shortName} · Cal. ${item.calibre} · Hueco ${item.mesh} · 10x2 m`;
  }
  return `${cat.shortName} · Cal. ${item.calibre} · Hueco ${item.mesh} · ${item.dimension}`;
}

export function computeItemMetrics(item) {
  const cat = getCategoryById(item.categoryId);
  const qty = Number(item.quantity) || 0;
  const unitPrice = Number(item.unitPrice) || 0;
  const lineTotal = Math.round(qty * unitPrice);

  let rollLengthMl = null;
  let equivalentRolls = null;

  if (cat.calcType === 'cyclone') {
    const h = Number(item.height);
    if (h > 0 && qty > 0) {
      rollLengthMl = qty / h;
    }
  } else if (cat.calcType === 'gabion_roll') {
    if (qty > 0) {
      equivalentRolls = qty / (cat.rollAreaM2 || 20);
    }
  }

  return {
    qty,
    unitPrice,
    lineTotal,
    rollLengthMl,
    equivalentRolls
  };
}

export function computeQuoteTotals(items = [], rawDiscountPercent = 0) {
  const grossSubtotal = items.reduce((acc, item) => {
    const { lineTotal } = computeItemMetrics(item);
    return acc + lineTotal;
  }, 0);

  const parsedPct = Number(rawDiscountPercent) || 0;
  const discountPercent = Math.min(100, Math.max(0, parsedPct));
  const discountAmount =
    discountPercent > 0 ? Math.round(grossSubtotal * (discountPercent / 100)) : 0;
  const subtotal = Math.max(0, grossSubtotal - discountAmount);
  const iva = Math.round(subtotal * 0.19);
  const total = subtotal + iva;

  return {
    grossSubtotal,
    discountPercent,
    discountAmount,
    subtotal,
    iva,
    total
  };
}

export function buildItemTitle(item) {
  const cat = getCategoryById(item.categoryId);
  if (cat.calcType === 'custom') {
    return item.customTitle?.trim() || 'Ítem personalizado';
  }
  return cat.name;
}

export function buildItemBullets(item) {
  const cat = getCategoryById(item.categoryId);
  const metrics = computeItemMetrics(item);

  if (cat.calcType === 'custom') {
    const rawLines = String(item.customDescription || '')
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-•✓✔*]\s*/, '').trim())
      .filter(Boolean);
    return rawLines.length > 0 ? rawLines : ['Según especificación acordada con el cliente'];
  }

  const bullets = [];
  if (item.calibre) {
    bullets.push(`Calibre: ${item.calibre}`);
  }
  if (item.mesh) {
    const label = cat.calcType === 'cyclone' ? 'Ojo / abertura' : 'Hueco / abertura';
    bullets.push(`${label}: ${item.mesh}`);
  }

  if (cat.calcType === 'cyclone') {
    const h = Number(item.height);
    if (h > 0) {
      bullets.push(`Altura del rollo: ${formatNumberCO(h, 2)} m`);
    }
    if (metrics.rollLengthMl !== null) {
      bullets.push(`Largo total del rollo: ${formatNumberCO(metrics.rollLengthMl, 2)} ml`);
    }
  } else if (cat.calcType === 'gabion_roll') {
    bullets.push(`Presentación: ${cat.fixedDimension}`);
    if (metrics.equivalentRolls !== null) {
      const rollWord = metrics.equivalentRolls === 1 ? 'rollo' : 'rollos';
      bullets.push(
        `Equivalencia aproximada: ${formatNumberCO(metrics.equivalentRolls, 2)} ${rollWord}`
      );
    }
  } else {
    if (item.dimension) {
      bullets.push(`Dimensiones: ${item.dimension}`);
    }
    if (item.categoryId === 'gavion_invias') {
      bullets.push('Fabricación bajo especificación tipo INVIAS');
    }
  }

  if (item.extraNote && item.extraNote.trim()) {
    bullets.push(item.extraNote.trim());
  }

  return bullets;
}

export function extractUniqueClients(quotes = []) {
  const seen = new Map();
  for (const q of quotes) {
    const rawName = (q.clientName || '').trim();
    if (!rawName) continue;
    const key = rawName.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, {
        clientName: rawName,
        clientNit: (q.clientNit || '').trim(),
        clientCity: (q.clientCity || 'Barranquilla').trim(),
        clientPhone: (q.clientPhone || '').trim(),
        lastQuoteDate: q.date || ''
      });
    } else {
      // Fill missing NIT or Phone from older quotes if most recent left it blank
      const existing = seen.get(key);
      if (!existing.clientNit && q.clientNit?.trim()) {
        existing.clientNit = q.clientNit.trim();
      }
      if (!existing.clientPhone && q.clientPhone?.trim()) {
        existing.clientPhone = q.clientPhone.trim();
      }
    }
  }
  return Array.from(seen.values());
}

export function sanitizeFilename(value) {
  return (
    String(value || 'Cliente')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40) || 'Cliente'
  );
}

export function buildPdfFileName(consecutive, clientName) {
  return `Cotizacion_${sanitizeFilename(consecutive)}_${sanitizeFilename(clientName)}.pdf`;
}

export function parseCOPInput(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return '';
  return Number(digits);
}
