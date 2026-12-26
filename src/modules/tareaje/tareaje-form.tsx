'use client';

import { useActionState, useState } from 'react';
import { registrarTareajeAction, type TareajeActionState } from './actions';
import { FlashAlert } from '@/components/ui/flash-alert';

interface TrabajadorOption {
  id: number;
  dni: string;
  apellidos: string;
  nombres: string;
}

interface TipoTurnoOption {
  id: number;
  codigo: string;
  descripcion: string;
}

const initialState: TareajeActionState = { error: null, success: null };

export function TareajeForm({
  fecha,
  unidadId,
  unidadNombre,
  trabajadores,
  tiposTurno,
}: {
  fecha: string;
  unidadId: number;
  unidadNombre: string;
  trabajadores: TrabajadorOption[];
  tiposTurno: TipoTurnoOption[];
}) {
  const [state, formAction, isPending] = useActionState(registrarTareajeAction, initialState);
  const [dismissKey, setDismissKey] = useState(0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="mb-4 text-base font-semibold text-slate-800">
        Registrar Asistencia en <span className="text-amber-600">{unidadNombre}</span>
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
        <input type="hidden" name="fecha" value={fecha} />
        <input type="hidden" name="clienteUnidadId" value={unidadId} />

        {/* Fila 1: Selección principal */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="trabajadorId" className="mb-1 block text-xs font-medium text-slate-600">
              Vigilante / Apoyo
            </label>
            <select
              id="trabajadorId"
              name="trabajadorId"
              required
              defaultValue=""
              className="w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
            >
              <option value="" disabled>
                {trabajadores.length > 0
                  ? 'Seleccione personal activo...'
                  : 'Aún no hay personal registrado en la BD'}
              </option>
              {trabajadores.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.apellidos}, {t.nombres} ({t.dni})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tipoTurnoId" className="mb-1 block text-xs font-medium text-slate-600">
              Tipo de Turno
            </label>
            <select
              id="tipoTurnoId"
              name="tipoTurnoId"
              required
              defaultValue=""
              className="w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
            >
              <option value="" disabled>
                Seleccione turno...
              </option>
              {tiposTurno.map((tt) => (
                <option key={tt.id} value={tt.id}>
                  {tt.codigo} — {tt.descripcion}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Fila 2: Observación + Checkbox + Acción principal */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <input
            type="text"
            name="observacion"
            placeholder="Observación opcional (ej. relevo, apoyo 4h, etc.)"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
          />

          <label
            htmlFor="esEmpalmeRelevo"
            className="flex cursor-pointer items-center gap-2 whitespace-nowrap px-1 text-xs font-medium text-slate-700"
          >
            <input
              id="esEmpalmeRelevo"
              name="esEmpalmeRelevo"
              type="checkbox"
              className="h-4 w-4 cursor-pointer rounded border-slate-300 text-slate-900"
            />
            Es empalme/relevo
          </label>

          <button
            type="submit"
            disabled={isPending || trabajadores.length === 0}
            className="cursor-pointer rounded-lg bg-slate-900 px-6 py-2 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {isPending ? 'Guardando...' : '+ Registrar'}
          </button>
        </div>
      </form>
    </div>
  );
}