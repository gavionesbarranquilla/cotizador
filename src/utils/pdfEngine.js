import {
  buildPdfFileName,
  formatCOP,
  formatCOPFull,
  formatNumberCO,
  formatPhoneDisplay
} from './formatters.js';

export async function generateQuotePdfBlob(element) {
  if (!element) {
    throw new Error('No se encontró la plantilla del PDF para renderizar.');
  }

  // Lazy-load heavy PDF engines on demand so initial mobile PWA load is instant
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf')
  ]);

  // Measure indivisible blocks before capture for row-safe multi-page pagination
  const rootRect = element.getBoundingClientRect();
  const domHeight = element.scrollHeight || rootRect.height || 1056;
  const domWidth = element.scrollWidth || rootRect.width || 816;
  const blockEls = Array.from(element.querySelectorAll('[data-pdf-block="true"]'));
  const blocks = blockEls.map((el) => {
    const r = el.getBoundingClientRect();
    return {
      top: Math.max(0, r.top - rootRect.top),
      bottom: Math.max(0, r.bottom - rootRect.top)
    };
  });

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor: '#FFFFFF',
    logging: false,
    scrollX: 0,
    scrollY: 0,
    windowWidth: domWidth,
    windowHeight: domHeight
  });

  // Letter size in points: 612 x 792 pt (8.5 x 11 inches)
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'letter',
    compress: true
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Single-page fast path (fits 1 to 4 items cleanly on one unified Letter sheet)
  if (canvas.height / canvas.width <= (pageHeight / pageWidth) * 1.16) {
    const imgData = canvas.toDataURL('image/jpeg', 0.94);
    const imgRatio = canvas.width / canvas.height;
    let renderW = pageWidth;
    let renderH = pageWidth / imgRatio;
    let offsetX = 0;

    if (renderH > pageHeight) {
      renderH = pageHeight;
      renderW = pageHeight * imgRatio;
      offsetX = (pageWidth - renderW) / 2;
    }

    pdf.addImage(imgData, 'JPEG', offsetX, 0, renderW, renderH, undefined, 'FAST');
  } else {
    // Row-safe multi-page pagination: never slice through the middle of a table row or card
    const scaleCanvasPerDom = canvas.height / domHeight;
    const maxDomSliceFirst = (pageHeight / pageWidth) * domWidth - 14;
    const maxDomSliceNext = ((pageHeight - 36) / pageWidth) * domWidth;

    let cursorDomY = 0;
    let pageIndex = 0;

    while (cursorDomY < domHeight - 4) {
      const maxSlice = pageIndex === 0 ? maxDomSliceFirst : maxDomSliceNext;
      let targetEndDomY = Math.min(domHeight, cursorDomY + maxSlice);

      if (targetEndDomY < domHeight - 4) {
        // Check if any indivisible block straddles targetEndDomY
        const straddling = blocks.find(
          (b) => b.top > cursorDomY + 40 && b.top < targetEndDomY && b.bottom > targetEndDomY
        );
        if (straddling) {
          targetEndDomY = Math.max(cursorDomY + 80, straddling.top - 4);
        }
      }

      const sliceCanvasY = Math.round(cursorDomY * scaleCanvasPerDom);
      const sliceCanvasH = Math.min(
        canvas.height - sliceCanvasY,
        Math.max(1, Math.round((targetEndDomY - cursorDomY) * scaleCanvasPerDom))
      );

      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = sliceCanvasH;
      const ctx = sliceCanvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(
        canvas,
        0,
        sliceCanvasY,
        canvas.width,
        sliceCanvasH,
        0,
        0,
        canvas.width,
        sliceCanvasH
      );

      if (pageIndex > 0) {
        pdf.addPage('letter', 'portrait');
      }

      const sliceImg = sliceCanvas.toDataURL('image/jpeg', 0.94);
      const renderH = (sliceCanvasH / canvas.width) * pageWidth;
      const topOffset = pageIndex === 0 ? 0 : 18;
      pdf.addImage(sliceImg, 'JPEG', 0, topOffset, pageWidth, renderH, undefined, 'FAST');

      cursorDomY = targetEndDomY;
      pageIndex += 1;
      if (pageIndex > 15) break; // safety guard
    }
  }

  const rawBlob = pdf.output('blob');
  return new Blob([rawBlob], { type: 'application/pdf' });
}

export function triggerPdfDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export function buildWhatsAppSummaryText({ quote, company, advisor, totals, shareUrl }) {
  const client = quote.clientName?.trim() || 'Cliente';
  const subject = quote.subject?.trim() ? `\nAsunto: ${quote.subject.trim()}` : '';
  const itemsCount = (quote.items || []).length;
  const itemsWord = itemsCount === 1 ? 'ítem' : 'ítems';
  const discountNote =
    totals.discountPercent > 0
      ? ` (incluye dcto. ${formatNumberCO(totals.discountPercent, 2)}%: -${formatCOP(
          totals.discountAmount
        )})`
      : '';
  const linkBlock = shareUrl
    ? `\n\n📄 *Ver y descargar cotización oficial en PDF:*\n${shareUrl}`
    : '';

  return (
    `Hola ${client}, cordial saludo. ` +
    `Le compartimos la cotización No. ${quote.consecutive} de *${company.name}*.` +
    `${subject}\n` +
    `Resumen: ${itemsCount} ${itemsWord} · Total cotizado (IVA incluido)${discountNote}: *${formatCOPFull(
      totals.total
    )}*.` +
    `${linkBlock}\n\n` +
    `Quedamos atentos a cualquier inquietud.\n` +
    `Atentamente, ${advisor.name} · Tel/WhatsApp: ${formatPhoneDisplay(company.phone)}`
  );
}

export function canSharePdfFiles(file) {
  if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) {
    return false;
  }
  try {
    const testFile =
      file || new File([new Uint8Array([37, 80, 68, 70])], 'test.pdf', { type: 'application/pdf' });
    return navigator.canShare({ files: [testFile] });
  } catch {
    return false;
  }
}

export async function shareQuotePdfNative({ file, blob, quote, company, advisor, totals }) {
  const fileName = buildPdfFileName(quote.consecutive, quote.clientName);
  const pdfFile = file || new File([blob], fileName, { type: 'application/pdf' });
  const text = buildWhatsAppSummaryText({ quote, company, advisor, totals });

  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }

  if (canSharePdfFiles(pdfFile)) {
    await navigator.share({
      files: [pdfFile]
    });
    return { shared: true, fileName, textCopied: true };
  }

  triggerPdfDownload(blob || pdfFile, fileName);
  return {
    shared: false,
    fileName,
    reason: !window.isSecureContext ? 'insecure_http' : 'unsupported'
  };
}

export function openWhatsAppToNumber({ phoneDigits, quote, company, advisor, totals, shareUrl }) {
  const clean = String(phoneDigits || '').replace(/\D/g, '');
  const fullNumber = clean.startsWith('57') && clean.length >= 12 ? clean : `57${clean}`;
  const text = buildWhatsAppSummaryText({ quote, company, advisor, totals, shareUrl });
  const url = `https://wa.me/${fullNumber}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  return url;
}
