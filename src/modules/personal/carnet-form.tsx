'use client';

import { useActionState, useState } from 'react';
import { registrarCarnetAction, type CarnetActionState } from './carnets-actions';
import { FlashAlert } from '@/components/ui/flash-alert';

interface OptionItem {
  id: number;
  label: string;
}

const initialState: CarnetActionState = { error: null, success: null };

function sumarTresAnios(fechaStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaStr)) return '';
  const [anio, mes, dia] = fechaStr.split('-').map(Number);
  return `${anio + 3}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export function CarnetForm({ trabajadores }: { trabajadores: OptionItem[] }) {
  const [state, formAction, isPending] = useActionState(registrarCarnetAction, initialState);
  const [fechaEmision, setFechaEmision] = useState('');

  const fechaVencimientoAuto = sumarTresAnios(fechaEmision);

  function abrirCalendario(e: React.MouseEvent<HTMLInputElement>) {
    try {
      e.currentTarget.showPicker?.();
    } catch {
      // Navegadores sin soporte
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-800">Registrar Carné SUCAMEC</h2>
        <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-slate-600">
          Modalidad: Vigilancia Privada (Vigencia: 3 años)
        </span>
      </div>

      <FlashAlert key={`err-${state.error}`} type="error" message={state.error} />
      <FlashAlert
        key={`ok-${state.success}`}
        type="success"
        message={state.success}
        autoHideMs={2500}
      />

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="fechaVencimiento" value={fechaVencimientoAuto} />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <label htmlFor="trabajadorId" className="mb-1 block text-xs font-medium text-slate-600">
              Trabajador
            </label>
            <select
              id="trabajadorId"
              name="trabajadorId"
              required
              defaultValue=""
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
            >
              <option value="" disabled>
                Seleccione trabajador...
              </option>
              {trabajadores.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="numeroCarnet" className="mb-1 block text-xs font-medium text-slate-600">
              N.º de Carné
            </label>
            <input
              id="numeroCarnet"
              name="numeroCarnet"
              required
              placeholder="Ej. 7996810"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase text-slate-900 outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label
              htmlFor="numeroExpediente"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              N.º de Expediente (opcional)
            </label>
            <input
              id="numeroExpediente"
              name="numeroExpediente"
              placeholder="Ej. 202600496757"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase text-slate-900 outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="md:w-64">
            <label htmlFor="fechaEmision" className="mb-1 block text-xs font-medium text-slate-600">
              Fecha de Emisión
            </label>
            <input
              id="fechaEmision"
              name="fechaEmision"
              type="date"
              required
              value={fechaEmision}
              onClick={abrirCalendario}
              onChange={(e) => setFechaEmision(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex-1 pb-2 text-xs text-slate-600">
            {fechaVencimientoAuto ? (
              <span>
                Vencimiento calculado automáticamente:{' '}
                <strong className="font-mono text-slate-900">{fechaVencimientoAuto}</strong>
              </span>
            ) : (
              <span className="text-slate-400">
                El vencimiento se calculará automáticamente (+3 años)
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isPending || !fechaEmision}
            className="w-full rounded-lg bg-slate-900 px-6 py-2 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-slate-800 disabled:opacity-50 md:w-auto"
          >
            {isPending ? 'Guardando...' : '+ Registrar Carné'}
          </button>
        </div>
      </form>
    </div>
  );
}