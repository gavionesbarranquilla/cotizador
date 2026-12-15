import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Database,
  Download,
  FolderOpen,
  ImagePlus,
  Save,
  Sparkles,
  Trash2,
  Upload
} from 'lucide-react';
import { ALL_REQUIRED_ASSET_KEYS, ASSET_GROUPS, COMPANIES } from '../data/catalog';
import {
  db,
  deleteAsset,
  exportFullBackup,
  importFullBackup,
  saveAsset,
  saveCompanyExtras
} from '../db/database';
import { formatCOP } from '../utils/formatters';
import { readAndOptimizeImage } from '../utils/imageHelpers';

export default function SettingsResourcesView({
  assetsMap = {},
  publicAssetsMap = {},
  companyExtras = {},
  onAssetsChanged,
  onCompanyExtrasChanged,
  onBackupImported
}) {
  const [extrasDraft, setExtrasDraft] = useState(companyExtras || {});
  const [activeCompanyTab, setActiveCompanyTab] = useState(COMPANIES[0].id);
  const [includeAssetsInBackup, setIncludeAssetsInBackup] = useState(true);
  const [priceList, setPriceList] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setExtrasDraft(companyExtras || {});
  }, [companyExtras]);

  const loadPrices = async () => {
    const rows = await db.priceMemory.toArray();
    setPriceList(rows.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')));
  };

  useEffect(() => {
    loadPrices();
  }, []);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4500);
  };

  const loadedCount = ALL_REQUIRED_ASSET_KEYS.filter(
    (k) => Boolean(assetsMap[k]?.dataUrl || publicAssetsMap[k])
  ).length;
  const totalCount = ALL_REQUIRED_ASSET_KEYS.length;

  const handleUploadAsset = async (item, groupKey, file) => {
    if (!file) return;
    try {
      const isTransparent = groupKey === 'logos' || groupKey === 'firmas';
      const maxWidth = groupKey === 'firmas' ? 500 : 750;
      const maxHeight = groupKey === 'firmas' ? 220 : 600;
      const optimized = await readAndOptimizeImage(file, {
        maxWidth,
        maxHeight,
        preserveTransparency: isTransparent,
        quality: 0.9
      });
      await saveAsset(item.key, groupKey, optimized.dataUrl, optimized.fileName);
      await onAssetsChanged();
      showToast(`Imagen guardada: ${item.label}`);
    } catch (err) {
      showToast(err.message || 'Error al cargar la imagen.', 'error');
    }
  };

  const handleRemoveAsset = async (key, label) => {
    await deleteAsset(key);
    await onAssetsChanged();
    showToast(`Imagen eliminada: ${label}`);
  };

  const handleExtrasChange = (compId, field, value) => {
    setExtrasDraft((prev) => ({
      ...prev,
      [compId]: {
        ...(prev[compId] || {}),
        [field]: value
      }
    }));
  };

  const handleSaveExtras = async () => {
    await saveCompanyExtras(extrasDraft);
    await onCompanyExtrasChanged();
    showToast('Datos adicionales de las empresas guardados.');
  };

  const handleExportBackup = async () => {
    try {
      const data = await exportFullBackup(includeAssetsInBackup);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `Respaldo_Cotizador_${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast(
        `Respaldo exportado (${data.quotes.length} cotizaciones, ${data.priceMemory.length} precios).`
      );
    } catch {
      showToast('No se pudo exportar el respaldo.', 'error');
    }
  };

  const handleImportBackup = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const stats = await importFullBackup(parsed);
      await onBackupImported();
      await loadPrices();
      showToast(
        `Respaldo importado: ${stats.quotesCount} cotizaciones, ${stats.pricesCount} precios y ${stats.assetsCount} imágenes.`
      );
    } catch (err) {
      showToast(err.message || 'El archivo JSON no es un respaldo válido.', 'error');
    }
  };

  const handleDeletePrice = async (key) => {
    await db.priceMemory.delete(key);
    await loadPrices();
    showToast('Precio eliminado de la memoria.');
  };

  const currentExtra = extrasDraft[activeCompanyTab] || {};

  return (
    <div className="max-w-lg mx-auto px-3.5 pt-3 pb-28 space-y-4">
      {toast && (
        <div
          className={`sticky top-16 z-30 p-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-md ${
            toast.type === 'error'
              ? 'bg-red-600 text-white'
              : 'bg-emerald-600 text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Progress Overview */}
      <section className="bg-slate-900 text-white rounded-3xl p-4 shadow-md space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold">Recursos visuales del PDF</h2>
            <p className="text-[11px] text-slate-300">
              Guardados en IndexedDB sin límite práctico de espacio
            </p>
          </div>
          <div className="text-right">
            <span className="text-xl font-black text-emerald-400">
              {loadedCount}/{totalCount}
            </span>
          </div>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-700 overflow-hidden">
          <div
            className="h-full bg-emerald-400 transition-all"
            style={{ width: `${Math.round((loadedCount / totalCount) * 100)}%` }}
          />
        </div>
        <div className="text-[11px] text-slate-300 flex items-start gap-1.5 pt-0.5">
          <FolderOpen className="w-4 h-4 text-amber-300 flex-shrink-0 mt-0.5" />
          <span>
            También puedes colocar archivos fijos en{' '}
            <code className="text-amber-200">public/assets/logos</code>,{' '}
            <code className="text-amber-200">public/assets/firmas</code> y{' '}
            <code className="text-amber-200">public/assets/productos</code>.
          </span>
        </div>
      </section>

      {/* Asset Groups: Logos, Firmas, 8 Productos */}
      {Object.entries(ASSET_GROUPS).map(([groupKey, group]) => (
        <section
          key={groupKey}
          className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-3"
        >
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
              {group.title}
            </h3>
            <p className="text-[11px] text-blue-700 font-semibold mt-0.5 bg-blue-50 border border-blue-100 rounded-xl px-2.5 py-1.5">
              {group.hint}
            </p>
          </div>

          <div className="space-y-2.5">
            {group.items.map((item) => {
              const dbAsset = assetsMap[item.key];
              const pubAsset = publicAssetsMap[item.key];
              const src = dbAsset?.dataUrl || pubAsset || null;

              return (
                <div
                  key={item.key}
                  className="p-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-16 h-12 rounded-xl border border-slate-200 bg-white overflow-hidden flex items-center justify-center flex-shrink-0"
                      style={{
                        backgroundImage:
                          groupKey !== 'productos'
                            ? 'repeating-conic-gradient(#f1f5f9 0% 25%, #ffffff 0% 50%) 50% / 10px 10px'
                            : undefined
                      }}
                    >
                      {src ? (
                        <img
                          src={src}
                          alt={item.label}
                          className={`w-full h-full ${
                            groupKey === 'productos' ? 'object-cover' : 'object-contain p-1'
                          }`}
                        />
                      ) : (
                        <span className="text-[10px] font-bold text-slate-400">Vacío</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-slate-900 leading-tight">
                        {item.label}
                      </div>
                      <div className="text-[10px] font-semibold mt-0.5">
                        {dbAsset ? (
                          <span className="text-emerald-700">✓ Cargada en el dispositivo</span>
                        ) : pubAsset ? (
                          <span className="text-blue-700">✓ Cargada desde carpeta del proyecto</span>
                        ) : (
                          <span className="text-amber-600">Pendiente por cargar</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <label className="px-3 py-2 rounded-xl bg-slate-900 text-white text-[11px] font-extrabold flex items-center gap-1 cursor-pointer active:scale-95">
                      <ImagePlus className="w-3.5 h-3.5" />
                      {src ? 'Cambiar' : 'Subir'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          handleUploadAsset(item, groupKey, f);
                        }}
                        className="hidden"
                      />
                    </label>
                    {dbAsset && (
                      <button
                        type="button"
                        onClick={() => handleRemoveAsset(item.key, item.label)}
                        className="p-2 rounded-xl bg-red-50 text-red-600 border border-red-200 active:scale-95"
                        aria-label="Eliminar imagen"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {/* Optional Footer Data per Company */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-3">
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <Building2 className="w-4 h-4" />
            Datos opcionales del pie de página
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Si algún campo queda vacío, no se mostrará en el pie de página del PDF.
          </p>
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {COMPANIES.map((c) => {
            const active = activeCompanyTab === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCompanyTab(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap border ${
                  active ? 'border-transparent' : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
                style={
                  active
                    ? { backgroundColor: c.primaryColor, color: c.textOnPrimary }
                    : undefined
                }
              >
                {c.shortName}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Correo electrónico (opcional)
            </label>
            <input
              type="email"
              value={currentExtra.email || ''}
              onChange={(e) => handleExtrasChange(activeCompanyTab, 'email', e.target.value)}
              placeholder="Ej. ventas@empresa.com"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Dirección (opcional)
            </label>
            <input
              type="text"
              value={currentExtra.address || ''}
              onChange={(e) => handleExtrasChange(activeCompanyTab, 'address', e.target.value)}
              placeholder="Ej. Barranquilla, Atlántico"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Sitio web (opcional)
            </label>
            <input
              type="text"
              value={currentExtra.website || ''}
              onChange={(e) => handleExtrasChange(activeCompanyTab, 'website', e.target.value)}
              placeholder="Ej. www.gavionesbarranquilla.com"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
            />
          </div>
          <button
            type="button"
            onClick={handleSaveExtras}
            className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.99]"
          >
            <Save className="w-4 h-4" />
            Guardar datos de las 3 empresas
          </button>
        </div>
      </section>

      {/* Smart Price Memory List */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            Memoria inteligente de precios ({priceList.length})
          </h3>
        </div>
        {priceList.length === 0 ? (
          <p className="text-xs text-slate-500">
            Aún no hay precios memorizados. Al guardar tus cotizaciones, la app recordará el último
            valor unitario por cada combinación exacta.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            {priceList.map((p) => (
              <div
                key={p.key}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-800 truncate">{p.label}</div>
                  <div className="text-emerald-700 font-extrabold">{formatCOP(p.unitPrice)}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePrice(p.key)}
                  className="p-1.5 text-slate-400 hover:text-red-600"
                  aria-label="Eliminar precio"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* JSON Backup Export / Import */}
      <section className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-3">
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <Database className="w-4 h-4" />
            Respaldo de datos (JSON)
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Exporta tu historial, memoria de precios y configuración para migrar si cambias de
            celular.
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={includeAssetsInBackup}
            onChange={(e) => setIncludeAssetsInBackup(e.target.checked)}
            className="w-4 h-4 rounded"
          />
          Incluir logos, firmas y fotos modelo en el archivo JSON
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExportBackup}
            className="py-3 px-3 rounded-2xl bg-slate-900 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-95"
          >
            <Download className="w-4 h-4" />
            Exportar JSON
          </button>

          <label className="py-3 px-3 rounded-2xl bg-slate-100 border border-slate-300 text-slate-800 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95">
            <Upload className="w-4 h-4" />
            Importar JSON
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </label>
        </div>
      </section>
    </div>
  );
}
