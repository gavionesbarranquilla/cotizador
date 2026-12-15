import { getCategoryById } from '../data/catalog.js';

export function formatCOP(value) {
  const num = Math.round(Number(value) || 0);
  const formatted = num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$ ${formatted}`;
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

export function computeQuoteTotals(items = []) {
  const subtotal = items.reduce((acc, item) => {
    const { lineTotal } = computeItemMetrics(item);
    return acc + lineTotal;
  }, 0);
  const iva = Math.round(subtotal * 0.19);
  const total = subtotal + iva;
  return { subtotal, iva, total };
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

export function sanitizeFilename(value) {
  return String(value || 'Cliente')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40) || 'Cliente';
}

export function buildPdfFileName(consecutive, clientName) {
  return `Cotizacion_${sanitizeFilename(consecutive)}_${sanitizeFilename(clientName)}.pdf`;
}

export function parseCOPInput(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return '';
  return Number(digits);
}
