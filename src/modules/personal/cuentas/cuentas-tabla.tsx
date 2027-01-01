'use client';

import { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { CopiarButton } from '@/components/ui/copiar-button';
import { EditarCuentaModal } from './editar-cuenta-modal';
import { marcarPrincipalAction, toggleEstadoCuentaAction } from './cuentas-actions';
import { formatearNumeroCuenta } from '@/lib/bank-utils';

interface CuentaRow {
  id: number;
  trabajadorId: number;
  entidadBancariaId: number;
  numeroCuenta: string;
  cci: string | null;
  esPrincipal: boolean;
  activo: boolean;
  bancoCodigo: string;
  bancoNombre: string;
  apellidos: string;
  nombres: string;
  dni: string;
}

interface OptionItem {
  id: number;
  codigo: string;
  label: string;
}

export function CuentasTabla({
  cuentas,
  bancos,
}: {
  cuentas: CuentaRow[];
  bancos: OptionItem[];
}) {
  const [busqueda, setBusqueda] = useState('');
  const [bancoFiltro, setBancoFiltro] = useState('TODOS');
  const [estadoFiltro, setEstadoFiltro] = useState<'ACTIVAS' | 'PRINCIPALES' | 'TODAS'>('ACTIVAS');

  const cuentasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return cuentas.filter((c) => {
      const coincideTexto =
        !q ||
        c.apellidos.toLowerCase().includes(q) ||
        c.nombres.toLowerCase().includes(q) ||
        c.dni.includes(q) ||
        c.numeroCuenta.includes(q);

      const coincideBanco =
        bancoFiltro === 'TODOS' || String(c.entidadBancariaId) === bancoFiltro;

      const coincideEstado =
        estadoFiltro === 'TODAS' ||
        (estadoFiltro === 'ACTIVAS' && c.activo) ||
        (estadoFiltro === 'PRINCIPALES' && c.activo && c.esPrincipal);

      return coincideTexto && coincideBanco && coincideEstado;
    });
  }, [cuentas, busqueda, bancoFiltro, estadoFiltro]);

  function exportarExcel() {
    const datos = cuentasFiltradas.map((c) => ({
      DNI: c.dni,
      Apellidos: c.apellidos,
      Nombres: c.nombres,
      Banco: c.bancoCodigo,
      'N.º de Cuenta': formatearNumeroCuenta(c.numeroCuenta, c.bancoCodigo),
      CCI: c.cci ?? '',
      Principal: c.esPrincipal ? 'SÍ' : 'NO',
      Estado: c.activo ? 'ACTIVA' : 'INACTIVA',
    }));

    const worksheet = XLSX.utils.json_to_sheet(datos);
    worksheet['!cols'] = [
      { wch: 12 }, // DNI
      { wch: 24 }, // Apellidos
      { wch: 22 }, // Nombres
      { wch: 10 }, // Banco
      { wch: 24 }, // N.º de Cuenta
      { wch: 24 }, // CCI
      { wch: 11 }, // Principal
      { wch: 11 }, // Estado
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Cuentas Bancarias');
    XLSX.writeFile(
      workbook,
      `balotario_cuentas_pks_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Buscar trabajador / DNI / cuenta
            </label>
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Ej. Meza, 21575354..."
              className="w-64 rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Banco</label>
            <select
              value={bancoFiltro}
              onChange={(e) => setBancoFiltro(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-amber-500"
            >
              <option value="TODOS">Todos los bancos</option>
              {bancos.map((b) => (
                <option key={b.id} value={String(b.id)}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Mostrar</label>
            <select
              value={estadoFiltro}
              onChange={(e) =>
                setEstadoFiltro(e.target.value as 'ACTIVAS' | 'PRINCIPALES' | 'TODAS')
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-amber-500"
            >
              <option value="ACTIVAS">Solo activas</option>
              <option value="PRINCIPALES">Solo principales</option>
              <option value="TODAS">Todas</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={exportarExcel}
          disabled={cuentasFiltradas.length === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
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
          Exportar a Excel ({cuentasFiltradas.length})
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Trabajador</th>
                <th className="px-4 py-3">Entidad Bancaria</th>
                <th className="px-4 py-3">Número de Cuenta / CCI</th>
                <th className="px-4 py-3 text-center">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cuentasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    No se encontraron cuentas con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                cuentasFiltradas.map((c) => {
                  const toggle = toggleEstadoCuentaAction.bind(null, c.id, c.activo);
                  const hacerPrincipal = marcarPrincipalAction.bind(null, c.id, c.trabajadorId);
                  const numeroFormateado = formatearNumeroCuenta(c.numeroCuenta, c.bancoCodigo);

                  return (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-900">
                          {c.apellidos}, {c.nombres}
                        </span>
                        <span className="block font-mono text-xs text-slate-500">DNI: {c.dni}</span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-700">
                        {c.bancoCodigo}
                        <span className="block text-xs font-normal text-slate-500">
                          {c.bancoNombre}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-800">
                        <div className="flex items-center">
                          <span>{numeroFormateado}</span>
                          <CopiarButton valor={numeroFormateado} />
                        </div>
                        {c.cci && (
                          <div className="mt-1 flex items-center text-slate-500">
                            <span>CCI: {c.cci}</span>
                            <CopiarButton valor={c.cci} />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            !c.activo
                              ? 'bg-red-100 text-red-700'
                              : c.esPrincipal
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {!c.activo ? 'INACTIVA' : c.esPrincipal ? 'PRINCIPAL' : 'SECUNDARIA'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-3">
                          {c.activo && !c.esPrincipal && (
                            <form action={hacerPrincipal}>
                              <button
                                type="submit"
                                className="text-xs font-semibold text-emerald-700 hover:underline"
                              >
                                Hacer principal
                              </button>
                            </form>
                          )}

                          <EditarCuentaModal cuenta={c} bancos={bancos} />

                          <form action={toggle}>
                            <button
                              type="submit"
                              className={`text-xs font-semibold hover:underline ${
                                c.activo ? 'text-red-600' : 'text-emerald-700'
                              }`}
                            >
                              {c.activo ? 'Desactivar' : 'Activar'}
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
    </div>
  );
}