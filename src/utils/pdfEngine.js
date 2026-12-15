import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { buildPdfFileName, formatCOPFull, formatPhoneDisplay } from './formatters';

export async function generateQuotePdfBlob(element) {
  if (!element) {
    throw new Error('No se encontró la plantilla del PDF para renderizar.');
  }

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor: '#FFFFFF',
    logging: false,
    scrollX: 0,
    scrollY: 0,
    windowWidth: element.scrollWidth || 816,
    windowHeight: element.scrollHeight || 1056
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
  const imgData = canvas.toDataURL('image/jpeg', 0.94);

  const imgRatio = canvas.width / canvas.height;
  const pageRatio = pageWidth / pageHeight;

  // Keep single-page quotes crisp and unified on one Letter page
  if (canvas.height / canvas.width <= (pageHeight / pageWidth) * 1.18) {
    let renderW = pageWidth;
    let renderH = pageWidth / imgRatio;
    let offsetX = 0;
    let offsetY = 0;

    if (renderH > pageHeight) {
      renderH = pageHeight;
      renderW = pageHeight * imgRatio;
      offsetX = (pageWidth - renderW) / 2;
    } else if (renderH < pageHeight && imgRatio > pageRatio) {
      offsetY = 0;
    }

    pdf.addImage(imgData, 'JPEG', offsetX, offsetY, renderW, renderH, undefined, 'FAST');
  } else {
    // Multi-page fallback for very long quotes
    const renderW = pageWidth;
    const renderH = pageWidth / imgRatio;
    let heightLeft = renderH;
    let position = 0;

    pdf.addImage(imgData, 'JPEG', 0, position, renderW, renderH, undefined, 'FAST');
    heightLeft -= pageHeight;

    while (heightLeft > 5) {
      position -= pageHeight;
      pdf.addPage('letter', 'portrait');
      pdf.addImage(imgData, 'JPEG', 0, position, renderW, renderH, undefined, 'FAST');
      heightLeft -= pageHeight;
    }
  }

  // Ensure explicit application/pdf MIME type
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
  const linkBlock = shareUrl
    ? `\n\n📄 *Ver y descargar cotización oficial en PDF:*\n${shareUrl}`
    : '';

  return (
    `Hola ${client}, cordial saludo. ` +
    `Le compartimos la cotización No. ${quote.consecutive} de *${company.name}*.` +
    `${subject}\n` +
    `Resumen: ${itemsCount} ${itemsWord} · Total cotizado (IVA incluido): *${formatCOPFull(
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

  // Copy greeting text to clipboard silently (non-blocking) so user can optionally paste as caption
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }

  if (canSharePdfFiles(pdfFile)) {
    // IMPORTANT for Android WhatsApp:
    // Share ONLY { files: [pdfFile] } without `text`!
    // Passing both `files` and `text` causes Android WhatsApp to prioritize EXTRA_TEXT and drop the PDF attachment.
    await navigator.share({
      files: [pdfFile]
    });
    return { shared: true, fileName, textCopied: true };
  }

  // Fallback when browser does not support Web Share with files (e.g., desktop or non-HTTPS LAN IP)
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
