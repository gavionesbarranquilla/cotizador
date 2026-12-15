import { DEFAULT_CONDITIONS } from '../data/catalog.js';

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deflateBytes(inputBytes) {
  const cs = new CompressionStream('deflate-raw');
  const writer = cs.writable.getWriter();
  writer.write(inputBytes);
  writer.close();
  const out = await new Response(cs.readable).arrayBuffer();
  return new Uint8Array(out);
}

async function inflateBytes(compressedBytes) {
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  writer.write(compressedBytes);
  writer.close();
  const out = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(out);
}

function minifyQuotePayload(quote, companyExtras = {}) {
  const activeExtra = companyExtras[quote.companyId] || {};
  const cleanExtra = {};
  if (activeExtra.email?.trim()) cleanExtra.e = activeExtra.email.trim();
  if (activeExtra.address?.trim()) cleanExtra.a = activeExtra.address.trim();
  if (activeExtra.website?.trim()) cleanExtra.w = activeExtra.website.trim();

  const cond = quote.conditions || {};
  const payload = {
    v: 2,
    co: quote.companyId,
    ad: quote.advisorId,
    no: quote.consecutive,
    dt: quote.date,
    cn: quote.clientName || '',
    cc: quote.clientCity || '',
    sb: quote.subject || '',
    it: (quote.items || []).map((item) => {
      const compact = {
        c: item.categoryId,
        q: Number(item.quantity) || 0,
        p: Math.round(Number(item.unitPrice) || 0)
      };
      if (item.calibre) compact.k = item.calibre;
      if (item.mesh) compact.m = item.mesh;
      if (item.height) compact.h = String(item.height);
      if (item.dimension) compact.d = item.dimension;
      if (item.unit && item.categoryId === 'custom') compact.u = item.unit;
      if (item.customTitle) compact.t = item.customTitle;
      if (item.customDescription) compact.s = item.customDescription;
      if (item.extraNote) compact.n = item.extraNote;
      return compact;
    }),
    cd: {
      p: cond.paymentTerms || DEFAULT_CONDITIONS.paymentTerms,
      d: cond.deliveryTime || DEFAULT_CONDITIONS.deliveryTime,
      f: cond.freight || DEFAULT_CONDITIONS.freight,
      v: cond.validity || DEFAULT_CONDITIONS.validity,
      g: cond.warranty || DEFAULT_CONDITIONS.warranty
    }
  };

  if (quote.clientNit?.trim()) payload.nt = quote.clientNit.trim();
  if (quote.clientPhone?.trim()) payload.ph = quote.clientPhone.trim();
  if (Number(quote.discountPercent) > 0) payload.dp = Number(quote.discountPercent);
  if (quote.observations?.trim()) payload.ob = quote.observations.trim();

  if (Object.keys(cleanExtra).length > 0) {
    payload.ex = cleanExtra;
  }

  return payload;
}

function expandQuotePayload(payload) {
  if (!payload || typeof payload !== 'object' || !Array.isArray(payload.it)) {
    throw new Error('Enlace de cotización inválido.');
  }

  const quote = {
    id: null,
    companyId: payload.co || 'gaviones_baq',
    advisorId: payload.ad || 'freddy',
    consecutive: payload.no || '',
    date: payload.dt || '',
    clientName: payload.cn || '',
    clientNit: payload.nt || '',
    clientCity: payload.cc || '',
    clientPhone: payload.ph || '',
    subject: payload.sb || '',
    discountPercent: Number(payload.dp) || 0,
    observations: payload.ob || '',
    items: payload.it.map((item, idx) => ({
      id: `shared_${idx}`,
      categoryId: item.c || 'custom',
      quantity: Number(item.q) || 0,
      unitPrice: Number(item.p) || 0,
      calibre: item.k || '',
      mesh: item.m || '',
      height: item.h || '',
      dimension: item.d || '',
      unit: item.u || 'Unidad',
      customTitle: item.t || '',
      customDescription: item.s || '',
      extraNote: item.n || ''
    })),
    conditions: {
      paymentPreset: 'manual',
      paymentTerms: payload.cd?.p || DEFAULT_CONDITIONS.paymentTerms,
      deliveryTime: payload.cd?.d || DEFAULT_CONDITIONS.deliveryTime,
      freight: payload.cd?.f || DEFAULT_CONDITIONS.freight,
      validity: payload.cd?.v || DEFAULT_CONDITIONS.validity,
      warranty: payload.cd?.g || DEFAULT_CONDITIONS.warranty
    }
  };

  const companyExtras = {};
  if (payload.ex) {
    companyExtras[quote.companyId] = {
      email: payload.ex.e || '',
      address: payload.ex.a || '',
      website: payload.ex.w || ''
    };
  }

  return { quote, companyExtras };
}

export async function encodeQuoteToShareUrl(quote, companyExtras = {}) {
  const payload = minifyQuotePayload(quote, companyExtras);
  const jsonBytes = new TextEncoder().encode(JSON.stringify(payload));

  let token = '';
  try {
    if (typeof CompressionStream !== 'undefined') {
      const compressed = await deflateBytes(jsonBytes);
      token = `z.${bytesToBase64Url(compressed)}`;
    } else {
      token = `j.${bytesToBase64Url(jsonBytes)}`;
    }
  } catch {
    token = `j.${bytesToBase64Url(jsonBytes)}`;
  }

  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://gavionesbarranquilla.github.io/cotizador/';
  return `${baseUrl}?ver=${token}`;
}

export async function decodeQuoteFromShareParam(param) {
  if (!param || typeof param !== 'string') return null;

  let jsonStr = '';
  if (param.startsWith('z.')) {
    const bytes = base64UrlToBytes(param.slice(2));
    const inflated = await inflateBytes(bytes);
    jsonStr = new TextDecoder().decode(inflated);
  } else if (param.startsWith('j.')) {
    const bytes = base64UrlToBytes(param.slice(2));
    jsonStr = new TextDecoder().decode(bytes);
  } else {
    const bytes = base64UrlToBytes(param);
    jsonStr = new TextDecoder().decode(bytes);
  }

  const parsed = JSON.parse(jsonStr);
  return expandQuotePayload(parsed);
}
