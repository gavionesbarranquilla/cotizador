import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Edit3,
  FileText,
  History as HistoryIcon,
  Search,
  Trash2,
  TrendingUp,
  X
} from 'lucide-react';
import { COMPANIES, getAdvisorById, getCompanyById } from '../data/catalog.js';
import {
  QUOTE_STATUSES,
  formatCOP,
  formatCOPFull,
  formatSpanishDate,
  formatSpanishMonthYear,
  getCurrentYearMonth,
  getStatusMeta
} from '../utils/formatters.js';

export default function HistoryView({
  quotes = [],
  onPreviewQuote,
  onEditQuote,
  onDuplicateQuote,
  onDeleteQuote,
  onChangeStatus
}) {
  const [query, setQuery] = useState('');
  const [companyFilter, setCompanyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [kpiScope, setKpiScope] = useState('month'); // 'month' | 'all'
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const currentYM = getCurrentYearMonth();

  // Executive KPI Summary (Current Month vs All Time)
  const kpis = useMemo(() => {
    const scopedQuotes =
      kpiScope === 'month'
        ? quotes.filter((q) => String(q.date || '').startsWith(currentYM))
        : quotes;

    let quotedTotal = 0;
    let approvedTotal = 0;
    let approvedCount = 0;

    for (const q of scopedQuotes) {
      const amount = Number(q.total) || 0;
      const st = q.status || 'pending';
      if (st !== 'lost') {
        quotedTotal += amount;
      }
      if (st === 'approved') {
        approvedTotal += amount;
        approvedCount += 1;
      }
    }

    const conversionPct =
      scopedQuotes.length > 0 ? Math.round((approvedCount / scopedQuotes.length) * 100) : 0;

    return {
      count: scopedQuotes.length,
      quotedTotal,
      approvedTotal,
      approvedCount,
      conversionPct
    };
  }, [quotes, kpiScope, currentYM]);

  const statusCounts = useMemo(() => {
    const counts = { all: quotes.length, pending: 0, sent: 0, approved: 0, lost: 0 };
    for (const q of quotes) {
      const st = q.status || 'pending';
      if (counts[st] !== undefined) counts[st] += 1;
      else counts.pending += 1;
    }
    return counts;
  }, [quotes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return quotes.filter((item) => {
      if (companyFilter !== 'all' && item.companyId !== companyFilter) {
        return false;
      }
      const itemStatus = item.status || 'pending';
      if (statusFilter !== 'all' && itemStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const comp = getCompanyById(item.companyId);
      const haystack = [
        item.consecutive,
        item.clientName,
        item.clientNit,
        item.clientPhone,
        item.clientCity,
        item.subject,
        comp.name
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [quotes, query, companyFilter, statusFilter]);

  return (
    <div className="max-w-lg mx-auto px-3.5 pt-3 pb-24 space-y-3.5">
      {/* Executive Commercial KPI Summary */}
      <section className="bg-slate-900 text-white rounded-3xl p-4 shadow-md space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-300">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>
              Resumen ·{' '}
              {kpiScope === 'month' ? formatSpanishMonthYear(currentYM) : 'Histórico total'}
            </span>
          </div>
          <div className="flex bg-slate-800 rounded-xl p-0.5 border border-slate-700">
            <button
              type="button"
              onClick={() => setKpiScope('month')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-colors ${
                kpiScope === 'month' ? 'bg-white text-slate-900' : 'text-slate-300'
              }`}
            >
              Este mes
            </button>
            <button
              type="button"
              onClick={() => setKpiScope('all')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-colors ${
                kpiScope === 'all' ? 'bg-white text-slate-900' : 'text-slate-300'
              }`}
            >
              Total
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 tabular-nums">
          <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-3">
            <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
              Total cotizado activo
            </div>
            <div className="text-sm sm:text-base font-black text-white mt-0.5 truncate">
              {formatCOP(kpis.quotedTotal)}
            </div>
            <div className="text-[11px] font-semibold text-slate-400 mt-0.5">
              {kpis.count} {kpis.count === 1 ? 'cotización' : 'cotizaciones'}
            </div>
          </div>

          <div className="bg-emerald-950/70 border border-emerald-700/70 rounded-2xl p-3">
            <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-300 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Total aprobado
            </div>
            <div className="text-sm sm:text-base font-black text-emerald-400 mt-0.5 truncate">
              {formatCOP(kpis.approvedTotal)}
            </div>
            <div className="text-[11px] font-semibold text-emerald-200/90 mt-0.5">
              {kpis.approvedCount} aprob. ({kpis.conversionPct}% cierre)
            </div>
          </div>
        </div>
      </section>

      {/* Search + Filters Box */}
      <div className="bg-white rounded-3xl p-3.5 shadow-sm border border-slate-300/80 space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar cliente, NIT, empresa o consecutivo..."
            className="w-full min-h-[44px] pl-10 pr-9 py-2.5 rounded-2xl bg-slate-50 border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 p-1"
              aria-label="Limpiar búsqueda"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Status filter pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5 tabular-nums">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold whitespace-nowrap border ${
              statusFilter === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-700 border-slate-300'
            }`}
          >
            Todos ({statusCounts.all})
          </button>
          {QUOTE_STATUSES.map((st) => {
            const active = statusFilter === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold whitespace-nowrap border flex items-center gap-1.5 ${
                  active ? st.activeClass : st.bgClass
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${active ? 'bg-white' : st.dotClass}`}
                />
                {st.label} ({statusCounts[st.id] || 0})
              </button>
            );
          })}
        </div>

        {/* Company filter pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setCompanyFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold whitespace-nowrap border ${
              companyFilter === 'all'
                ? 'bg-slate-800 text-white border-slate-800'
                : 'bg-slate-50 text-slate-700 border-slate-300'
            }`}
          >
            3 Empresas
          </button>
          {COMPANIES.map((c) => {
            const active = companyFilter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCompanyFilter(c.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold whitespace-nowrap border ${
                  active ? 'border-transparent shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-300'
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
        <div className="bg-white rounded-3xl p-8 text-center border border-slate-300/80 space-y-2">
          <HistoryIcon className="w-10 h-10 text-slate-400 mx-auto" />
          <div className="text-sm font-black text-slate-800">
            {quotes.length === 0
              ? 'Aún no hay cotizaciones guardadas'
              : 'No se encontraron coincidencias'}
          </div>
          <p className="text-xs font-medium text-slate-600">
            {quotes.length === 0
              ? 'Crea tu primera cotización en la pestaña Nueva y aparecerá aquí automáticamente.'
              : 'Prueba con otro filtro de estado, empresa, cliente o número de consecutivo.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => {
            const comp = getCompanyById(q.companyId);
            const adv = getAdvisorById(q.advisorId);
            const isConfirming = confirmDeleteId === q.id;
            const currentStatus = getStatusMeta(q.status || 'pending');

            return (
              <div
                key={q.id}
                className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-300/80"
              >
                <div style={{ height: '5px', backgroundColor: comp.primaryColor }} />
                <div className="p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap mb-1 tabular-nums">
                        <span
                          className="text-[10px] font-black px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor: comp.primaryColor,
                            color: comp.textOnPrimary
                          }}
                        >
                          No. {q.consecutive}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${currentStatus.bgClass}`}
                        >
                          {currentStatus.label}
                        </span>
                        <span className="text-[10px] font-bold text-slate-600">
                          {formatSpanishDate(q.date)}
                        </span>
                      </div>
                      <h3 className="text-sm font-black text-slate-900 truncate">
                        {q.clientName || 'Cliente sin nombre'}
                      </h3>
                      <div className="text-[11px] text-slate-600 font-semibold truncate">
                        {comp.name} · {adv.name}
                        {q.clientNit ? ` · NIT ${q.clientNit}` : ''}
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0 tabular-nums">
                      <div
                        className="text-sm font-black"
                        style={{ color: comp.accentTextOnLight }}
                      >
                        {formatCOPFull(q.total || 0)}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500">
                        {(q.items || []).length}{' '}
                        {(q.items || []).length === 1 ? 'ítem' : 'ítems'}
                        {Number(q.discountPercent) > 0 ? ` · -${q.discountPercent}%` : ' · IVA incl.'}
                      </div>
                    </div>
                  </div>

                  {q.subject && (
                    <div className="text-xs font-medium text-slate-700 bg-slate-50 rounded-xl px-2.5 py-1.5 border border-slate-200 truncate">
                      {q.subject}
                    </div>
                  )}

                  {/* 1-Tap Commercial Status Selector */}
                  <div className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                    {QUOTE_STATUSES.map((st) => {
                      const active = (q.status || 'pending') === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => onChangeStatus?.(q.id, st.id)}
                          className={`py-1.5 rounded-lg text-[10.5px] font-extrabold transition-all active:scale-95 ${
                            active
                              ? `${st.activeClass} shadow-sm`
                              : 'text-slate-600 hover:bg-white/70'
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Actions */}
                  {isConfirming ? (
                    <div className="flex items-center justify-between gap-2 bg-red-50 border-2 border-red-300 rounded-xl p-2">
                      <span className="text-xs font-extrabold text-red-800 pl-1">
                        ¿Eliminar esta cotización?
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-extrabold text-slate-800"
                        >
                          No
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteQuote(q.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-black"
                        >
                          Sí, eliminar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => onPreviewQuote(q)}
                        className="min-h-[46px] py-2 rounded-xl text-[11px] font-extrabold flex flex-col items-center justify-center gap-0.5 active:scale-95 border"
                        style={{
                          backgroundColor: comp.softBg,
                          borderColor: comp.borderColor,
                          color: comp.accentTextOnLight
                        }}
                      >
                        <FileText className="w-4 h-4" />
                        Ver PDF
                      </button>

                      <button
                        type="button"
                        onClick={() => onEditQuote(q)}
                        className="min-h-[46px] py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 text-[11px] font-extrabold flex flex-col items-center justify-center gap-0.5 active:scale-95"
                      >
                        <Edit3 className="w-4 h-4" />
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => onDuplicateQuote(q)}
                        className="min-h-[46px] py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 text-[11px] font-extrabold flex flex-col items-center justify-center gap-0.5 active:scale-95"
                      >
                        <Copy className="w-4 h-4" />
                        Duplicar
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(q.id)}
                        className="min-h-[46px] py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-extrabold flex flex-col items-center justify-center gap-0.5 active:scale-95"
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
