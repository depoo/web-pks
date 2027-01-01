'use client';

import { useActionState, useEffect, useState } from 'react';
import { actualizarCarnetAction, type CarnetActionState } from './carnets-actions';
import { FlashAlert } from '@/components/ui/flash-alert';

export interface CarnetEditable {
  id: number;
  trabajadorId: number;
  numeroCarnet: string;
  numeroExpediente: string | null;
  fechaEmision: string;
  fechaVencimiento: string;
  apellidos: string;
  nombres: string;
  dni: string;
}

const initialState: CarnetActionState = { error: null, success: null };

function sumarTresAnios(fechaStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaStr)) return '';
  const [anio, mes, dia] = fechaStr.split('-').map(Number);
  return `${anio + 3}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export function EditarCarnetModal({ carnet }: { carnet: CarnetEditable }) {
  const [abierto, setAbierto] = useState(false);
  const [state, formAction, isPending] = useActionState(actualizarCarnetAction, initialState);
  const [fechaEmision, setFechaEmision] = useState(carnet.fechaEmision);
  const [fechaVencimiento, setFechaVencimiento] = useState(carnet.fechaVencimiento);

  useEffect(() => {
    if (state.success && abierto) {
      setAbierto(false);
    }
  }, [state.success, abierto]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setFechaEmision(carnet.fechaEmision);
          setFechaVencimiento(carnet.fechaVencimiento);
          setAbierto(true);
        }}
        className="text-xs font-semibold text-amber-700 hover:underline"
      >
        Editar
      </button>

      {abierto && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-left shadow-xl">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Editar Carné SUCAMEC</h3>
                <p className="text-xs text-slate-500">
                  {carnet.apellidos}, {carnet.nombres} — DNI: {carnet.dni}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="rounded-lg px-2 py-1 text-sm font-bold text-slate-500 hover:bg-slate-100"
              >
                ×
              </button>
            </div>

            <FlashAlert type="error" message={state.error} />

            <form action={formAction} className="space-y-4">
              <input type="hidden" name="carnetId" value={carnet.id} />
              <input type="hidden" name="trabajadorId" value={carnet.trabajadorId} />

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">N.º de Carné</label>
                <input
                  name="numeroCarnet"
                  defaultValue={carnet.numeroCarnet}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  N.º de Expediente (opcional)
                </label>
                <input
                  name="numeroExpediente"
                  defaultValue={carnet.numeroExpediente ?? ''}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Emisión</label>
                  <input
                    name="fechaEmision"
                    type="date"
                    required
                    value={fechaEmision}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFechaEmision(val);
                      if (val) setFechaVencimiento(sumarTresAnios(val));
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Vencimiento
                  </label>
                  <input
                    name="fechaVencimiento"
                    type="date"
                    required
                    value={fechaVencimiento}
                    onChange={(e) => setFechaVencimiento(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAbierto(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {isPending ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}