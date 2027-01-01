'use client';

import { useActionState, useState } from 'react';
import { registrarDescansoMedicoAction, type DescansoActionState } from './descansos-actions';
import { FlashAlert } from '@/components/ui/flash-alert';

interface OptionItem {
  id: number;
  label: string;
}

const initialState: DescansoActionState = { error: null, success: null };

export function DescansoForm({ trabajadores }: { trabajadores: OptionItem[] }) {
  const [state, formAction, isPending] = useActionState(registrarDescansoMedicoAction, initialState);
  const [dismissKey, setDismissKey] = useState(0);

  function abrirCalendario(e: React.MouseEvent<HTMLInputElement>) {
    try {
      e.currentTarget.showPicker?.();
    } catch {
      // Navegadores sin soporte
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="mb-4 text-base font-semibold text-slate-800">Registrar Descanso Médico (CITT)</h2>

      <FlashAlert
        key={`err-${dismissKey}-${state.error}`}
        type="error"
        message={state.error}
        onDismiss={() => setDismissKey((k) => k + 1)}
      />
      <FlashAlert
        key={`ok-${dismissKey}-${state.success}`}
        type="success"
        message={state.success}
        autoHideMs={3500}
        onDismiss={() => setDismissKey((k) => k + 1)}
      />

      <form action={formAction} className="space-y-4">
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
            <label htmlFor="codigoCitt" className="mb-1 block text-xs font-medium text-slate-600">
              Código CITT / Certificado
            </label>
            <input
              id="codigoCitt"
              name="codigoCitt"
              required
              placeholder="Ej. A-123-00045678-26"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase text-slate-900 outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label htmlFor="diagnostico" className="mb-1 block text-xs font-medium text-slate-600">
              Diagnóstico / Motivo (opcional)
            </label>
            <input
              id="diagnostico"
              name="diagnostico"
              placeholder="Ej. Lumbalgia aguda"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4 md:items-end">
          <div>
            <label htmlFor="fechaInicio" className="mb-1 block text-xs font-medium text-slate-600">
              Fecha Inicio
            </label>
            <input
              id="fechaInicio"
              name="fechaInicio"
              type="date"
              required
              onClick={abrirCalendario}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label htmlFor="fechaFin" className="mb-1 block text-xs font-medium text-slate-600">
              Fecha Fin
            </label>
            <input
              id="fechaFin"
              name="fechaFin"
              type="date"
              required
              onClick={abrirCalendario}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label htmlFor="observacion" className="mb-1 block text-xs font-medium text-slate-600">
              Observación (opcional)
            </label>
            <input
              id="observacion"
              name="observacion"
              placeholder="Notas adicionales..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {isPending ? 'Guardando...' : '+ Registrar Descanso'}
          </button>
        </div>
      </form>
    </div>
  );
}