import React, { useMemo, useState } from 'react';
import {
  Copy,
  Edit3,
  FileText,
  History as HistoryIcon,
  Search,
  Trash2,
  X
} from 'lucide-react';
import { COMPANIES, getAdvisorById, getCompanyById } from '../data/catalog';
import { formatCOPFull, formatSpanishDate } from '../utils/formatters';

export default function HistoryView({
  quotes = [],
  onPreviewQuote,
  onEditQuote,
  onDuplicateQuote,
  onDeleteQuote
}) {
  const [query, setQuery] = useState('');
  const [companyFilter, setCompanyFilter] = useState('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return quotes.filter((item) => {
      if (companyFilter !== 'all' && item.companyId !== companyFilter) {
        return false;
      }
      if (!q) return true;
      const comp = getCompanyById(item.companyId);
      const haystack = [
        item.consecutive,
        item.clientName,
        item.clientCity,
        item.subject,
        comp.name
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [quotes, query, companyFilter]);

  return (
    <div className="max-w-lg mx-auto px-3.5 pt-3 pb-24 space-y-3.5">
      {/* Search Box */}
      <div className="bg-white rounded-3xl p-3.5 shadow-sm border border-slate-200/80 space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por cliente, empresa o consecutivo..."
            className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-label="Limpiar búsqueda"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Company filter pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setCompanyFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap border ${
              companyFilter === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            Todas ({quotes.length})
          </button>
          {COMPANIES.map((c) => {
            const active = companyFilter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCompanyFilter(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap border ${
                  active ? 'border-transparent' : 'bg-slate-50 text-slate-600 border-slate-200'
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
      </div>

      {/* Quotes List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center border border-slate-200/80 space-y-2">
          <HistoryIcon className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="text-sm font-extrabold text-slate-700">
            {quotes.length === 0
              ? 'Aún no hay cotizaciones guardadas'
              : 'No se encontraron coincidencias'}
          </div>
          <p className="text-xs text-slate-500">
            {quotes.length === 0
              ? 'Crea tu primera cotización en la pestaña Nueva y aparecerá aquí automáticamente.'
              : 'Prueba con otro nombre de cliente, empresa o número de consecutivo.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => {
            const comp = getCompanyById(q.companyId);
            const adv = getAdvisorById(q.advisorId);
            const isConfirming = confirmDeleteId === q.id;

            return (
              <div
                key={q.id}
                className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200/80"
              >
                <div style={{ height: '5px', backgroundColor: comp.primaryColor }} />
                <div className="p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        <span
                          className="text-[10px] font-extrabold px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor: comp.primaryColor,
                            color: comp.textOnPrimary
                          }}
                        >
                          No. {q.consecutive}
                        </span>
                        <span className="text-[10px] font-bold text-slate-500">
                          {formatSpanishDate(q.date)}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900 truncate">
                        {q.clientName || 'Cliente sin nombre'}
                      </h3>
                      <div className="text-[11px] text-slate-500 font-medium truncate">
                        {comp.name} · {adv.name}
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div
                        className="text-sm font-black"
                        style={{ color: comp.accentTextOnLight }}
                      >
                        {formatCOPFull(q.total || 0)}
                      </div>
                      <div className="text-[10px] font-bold text-slate-400">
                        {(q.items || []).length}{' '}
                        {(q.items || []).length === 1 ? 'ítem' : 'ítems'} · IVA incl.
                      </div>
                    </div>
                  </div>

                  {q.subject && (
                    <div className="text-xs text-slate-600 bg-slate-50 rounded-xl px-2.5 py-1.5 border border-slate-100 truncate">
                      {q.subject}
                    </div>
                  )}

                  {/* Actions */}
                  {isConfirming ? (
                    <div className="flex items-center justify-between gap-2 bg-red-50 border border-red-200 rounded-xl p-2">
                      <span className="text-xs font-bold text-red-700 pl-1">
                        ¿Eliminar esta cotización?
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700"
                        >
                          No
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteQuote(q.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-extrabold"
                        >
                          Sí, eliminar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => onPreviewQuote(q)}
                        className="py-2 rounded-xl text-[11px] font-extrabold flex flex-col items-center justify-center gap-0.5 active:scale-95"
                        style={{
                          backgroundColor: comp.softBg,
                          color: comp.accentTextOnLight
                        }}
                      >
                        <FileText className="w-4 h-4" />
                        Ver PDF
                      </button>

                      <button
                        type="button"
                        onClick={() => onEditQuote(q)}
                        className="py-2 rounded-xl bg-slate-100 text-slate-700 text-[11px] font-extrabold flex flex-col items-center justify-center gap-0.5 active:scale-95"
                      >
                        <Edit3 className="w-4 h-4" />
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => onDuplicateQuote(q)}
                        className="py-2 rounded-xl bg-slate-100 text-slate-700 text-[11px] font-extrabold flex flex-col items-center justify-center gap-0.5 active:scale-95"
                      >
                        <Copy className="w-4 h-4" />
                        Duplicar
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(q.id)}
                        className="py-2 rounded-xl bg-red-50 text-red-600 text-[11px] font-extrabold flex flex-col items-center justify-center gap-0.5 active:scale-95"
                      >
                        <Trash2 className="w-4 h-4" />
                        Eliminar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
