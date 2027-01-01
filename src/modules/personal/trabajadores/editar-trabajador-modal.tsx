'use client';

import { useActionState, useEffect, useState } from 'react';
import { actualizarTrabajadorAction, type PersonalActionState } from './actions';

interface UnidadOption {
  id: number;
  codigo: string;
  nombreCliente: string;
}

interface TrabajadorEditable {
  id: number;
  dni: string;
  apellidos: string;
  nombres: string;
  telefono: string | null;
  unidadBaseId: number | null;
  tipoPersonal: 'VIGILANTE' | 'APOYO_VOLANTE';
  estadoLaboral: 'EN_PRUEBA' | 'ACTIVO' | 'BAJA';
  tallaPolo: string | null;
  tallaPantalon: string | null;
  tallaCalzado: string | null;
}

const initialState: PersonalActionState = { error: null, success: null };

export function EditarTrabajadorModal({
  trabajador,
  unidades,
}: {
  trabajador: TrabajadorEditable;
  unidades: UnidadOption[];
}) {
  const [abierto, setAbierto] = useState(false);
  const [state, formAction, isPending] = useActionState(actualizarTrabajadorAction, initialState);

  useEffect(() => {
    if (state.success && abierto) {
      setAbierto(false);
    }
  }, [state.success]);

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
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
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 text-left shadow-xl">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Editar Trabajador</h3>
                <p className="text-xs text-slate-500">
                  {trabajador.apellidos}, {trabajador.nombres} — DNI: {trabajador.dni}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="rounded-lg px-2 py-1 text-sm font-bold text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {state.error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {state.error}
              </div>
            )}

            <form action={formAction} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input type="hidden" name="trabajadorId" value={trabajador.id} />

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Teléfono</label>
                <input
                  name="telefono"
                  type="text"
                  defaultValue={trabajador.telefono ?? ''}
                  placeholder="Ej. 956123456"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Unidad Base</label>
                <select
                  name="unidadBaseId"
                  defaultValue={trabajador.unidadBaseId ?? ''}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
                >
                  <option value="">Sin unidad fija (Volante)</option>
                  {unidades.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.codigo} — {u.nombreCliente}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Rol Operativo
                </label>
                <select
                  name="tipoPersonal"
                  defaultValue={trabajador.tipoPersonal}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
                >
                  <option value="VIGILANTE">Vigilante</option>
                  <option value="APOYO_VOLANTE">Apoyo / Volante</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Estado</label>
                <select
                  name="estadoLaboral"
                  defaultValue={trabajador.estadoLaboral}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
                >
                  <option value="ACTIVO">ACTIVO</option>
                  <option value="EN_PRUEBA">EN PRUEBA</option>
                  <option value="BAJA">BAJA</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Talla Polo</label>
                  <input
                    name="tallaPolo"
                    type="text"
                    defaultValue={trabajador.tallaPolo ?? ''}
                    placeholder="L"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-center text-sm uppercase outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Talla Pant.
                  </label>
                  <input
                    name="tallaPantalon"
                    type="text"
                    defaultValue={trabajador.tallaPantalon ?? ''}
                    placeholder="32"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-center text-sm uppercase outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Talla Calz.
                  </label>
                  <input
                    name="tallaCalzado"
                    type="text"
                    defaultValue={trabajador.tallaCalzado ?? ''}
                    placeholder="41"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-center text-sm outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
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