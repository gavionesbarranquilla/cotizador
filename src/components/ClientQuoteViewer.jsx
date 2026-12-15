import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  MessageCircle,
  ShieldCheck,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { getAdvisorById, getCompanyById } from '../data/catalog';
import {
  buildPdfFileName,
  computeQuoteTotals,
  formatCOPFull,
  formatPhoneDisplay
} from '../utils/formatters';
import { generateQuotePdfBlob, triggerPdfDownload } from '../utils/pdfEngine';
import QuotePdfTemplate from './QuotePdfTemplate';

export default function ClientQuoteViewer({
  quote,
  publicAssetsMap = {},
  companyExtras = {}
}) {
  const hiddenCaptureRef = useRef(null);
  const previewContainerRef = useRef(null);
  const [scale, setScale] = useState(0.45);
  const [zoomFull, setZoomFull] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const company = getCompanyById(quote.companyId);
  const advisor = getAdvisorById(quote.advisorId);
  const totals = computeQuoteTotals(quote.items || [], quote.discountPercent || 0);
  const fileName = buildPdfFileName(quote.consecutive, quote.clientName);

  useEffect(() => {
    document.title = `Cotización ${quote.consecutive} — ${company.name}`;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', company.primaryColor);
  }, [quote.consecutive, company.name, company.primaryColor]);

  useEffect(() => {
    const updateScale = () => {
      if (!previewContainerRef.current) return;
      const availableW = previewContainerRef.current.clientWidth - 20;
      const nextScale = Math.min(1, Math.max(0.32, availableW / 816));
      setScale(nextScale);
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (previewContainerRef.current) ro.observe(previewContainerRef.current);
    return () => ro.disconnect();
  }, []);

  const handleDownloadPdf = async () => {
    try {
      setDownloading(true);
      const blob = await generateQuotePdfBlob(hiddenCaptureRef.current);
      triggerPdfDownload(blob, fileName);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 5000);
    } finally {
      setDownloading(false);
    }
  };

  const handleContactWhatsApp = () => {
    const msg =
      `Hola ${advisor.name}, acabo de revisar la cotización No. ${quote.consecutive} ` +
      `de ${company.name} por ${formatCOPFull(totals.total)}. Quisiera confirmar detalles.`;
    window.open(
      `https://wa.me/57${company.phone}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const activeScale = zoomFull ? 1 : scale;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Off-screen exact Letter capture */}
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
          assetsMap={{}}
          publicAssetsMap={publicAssetsMap}
          companyExtras={companyExtras}
        />
      </div>

      {/* Branded Client Header */}
      <header
        className="sticky top-0 z-30 shadow-md safe-top"
        style={{ backgroundColor: company.primaryColor, color: company.textOnPrimary }}
      >
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-extrabold uppercase tracking-widest opacity-85 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Cotización Oficial · No. {quote.consecutive}
            </div>
            <h1 className="text-sm font-black truncate">{company.name}</h1>
          </div>

          <button
            type="button"
            onClick={() => setZoomFull((z) => !z)}
            className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-black/15 active:scale-95 flex-shrink-0"
          >
            {zoomFull ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
            {zoomFull ? 'Ajustar' : 'Zoom'}
          </button>
        </div>
      </header>

      {/* Main Client Actions + Live Official Document */}
      <main className="flex-1 pb-10">
        <div className="max-w-lg mx-auto px-4 pt-4 space-y-2.5">
          {downloaded && (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              PDF descargado: {fileName}
            </div>
          )}

          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPdf}
            className="w-full py-4 px-4 rounded-2xl font-extrabold text-sm shadow-md flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-65"
            style={{
              backgroundColor: company.primaryColor,
              color: company.textOnPrimary
            }}
          >
            {downloading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Download className="w-5 h-5" />
            )}
            <span>
              {downloading
                ? 'Generando PDF en alta resolución...'
                : 'Descargar Cotización en PDF'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleContactWhatsApp}
            className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-sm flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <MessageCircle className="w-4 h-4" />
            Responder / Aprobar por WhatsApp ({formatPhoneDisplay(company.phone)})
          </button>
        </div>

        {/* Full Official Letter Sheet Preview */}
        <div ref={previewContainerRef} className="mt-4 px-2.5">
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
                  assetsMap={{}}
                  publicAssetsMap={publicAssetsMap}
                  companyExtras={companyExtras}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
