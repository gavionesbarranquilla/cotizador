import React, { useCallback, useEffect, useState } from 'react';
import {
  DownloadCloud,
  FilePlus2,
  History,
  Settings2
} from 'lucide-react';
import {
  ALL_REQUIRED_ASSET_KEYS,
  ASSET_GROUPS,
  DEFAULT_CONDITIONS,
  getCompanyById
} from './data/catalog';
import {
  deleteQuote,
  getAllAssetsMap,
  getAllQuotes,
  getCompanyExtras,
  getNextConsecutive,
  saveQuote
} from './db/database';
import { getTodayISO } from './utils/formatters';
import { probePublicAssetAsDataUrl } from './utils/imageHelpers';
import { decodeQuoteFromShareParam } from './utils/shareLink';
import ClientQuoteViewer from './components/ClientQuoteViewer';
import HistoryView from './components/HistoryView';
import QuoteBuilderView from './components/QuoteBuilderView';
import QuotePreviewModal from './components/QuotePreviewModal';
import SettingsResourcesView from './components/SettingsResourcesView';

function createEmptyQuote(consecutive) {
  return {
    id: null,
    companyId: 'gaviones_baq',
    advisorId: 'freddy',
    consecutive: consecutive || `${getTodayISO().replace(/-/g, '')}-001`,
    date: getTodayISO(),
    clientName: '',
    clientCity: 'Barranquilla',
    clientPhone: '',
    subject: 'Suministro de mallas y gaviones',
    items: [],
    conditions: { ...DEFAULT_CONDITIONS }
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState('builder');
  const [quote, setQuote] = useState(() => createEmptyQuote());
  const [quotesHistory, setQuotesHistory] = useState([]);
  const [assetsMap, setAssetsMap] = useState({});
  const [publicAssetsMap, setPublicAssetsMap] = useState({});
  const [companyExtras, setCompanyExtras] = useState({});
  const [previewQuote, setPreviewQuote] = useState(null);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [sharedClientView, setSharedClientView] = useState(null); // { quote, companyExtras }
  const [checkingShareParam, setCheckingShareParam] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).has('ver');
  });

  // Detect client-facing shared quote URL (?ver=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const verParam = params.get('ver');
    if (!verParam) {
      setCheckingShareParam(false);
      return;
    }
    decodeQuoteFromShareParam(verParam)
      .then((decoded) => {
        if (decoded?.quote) setSharedClientView(decoded);
      })
      .catch(() => {})
      .finally(() => setCheckingShareParam(false));
  }, []);

  const loadAllData = useCallback(async () => {
    const [allQuotes, allAssets, extras, nextConsec] = await Promise.all([
      getAllQuotes(),
      getAllAssetsMap(),
      getCompanyExtras(),
      getNextConsecutive(getTodayISO())
    ]);
    setQuotesHistory(allQuotes);
    setAssetsMap(allAssets);
    setCompanyExtras(extras);
    setQuote((prev) => (prev.id || prev.items.length > 0 ? prev : { ...prev, consecutive: nextConsec }));
  }, []);

  // Probe optional static files in public/assets/...
  useEffect(() => {
    let active = true;
    const allItems = [
      ...ASSET_GROUPS.logos.items,
      ...ASSET_GROUPS.firmas.items,
      ...ASSET_GROUPS.productos.items
    ];
    Promise.all(
      allItems.map(async (item) => {
        const dataUrl = await probePublicAssetAsDataUrl(item.publicPath);
        return [item.key, dataUrl];
      })
    ).then((entries) => {
      if (!active) return;
      const map = {};
      for (const [key, dataUrl] of entries) {
        if (dataUrl) map[key] = dataUrl;
      }
      setPublicAssetsMap(map);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Listen for Android Chrome PWA install prompt
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Update mobile status bar theme color dynamically with active company
  const activeCompany = getCompanyById(quote.companyId);
  useEffect(() => {
    if (sharedClientView) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', activeCompany.primaryColor);
  }, [activeCompany.primaryColor, sharedClientView]);

  const missingAssetsCount = ALL_REQUIRED_ASSET_KEYS.filter(
    (k) => !(assetsMap[k]?.dataUrl || publicAssetsMap[k])
  ).length;

  const handleRegenerateConsecutive = async (dateStr) => {
    const next = await getNextConsecutive(dateStr || quote.date);
    setQuote((prev) => ({ ...prev, consecutive: next }));
  };

  const handleResetNewQuote = async () => {
    const next = await getNextConsecutive(getTodayISO());
    setQuote(createEmptyQuote(next));
  };

  const handleSaveAndPreview = async () => {
    const saved = await saveQuote(quote);
    setQuote(saved);
    const updatedHistory = await getAllQuotes();
    setQuotesHistory(updatedHistory);
    setPreviewQuote(saved);
  };

  const handleEditFromHistory = (q) => {
    setQuote({
      ...q,
      conditions: { ...DEFAULT_CONDITIONS, ...(q.conditions || {}) }
    });
    setActiveTab('builder');
  };

  const handleDuplicateFromHistory = async (q) => {
    const today = getTodayISO();
    const nextConsec = await getNextConsecutive(today);
    const clonedItems = (q.items || []).map((item, idx) => ({
      ...item,
      id: `item_${Date.now()}_${idx}`
    }));
    setQuote({
      ...q,
      id: null,
      date: today,
      consecutive: nextConsec,
      items: clonedItems,
      conditions: { ...DEFAULT_CONDITIONS, ...(q.conditions || {}) }
    });
    setActiveTab('builder');
  };

  const handleDeleteFromHistory = async (id) => {
    await deleteQuote(id);
    const updated = await getAllQuotes();
    setQuotesHistory(updated);
    if (quote.id === id) {
      await handleResetNewQuote();
    }
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  // Client-facing official quote viewer mode (?ver=...)
  if (checkingShareParam) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-4 border-slate-300 border-t-slate-800 rounded-full animate-spin mx-auto" />
          <div className="text-xs font-bold text-slate-600">Cargando cotización oficial...</div>
        </div>
      </div>
    );
  }

  if (sharedClientView) {
    return (
      <ClientQuoteViewer
        quote={sharedClientView.quote}
        publicAssetsMap={publicAssetsMap}
        companyExtras={sharedClientView.companyExtras}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col">
      {/* Sticky Top Header */}
      <header
        className="sticky top-0 z-30 shadow-sm transition-colors duration-200 safe-top"
        style={{
          backgroundColor: activeCompany.primaryColor,
          color: activeCompany.textOnPrimary
        }}
      >
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-extrabold uppercase tracking-widest opacity-80">
              Cotizador Express PDF
            </div>
            <h1 className="text-sm font-black truncate leading-tight">
              {activeTab === 'builder'
                ? activeCompany.name
                : activeTab === 'history'
                  ? 'Historial de Cotizaciones'
                  : 'Configuración y Recursos'}
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallPwa}
                className="px-2.5 py-1.5 rounded-xl bg-black/20 text-[11px] font-extrabold flex items-center gap-1 active:scale-95"
              >
                <DownloadCloud className="w-3.5 h-3.5" />
                Instalar
              </button>
            )}
            {activeTab === 'builder' && (quote.items.length > 0 || quote.id) && (
              <button
                type="button"
                onClick={handleResetNewQuote}
                className="px-2.5 py-1.5 rounded-xl bg-black/15 text-[11px] font-extrabold active:scale-95"
              >
                Nueva
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Active View */}
      <main className="flex-1">
        {activeTab === 'builder' && (
          <QuoteBuilderView
            quote={quote}
            setQuote={setQuote}
            assetsMap={assetsMap}
            publicAssetsMap={publicAssetsMap}
            missingAssetsCount={missingAssetsCount}
            onGoToResources={() => setActiveTab('settings')}
            onRegenerateConsecutive={handleRegenerateConsecutive}
            onResetNewQuote={handleResetNewQuote}
            onSaveAndPreview={handleSaveAndPreview}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            quotes={quotesHistory}
            onPreviewQuote={(q) => setPreviewQuote(q)}
            onEditQuote={handleEditFromHistory}
            onDuplicateQuote={handleDuplicateFromHistory}
            onDeleteQuote={handleDeleteFromHistory}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsResourcesView
            assetsMap={assetsMap}
            publicAssetsMap={publicAssetsMap}
            companyExtras={companyExtras}
            onAssetsChanged={async () => setAssetsMap(await getAllAssetsMap())}
            onCompanyExtrasChanged={async () => setCompanyExtras(await getCompanyExtras())}
            onBackupImported={loadAllData}
          />
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] safe-bottom">
        <div className="max-w-lg mx-auto grid grid-cols-3">
          <button
            type="button"
            onClick={() => setActiveTab('builder')}
            className="py-2.5 flex flex-col items-center justify-center gap-0.5 transition-colors"
            style={{
              color: activeTab === 'builder' ? activeCompany.accentTextOnLight : '#64748B'
            }}
          >
            <FilePlus2 className="w-5 h-5" />
            <span className="text-[11px] font-extrabold">Nueva</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className="py-2.5 flex flex-col items-center justify-center gap-0.5 transition-colors relative"
            style={{
              color: activeTab === 'history' ? activeCompany.accentTextOnLight : '#64748B'
            }}
          >
            <div className="relative">
              <History className="w-5 h-5" />
              {quotesHistory.length > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-slate-800 text-white text-[9px] font-black flex items-center justify-center">
                  {quotesHistory.length}
                </span>
              )}
            </div>
            <span className="text-[11px] font-extrabold">Historial</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className="py-2.5 flex flex-col items-center justify-center gap-0.5 transition-colors relative"
            style={{
              color: activeTab === 'settings' ? activeCompany.accentTextOnLight : '#64748B'
            }}
          >
            <div className="relative">
              <Settings2 className="w-5 h-5" />
              {missingAssetsCount > 0 && (
                <span className="absolute -top-1 -right-2 w-2.5 h-2.5 rounded-full bg-amber-500 border-2 border-white" />
              )}
            </div>
            <span className="text-[11px] font-extrabold">Recursos</span>
          </button>
        </div>
      </nav>

      {/* Fullscreen PDF Preview & WhatsApp Share Modal */}
      {previewQuote && (
        <QuotePreviewModal
          quote={previewQuote}
          assetsMap={assetsMap}
          publicAssetsMap={publicAssetsMap}
          companyExtras={companyExtras}
          onClose={() => setPreviewQuote(null)}
        />
      )}
    </div>
  );
}
