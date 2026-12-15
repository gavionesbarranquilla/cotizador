import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Link2,
  Loader2,
  MessageCircle,
  Paperclip,
  Share2,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { getAdvisorById, getCompanyById } from '../data/catalog';
import { buildPdfFileName, computeQuoteTotals, formatCOPFull } from '../utils/formatters';
import {
  buildWhatsAppSummaryText,
  canSharePdfFiles,
  generateQuotePdfBlob,
  openWhatsAppToNumber,
  shareQuotePdfNative,
  triggerPdfDownload
} from '../utils/pdfEngine';
import { encodeQuoteToShareUrl } from '../utils/shareLink';
import QuotePdfTemplate from './QuotePdfTemplate';

export default function QuotePreviewModal({
  quote,
  assetsMap = {},
  publicAssetsMap = {},
  companyExtras = {},
  onQuoteShared,
  onClose
}) {
  const hiddenCaptureRef = useRef(null);
  const previewContainerRef = useRef(null);
  const [scale, setScale] = useState(0.45);
  const [zoomFull, setZoomFull] = useState(false);
  const [busyAction, setBusyAction] = useState(null);
  const [waNumber, setWaNumber] = useState(quote?.clientPhone || '');
  const [shareUrl, setShareUrl] = useState('');
  const [feedback, setFeedback] = useState(null);

  // Pre-generated PDF File cache so navigator.share() fires SYNCHRONOUSLY inside user tap gesture
  const [preparedPdf, setPreparedPdf] = useState(null);
  const [preparingPdf, setPreparingPdf] = useState(true);

  useEffect(() => {
    const updateScale = () => {
      if (!previewContainerRef.current) return;
      const availableW = previewContainerRef.current.clientWidth - 24;
      const nextScale = Math.min(1, Math.max(0.32, availableW / 816));
      setScale(nextScale);
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (previewContainerRef.current) ro.observe(previewContainerRef.current);
    return () => ro.disconnect();
  }, []);

  // Pre-generate instant shareable quote URL
  useEffect(() => {
    if (!quote) return;
    let active = true;
    encodeQuoteToShareUrl(quote, companyExtras)
      .then((url) => {
        if (active) setShareUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [quote, companyExtras]);

  // Pre-generate PDF right after off-screen template mounts
  useEffect(() => {
    if (!quote) return;
    let cancelled = false;
    setPreparingPdf(true);
    setPreparedPdf(null);

    const timer = setTimeout(async () => {
      try {
        if (!hiddenCaptureRef.current) return;
        const blob = await generateQuotePdfBlob(hiddenCaptureRef.current);
        if (cancelled) return;
        const fName = buildPdfFileName(quote.consecutive, quote.clientName);
        const file = new File([blob], fName, { type: 'application/pdf' });
        setPreparedPdf({ blob, file, fileName: fName });
      } catch {
        // Retries lazily on action click
      } finally {
        if (!cancelled) setPreparingPdf(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [quote, assetsMap, publicAssetsMap, companyExtras]);

  if (!quote) return null;

  const company = getCompanyById(quote.companyId);
  const advisor = getAdvisorById(quote.advisorId);
  const totals = computeQuoteTotals(quote.items || [], quote.discountPercent || 0);
  const fileName = buildPdfFileName(quote.consecutive, quote.clientName);
  const isInsecureHttp = typeof window !== 'undefined' && !window.isSecureContext;
  const nativeFileShareSupported = canSharePdfFiles(preparedPdf?.file);

  const showToast = (msg, type = 'success') => {
    setFeedback({ msg, type });
    setTimeout(() => setFeedback(null), 6500);
  };

  const ensurePdfReady = async () => {
    if (preparedPdf?.blob && preparedPdf?.file) {
      return preparedPdf;
    }
    const blob = await generateQuotePdfBlob(hiddenCaptureRef.current);
    const file = new File([blob], fileName, { type: 'application/pdf' });
    const next = { blob, file, fileName };
    setPreparedPdf(next);
    return next;
  };

  // OPTION 1: Share hard-copy PDF file attachment to WhatsApp contacts
  const handleSharePdfAttachment = async () => {
    try {
      if (preparedPdf?.file) {
        const result = await shareQuotePdfNative({
          file: preparedPdf.file,
          blob: preparedPdf.blob,
          quote,
          company,
          advisor,
          totals
        });
        if (result.shared) {
          onQuoteShared?.(quote.id);
          showToast(
            'Archivo PDF enviado. (El texto de saludo quedó copiado por si deseas pegarlo).'
          );
        } else if (result.reason === 'insecure_http') {
          showToast(
            `En conexión local HTTP Android bloquea adjuntar archivos directos; descargamos ${result.fileName}.`
          );
        } else {
          showToast(
            `Este navegador no soporta compartir archivos directos; descargamos ${result.fileName} en tu dispositivo.`
          );
        }
        return;
      }

      setBusyAction('share');
      const ready = await ensurePdfReady();
      const result = await shareQuotePdfNative({
        file: ready.file,
        blob: ready.blob,
        quote,
        company,
        advisor,
        totals
      });
      if (result.shared) {
        onQuoteShared?.(quote.id);
        showToast('Archivo PDF compartido correctamente.');
      } else {
        showToast(`Descargamos ${result.fileName} para que lo adjuntes en WhatsApp.`);
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        if (preparedPdf?.blob) {
          triggerPdfDownload(preparedPdf.blob, fileName);
          showToast(
            `No se abrió el menú de compartir; descargamos ${fileName} en Descargas.`,
            'error'
          );
        } else {
          showToast('No se pudo compartir el archivo PDF. Usa Descargar PDF.', 'error');
        }
      }
    } finally {
      setBusyAction(null);
    }
  };

  // OPTION 2A: Send direct official link to an unsaved +57 WhatsApp number
  const handleSendLinkToNewNumber = async () => {
    const digits = waNumber.replace(/\D/g, '');
    if (digits.length < 10) {
      showToast('Digita un número de celular colombiano válido (10 dígitos).', 'error');
      return;
    }
    const url = shareUrl || (await encodeQuoteToShareUrl(quote, companyExtras));
    openWhatsAppToNumber({
      phoneDigits: digits,
      quote,
      company,
      advisor,
      totals,
      shareUrl: url
    });
    onQuoteShared?.(quote.id);
    showToast(
      `WhatsApp abierto con +57 ${digits} con el resumen y el enlace directo para ver/descargar el PDF.`
    );
  };

  // OPTION 2B: Share direct link via native share sheet (any contact or app)
  const handleShareLinkToContacts = async () => {
    const url = shareUrl || (await encodeQuoteToShareUrl(quote, companyExtras));
    const text = buildWhatsAppSummaryText({
      quote,
      company,
      advisor,
      totals,
      shareUrl: url
    });
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Cotización ${quote.consecutive} - ${company.name}`,
          text
        });
        onQuoteShared?.(quote.id);
        showToast('Enlace de cotización compartido.');
        return;
      }
      await navigator.clipboard.writeText(text);
      showToast('Mensaje con enlace copiado. Pégalo en WhatsApp o correo.');
    } catch (err) {
      if (err?.name !== 'AbortError') {
        showToast('No se pudo compartir el enlace. Usa "Copiar enlace".', 'error');
      }
    }
  };

  // OPTION 2C: Copy direct quote link only
  const handleCopyDirectLink = async () => {
    try {
      const url = shareUrl || (await encodeQuoteToShareUrl(quote, companyExtras));
      await navigator.clipboard.writeText(url);
      showToast('Enlace directo copiado. Al abrirlo tu cliente verá y descargará el PDF oficial.');
    } catch {
      showToast('No se pudo copiar el enlace automáticamente.', 'error');
    }
  };

  const handleCopyGreeting = async () => {
    const text = buildWhatsAppSummaryText({ quote, company, advisor, totals });
    try {
      await navigator.clipboard.writeText(text);
      showToast('Saludo copiado al portapapeles.');
    } catch {
      showToast('No se pudo copiar automáticamente.', 'error');
    }
  };

  // OPTION 3: Direct PDF Download
  const handleDownloadOnly = async () => {
    try {
      setBusyAction('download');
      const ready = await ensurePdfReady();
      triggerPdfDownload(ready.blob, ready.fileName);
      showToast(`PDF guardado en Descargas: ${ready.fileName}`);
    } catch {
      showToast('No se pudo generar el PDF.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const activeScale = zoomFull ? 1 : scale;

  return (
    <div className="fixed inset-0 z-50 bg-slate-100 flex flex-col">
      {/* Off-screen exact 816px Letter template strictly for crisp scale:2x html2canvas PDF capture */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-10000px',
          top: '0px',
          width: '816px',
          pointerEvents: 'none',
          zIndex: -1
        }}
      >
        <QuotePdfTemplate
          ref={hiddenCaptureRef}
          quote={quote}
          assetsMap={assetsMap}
          publicAssetsMap={publicAssetsMap}
          companyExtras={companyExtras}
        />
      </div>

      {/* Top Bar */}
      <header
        className="px-4 py-3 flex items-center justify-between shadow-sm safe-top"
        style={{ backgroundColor: company.primaryColor, color: company.textOnPrimary }}
      >
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1.5 text-sm font-bold px-2 py-1.5 rounded-xl bg-black/15 active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>

        <div className="text-center min-w-0 px-2">
          <div className="text-xs font-extrabold truncate">No. {quote.consecutive}</div>
          <div className="text-[11px] opacity-85 truncate">{formatCOPFull(totals.total)}</div>
        </div>

        <button
          type="button"
          onClick={() => setZoomFull((z) => !z)}
          className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-black/15 active:scale-95"
          aria-label="Cambiar zoom"
        >
          {zoomFull ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
          {zoomFull ? 'Ajustar' : 'Zoom'}
        </button>
      </header>

      {/* Scrollable Preview + Clear 2-Way Send Panel */}
      <div className="flex-1 overflow-y-auto pb-8">
        {feedback && (
          <div
            className={`mx-4 mt-3 p-3 rounded-2xl text-xs font-bold flex items-start gap-2 shadow-sm ${
              feedback.type === 'error'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{feedback.msg}</span>
          </div>
        )}

        <div className="max-w-lg mx-auto px-4 pt-4 space-y-3.5">
          {isInsecureHttp && (
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-[11px] text-amber-950 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong>Modo prueba local (HTTP):</strong> para adjuntar el archivo PDF directo en
                WhatsApp abre tu app en <strong>HTTPS</strong> (`appcotizacion.netlify.app`).
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* OPCIÓN 1: ARCHIVO PDF ADJUNTO (COPIA DURA)                 */}
          {/* ========================================================== */}
          <div className="bg-white rounded-3xl p-4 border-2 shadow-sm space-y-2.5" style={{ borderColor: company.borderColor }}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider mb-1"
                  style={{
                    backgroundColor: company.softBg,
                    color: company.accentTextOnLight
                  }}
                >
                  <Paperclip className="w-3 h-3" />
                  Opción 1 · Archivo PDF (Copia dura)
                </span>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Adjuntar documento PDF a un contacto
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  Ideal cuando el cliente <strong>ya está en tus chats o contactos</strong> de
                  WhatsApp. Envía el archivo <code>.pdf</code> directamente adjunto.
                </p>
              </div>
              <div
                className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: company.softBg, color: company.accentTextOnLight }}
              >
                <FileText className="w-5 h-5" />
              </div>
            </div>

            <button
              type="button"
              disabled={preparingPdf || !!busyAction}
              onClick={handleSharePdfAttachment}
              className="w-full py-3.5 px-4 rounded-2xl font-extrabold text-sm shadow-md flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-65"
              style={{
                backgroundColor: company.primaryColor,
                color: company.textOnPrimary
              }}
            >
              {preparingPdf || busyAction === 'share' ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Paperclip className="w-5 h-5" />
              )}
              <span>
                {preparingPdf
                  ? 'Preparando archivo PDF HD...'
                  : 'Enviar archivo PDF adjunto (WhatsApp)'}
              </span>
            </button>

            <div className="flex items-center justify-between px-0.5 text-[11px] text-slate-500">
              <span>
                {preparingPdf
                  ? 'Generando PDF Carta 2x...'
                  : nativeFileShareSupported
                    ? '✓ Adjunta el archivo .pdf directo al chat elegido'
                    : '✓ PDF listo (descarga en PC / adjunto directo en Android)'}
              </span>
              <button
                type="button"
                onClick={handleCopyGreeting}
                className="font-bold text-slate-700 flex items-center gap-1 underline flex-shrink-0 ml-2"
              >
                <Copy className="w-3 h-3" />
                Copiar saludo
              </button>
            </div>
          </div>

          {/* ========================================================== */}
          {/* OPCIÓN 2: ENLACE DIRECTO (LINK OFICIAL DE COTIZACIÓN)      */}
          {/* ========================================================== */}
          <div className="bg-white rounded-3xl p-4 border-2 border-emerald-200 shadow-sm space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 mb-1">
                  <Link2 className="w-3 h-3" />
                  Opción 2 · Enlace directo (Link)
                </span>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Enviar enlace oficial de la cotización
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  Ideal para <strong>números nuevos sin guardar en contactos</strong>. Tu cliente
                  abre el link, ve la cotización y descarga el PDF con 1 toque.
                </p>
              </div>
              <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0">
                <Link2 className="w-5 h-5" />
              </div>
            </div>

            {/* Direct to unsaved +57 number */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <div className="flex items-center bg-slate-100 border border-slate-300 rounded-xl px-3 text-sm font-extrabold text-slate-700">
                  +57
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value.replace(/[^\d]/g, '').slice(0, 10))}
                  placeholder="Número nuevo (ej. 3001234567)"
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="button"
                disabled={!!busyAction}
                onClick={handleSendLinkToNewNumber}
                className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-60"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar link por WhatsApp a este número (+57)
              </button>
            </div>

            {/* Or share/copy link to any contact */}
            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <button
                type="button"
                onClick={handleShareLinkToContacts}
                className="py-2.5 px-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-extrabold text-[11px] flex items-center justify-center gap-1.5 active:scale-[0.98]"
              >
                <Share2 className="w-3.5 h-3.5" />
                Enviar link a contacto
              </button>

              <button
                type="button"
                onClick={handleCopyDirectLink}
                className="py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-extrabold text-[11px] flex items-center justify-center gap-1.5 active:scale-[0.98]"
              >
                <Copy className="w-3.5 h-3.5" />
                Copiar solo el link
              </button>
            </div>
          </div>

          {/* ========================================================== */}
          {/* OPCIÓN 3: GUARDAR PDF EN EL DISPOSITIVO                    */}
          {/* ========================================================== */}
          <button
            type="button"
            disabled={preparingPdf || !!busyAction}
            onClick={handleDownloadOnly}
            className="w-full py-3.5 px-4 rounded-2xl bg-white border border-slate-300 text-slate-700 font-extrabold text-xs flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60 shadow-sm"
          >
            {busyAction === 'download' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Descargar archivo PDF en este equipo ({fileName})
          </button>
        </div>

        {/* Live Scaled Letter Sheet Preview */}
        <div ref={previewContainerRef} className="mt-5 px-3">
          <div className="max-w-lg mx-auto mb-2 flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Vista previa hoja Carta (Letter)
            </span>
            <span className="text-[11px] font-semibold text-slate-500">
              {preparingPdf ? 'Renderizando HD...' : 'PDF 2x HD listo ✓'}
            </span>
          </div>

          <div className={zoomFull ? 'overflow-x-auto pb-4' : 'flex justify-center'}>
            <div
              style={{
                width: `${816 * activeScale}px`,
                height: `${1056 * activeScale}px`,
                position: 'relative',
                overflow: 'visible'
              }}
            >
              <div
                className="shadow-xl rounded-sm overflow-hidden border border-slate-300"
                style={{
                  width: '816px',
                  transform: `scale(${activeScale})`,
                  transformOrigin: 'top left'
                }}
              >
                <QuotePdfTemplate
                  quote={quote}
                  assetsMap={assetsMap}
                  publicAssetsMap={publicAssetsMap}
                  companyExtras={companyExtras}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
