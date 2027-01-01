'use client';

import { useActionState, useState } from 'react';
import { registrarEventoLaboralAction, type HistorialActionState } from './historial-actions';
import { FlashAlert } from '@/components/ui/flash-alert';

interface OptionItem {
  id: number;
  label: string;
}

const initialState: HistorialActionState = { error: null, success: null };

export function HistorialForm({
  trabajadores,
  hoyPeru,
}: {
  trabajadores: OptionItem[];
  hoyPeru: string;
}) {
  const [state, formAction, isPending] = useActionState(registrarEventoLaboralAction, initialState);
  const [dismissKey, setDismissKey] = useState(0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="mb-4 text-base font-semibold text-slate-800">
        Registrar Movimiento Laboral (Ingreso / Cese / Reingreso)
      </h2>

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
            <label htmlFor="tipoEvento" className="mb-1 block text-xs font-medium text-slate-600">
              Tipo de Evento
            </label>
            <select
              id="tipoEvento"
              name="tipoEvento"
              required
              defaultValue="CESE"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
            >
              <option value="INGRESO">INGRESO</option>
              <option value="CESE">CESE / RENUNCIA</option>
              <option value="REINGRESO">REINGRESO</option>
            </select>
          </div>

          <div>
            <label htmlFor="fechaEvento" className="mb-1 block text-xs font-medium text-slate-600">
              Fecha del Evento
            </label>
            <input
              id="fechaEvento"
              name="fechaEvento"
              type="date"
              required
              defaultValue={hoyPeru}
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker?.();
                } catch {
                  // Navegadores sin soporte
                }
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <input
            name="motivo"
            placeholder="Motivo (ej. Renuncia voluntaria, término de contrato, reingreso a MAC)"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
          />

          <input
            name="observacion"
            placeholder="Observación opcional"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
          />

          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-slate-900 px-6 py-2 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {isPending ? 'Guardando...' : '+ Registrar Evento'}
          </button>
        </div>
      </form>
    </div>
  );
}