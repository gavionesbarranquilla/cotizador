import Dexie from 'dexie';
import {
  buildPriceMemoryKey,
  buildPriceMemoryLabel,
  computeQuoteTotals,
  getDateStamp
} from '../utils/formatters.js';

export const db = new Dexie('CotizadorExpressDB');

// Keep v1 untouched and add v2 indexing `status` seamlessly with zero data loss
db.version(1).stores({
  quotes: '++id, consecutive, date, companyId, clientName, createdAt, updatedAt',
  assets: 'key, category, updatedAt',
  priceMemory: 'key, categoryId, updatedAt',
  settings: 'key'
});

db.version(2).stores({
  quotes: '++id, consecutive, date, companyId, clientName, status, createdAt, updatedAt',
  assets: 'key, category, updatedAt',
  priceMemory: 'key, categoryId, updatedAt',
  settings: 'key'
});

export async function getNextConsecutive(isoDate) {
  const stamp = getDateStamp(isoDate);
  const prefix = `${stamp}-`;
  const allQuotes = await db.quotes.toArray();
  let maxSeq = 0;
  for (const q of allQuotes) {
    if (typeof q.consecutive === 'string' && q.consecutive.startsWith(prefix)) {
      const seqPart = q.consecutive.slice(prefix.length);
      const parsed = parseInt(seqPart, 10);
      if (!Number.isNaN(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
}

export async function savePriceMemoriesFromItems(items = []) {
  const now = new Date().toISOString();
  const records = [];
  for (const item of items) {
    const unitPrice = Number(item.unitPrice);
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) continue;
    const key = buildPriceMemoryKey(item);
    if (!key) continue;
    records.push({
      key,
      categoryId: item.categoryId,
      unitPrice: Math.round(unitPrice),
      label: buildPriceMemoryLabel(item),
      updatedAt: now
    });
  }
  if (records.length > 0) {
    await db.priceMemory.bulkPut(records);
  }
}

export async function getRememberedPrice(item) {
  const key = buildPriceMemoryKey(item);
  if (!key) return null;
  return (await db.priceMemory.get(key)) || null;
}

export async function saveQuote(quoteData) {
  const now = new Date().toISOString();
  const totals = computeQuoteTotals(quoteData.items || [], quoteData.discountPercent || 0);

  const record = {
    ...quoteData,
    status: quoteData.status || 'pending',
    grossSubtotal: totals.grossSubtotal,
    discountPercent: totals.discountPercent,
    discountAmount: totals.discountAmount,
    subtotal: totals.subtotal,
    iva: totals.iva,
    total: totals.total,
    updatedAt: now,
    createdAt: quoteData.createdAt || now
  };

  let id;
  if (record.id) {
    await db.quotes.put(record);
    id = record.id;
  } else {
    const { id: _unused, ...toInsert } = record;
    id = await db.quotes.add(toInsert);
  }

  await savePriceMemoriesFromItems(record.items || []);
  return { ...record, id };
}

export async function updateQuoteStatus(id, status) {
  if (!id) return;
  await db.quotes.update(id, {
    status,
    updatedAt: new Date().toISOString()
  });
}

export async function getAllQuotes() {
  const list = await db.quotes.toArray();
  return list.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
}

export async function deleteQuote(id) {
  await db.quotes.delete(id);
}

export async function saveAsset(key, category, dataUrl, fileName = '') {
  const record = {
    key,
    category,
    dataUrl,
    fileName,
    updatedAt: new Date().toISOString()
  };
  await db.assets.put(record);
  return record;
}

export async function deleteAsset(key) {
  await db.assets.delete(key);
}

export async function getAllAssetsMap() {
  const rows = await db.assets.toArray();
  const map = {};
  for (const row of rows) {
    map[row.key] = row;
  }
  return map;
}

export async function getCompanyExtras() {
  const rec = await db.settings.get('company_extras');
  return rec?.value || {};
}

export async function saveCompanyExtras(extrasMap) {
  await db.settings.put({
    key: 'company_extras',
    value: extrasMap,
    updatedAt: new Date().toISOString()
  });
}

export async function exportFullBackup(includeAssets = true) {
  const quotes = await db.quotes.toArray();
  const priceMemory = await db.priceMemory.toArray();
  const settings = await db.settings.toArray();
  const assets = includeAssets ? await db.assets.toArray() : [];
  return {
    app: 'CotizadorExpressGaviones',
    version: 2,
    exportedAt: new Date().toISOString(),
    quotes,
    priceMemory,
    settings,
    assets
  };
}

export async function importFullBackup(payload) {
  if (!payload || payload.app !== 'CotizadorExpressGaviones') {
    throw new Error('Archivo de respaldo no válido.');
  }
  await db.transaction('rw', db.quotes, db.priceMemory, db.settings, db.assets, async () => {
    if (Array.isArray(payload.quotes) && payload.quotes.length > 0) {
      await db.quotes.bulkPut(payload.quotes);
    }
    if (Array.isArray(payload.priceMemory) && payload.priceMemory.length > 0) {
      await db.priceMemory.bulkPut(payload.priceMemory);
    }
    if (Array.isArray(payload.settings) && payload.settings.length > 0) {
      await db.settings.bulkPut(payload.settings);
    }
    if (Array.isArray(payload.assets) && payload.assets.length > 0) {
      await db.assets.bulkPut(payload.assets);
    }
  });
  return {
    quotesCount: payload.quotes?.length || 0,
    pricesCount: payload.priceMemory?.length || 0,
    assetsCount: payload.assets?.length || 0
  };
}
