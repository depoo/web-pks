'use client';

import { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { CopiarButton } from '@/components/ui/copiar-button';
import { EditarCarnetModal } from './editar-carnet-modal';
import { toggleEstadoCarnetAction } from './carnets-actions';
import { calcularDiasRestantes, formatearFechaPeru } from '@/lib/date-utils';

interface CarnetRow {
  id: number;
  trabajadorId: number;
  numeroCarnet: string;
  numeroExpediente: string | null;
  fechaEmision: string;
  fechaVencimiento: string;
  activo: boolean;
  apellidos: string;
  nombres: string;
  dni: string;
}

const ITEMS_POR_PAGINA = 10;

export function CarnetsTabla({
  carnets,
  hoyPeru,
  sinCarnetCount,
}: {
  carnets: CarnetRow[];
  hoyPeru: string;
  sinCarnetCount: number;
}) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<
    'ACTIVOS' | 'POR_VENCER' | 'VENCIDOS' | 'TODOS'
  >('ACTIVOS');
  const [paginaActual, setPaginaActual] = useState(1);

  const conEstado = useMemo(() => {
    return carnets.map((c) => {
      const dias = calcularDiasRestantes(c.fechaVencimiento, hoyPeru);
      const semaforo: 'VENCIDO' | 'POR_VENCER' | 'VIGENTE' =
        dias < 0 ? 'VENCIDO' : dias <= 15 ? 'POR_VENCER' : 'VIGENTE';
      return { ...c, diasRestantes: dias, semaforo };
    });
  }, [carnets, hoyPeru]);

  const kpis = useMemo(() => {
    const activos = conEstado.filter((c) => c.activo);
    return {
      vigentes: activos.filter((c) => c.semaforo === 'VIGENTE').length,
      porVencer: activos.filter((c) => c.semaforo === 'POR_VENCER').length,
      vencidos: activos.filter((c) => c.semaforo === 'VENCIDO').length,
    };
  }, [conEstado]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return conEstado.filter((c) => {
      const coincideTexto =
        !q ||
        c.apellidos.toLowerCase().includes(q) ||
        c.nombres.toLowerCase().includes(q) ||
        c.dni.includes(q) ||
        c.numeroCarnet.toLowerCase().includes(q);

      const coincideEstado =
        filtroEstado === 'TODOS' ||
        (filtroEstado === 'ACTIVOS' && c.activo) ||
        (filtroEstado === 'POR_VENCER' && c.activo && c.semaforo === 'POR_VENCER') ||
        (filtroEstado === 'VENCIDOS' && c.activo && c.semaforo === 'VENCIDO');

      return coincideTexto && coincideEstado;
    });
  }, [conEstado, busqueda, filtroEstado]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / ITEMS_POR_PAGINA));
  const paginaSegura = Math.min(paginaActual, totalPaginas);
  const paginados = filtrados.slice(
    (paginaSegura - 1) * ITEMS_POR_PAGINA,
    paginaSegura * ITEMS_POR_PAGINA
  );

  function exportarExcel() {
    const datos = filtrados.map((c) => ({
      DNI: c.dni,
      Apellidos: c.apellidos,
      Nombres: c.nombres,
      'N.º de Carné': c.numeroCarnet,
      'N.º de Expediente': c.numeroExpediente ?? '',
      Modalidad: 'VIGILANCIA PRIVADA',
      Emisión: formatearFechaPeru(c.fechaEmision),
      Vencimiento: formatearFechaPeru(c.fechaVencimiento),
      'Días Restantes': c.activo ? c.diasRestantes : '',
      Estado: !c.activo ? 'HISTORIAL' : c.semaforo,
    }));

    const worksheet = XLSX.utils.json_to_sheet(datos);
    worksheet['!cols'] = [
      { wch: 12 }, // DNI
      { wch: 24 }, // Apellidos
      { wch: 22 }, // Nombres
      { wch: 16 }, // N.º de Carné
      { wch: 18 }, // N.º de Expediente
      { wch: 22 }, // Modalidad
      { wch: 14 }, // Emisión
      { wch: 14 }, // Vencimiento
      { wch: 15 }, // Días Restantes
      { wch: 14 }, // Estado
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Carnets SUCAMEC');
    XLSX.writeFile(
      workbook,
      `carnets_sucamec_pks_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  }

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-l-4 border-slate-200 border-l-emerald-500 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Vigentes</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">{kpis.vigentes}</p>
        </div>
        <div className="rounded-xl border border-l-4 border-slate-200 border-l-amber-500 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Por vencer (≤15 días)
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{kpis.porVencer}</p>
        </div>
        <div className="rounded-xl border border-l-4 border-slate-200 border-l-red-500 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Vencidos</p>
          <p className="mt-1 text-2xl font-bold text-red-700">{kpis.vencidos}</p>
        </div>
        <div className="rounded-xl border border-l-4 border-slate-200 border-l-slate-400 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Sin carné activo
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-800">{sinCarnetCount}</p>
        </div>
      </div>

      {/* Filtros reactivos + Botón Exportar a Excel */}
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Buscar trabajador / DNI / N.º carné
            </label>
            <input
              type="text"
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setPaginaActual(1);
              }}
              placeholder="Ej. Mendoza, 7996810..."
              className="w-64 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Mostrar</label>
            <select
              value={filtroEstado}
              onChange={(e) => {
                setFiltroEstado(
                  e.target.value as 'ACTIVOS' | 'POR_VENCER' | 'VENCIDOS' | 'TODOS'
                );
                setPaginaActual(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-amber-500"
            >
              <option value="ACTIVOS">Solo activos</option>
              <option value="POR_VENCER">Por vencer (≤15 días)</option>
              <option value="VENCIDOS">Solo vencidos</option>
              <option value="TODOS">Todos (incluye historial)</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={exportarExcel}
          disabled={filtrados.length === 0}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="8" y1="13" x2="16" y2="13" />
            <line x1="8" y1="17" x2="16" y2="17" />
          </svg>
          Exportar a Excel ({filtrados.length})
        </button>
      </div>

      {/* Tabla striped */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Trabajador</th>
                <th className="px-4 py-3">N.º Carné / Expediente</th>
                <th className="px-4 py-3 text-center">Emisión</th>
                <th className="px-4 py-3 text-center">Vencimiento</th>
                <th className="px-4 py-3 text-center">Estado / Días</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    No hay carnets SUCAMEC registrados con estos filtros.
                  </td>
                </tr>
              ) : (
                paginados.map((c, idx) => {
                  const toggle = toggleEstadoCarnetAction.bind(null, c.id, c.activo);
                  const badgeClass = !c.activo
                    ? 'bg-slate-200 text-slate-600'
                    : c.semaforo === 'VENCIDO'
                      ? 'bg-red-100 text-red-700'
                      : c.semaforo === 'POR_VENCER'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800';

                  return (
                    <tr
                      key={c.id}
                      className={`${idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'} hover:bg-amber-50/40`}
                    >
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-900">
                          {c.apellidos}, {c.nombres}
                        </span>
                        <span className="block font-mono text-xs text-slate-500">DNI: {c.dni}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-800">
                        <div className="flex items-center">
                          <span className="font-bold">{c.numeroCarnet}</span>
                          <CopiarButton valor={c.numeroCarnet} />
                        </div>
                        {c.numeroExpediente && (
                          <div className="mt-1 text-slate-500">Exp: {c.numeroExpediente}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs text-slate-700">
                        {formatearFechaPeru(c.fechaEmision)}
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs font-semibold text-slate-900">
                        {formatearFechaPeru(c.fechaVencimiento)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex flex-col items-center gap-0.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                          >
                            {!c.activo
                              ? 'HISTORIAL'
                              : c.semaforo === 'VENCIDO'
                                ? 'VENCIDO'
                                : c.semaforo === 'POR_VENCER'
                                  ? 'POR VENCER'
                                  : 'VIGENTE'}
                          </span>
                          {c.activo && (
                            <span className="text-[11px] font-medium text-slate-500">
                              {c.diasRestantes < 0
                                ? `Venció hace ${Math.abs(c.diasRestantes)} d.`
                                : `Faltan ${c.diasRestantes} d.`}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <EditarCarnetModal carnet={c} />
                          <form action={toggle}>
                            <button
                              type="submit"
                              className={`cursor-pointer text-xs font-semibold hover:underline ${
                                c.activo ? 'text-red-600' : 'text-emerald-700'
                              }`}
                            >
                              {c.activo ? 'Archivar' : 'Activar'}
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Paginación */}
      {totalPaginas > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="text-xs text-slate-500">
            Mostrando {paginados.length} de {filtrados.length} carnets
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={paginaSegura <= 1}
              onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Anterior
            </button>
            <span className="text-xs font-semibold text-slate-700">
              Página {paginaSegura} de {totalPaginas}
            </span>
            <button
              type="button"
              disabled={paginaSegura >= totalPaginas}
              onClick={() => setPaginaActual((p) => Math.min(totalPaginas, p + 1))}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}