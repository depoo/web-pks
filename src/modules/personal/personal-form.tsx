'use client';

import { useActionState } from 'react';
import { crearTrabajadorAction, type PersonalActionState } from './actions';

interface UnidadOption {
  id: number;
  codigo: string;
  nombreCliente: string;
}

const initialState: PersonalActionState = { error: null, success: null };

export function PersonalForm({ unidades }: { unidades: UnidadOption[] }) {
  const [state, formAction, isPending] = useActionState(crearTrabajadorAction, initialState);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="mb-4 text-base font-semibold text-slate-800">Registrar Nuevo Personal</h2>

      {state.error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}

      {state.success && (
        <div
          role="status"
          className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700"
        >
          {state.success}
        </div>
      )}

      <form action={formAction} className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div>
          <label htmlFor="dni" className="mb-1 block text-xs font-medium text-slate-600">
            DNI
          </label>
          <input
            id="dni"
            name="dni"
            type="text"
            required
            placeholder="Ej. 21575354"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label htmlFor="apellidos" className="mb-1 block text-xs font-medium text-slate-600">
            Apellidos
          </label>
          <input
            id="apellidos"
            name="apellidos"
            type="text"
            required
            placeholder="Ej. Meza Cortez"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label htmlFor="nombres" className="mb-1 block text-xs font-medium text-slate-600">
            Nombres
          </label>
          <input
            id="nombres"
            name="nombres"
            type="text"
            required
            placeholder="Ej. Oscar Elnath"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label htmlFor="telefono" className="mb-1 block text-xs font-medium text-slate-600">
            Teléfono (opcional)
          </label>
          <input
            id="telefono"
            name="telefono"
            type="text"
            placeholder="Ej. 956123456"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label htmlFor="unidadBaseId" className="mb-1 block text-xs font-medium text-slate-600">
            Unidad Base
          </label>
          <select
            id="unidadBaseId"
            name="unidadBaseId"
            defaultValue=""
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
          <label htmlFor="tipoPersonal" className="mb-1 block text-xs font-medium text-slate-600">
            Rol Operativo
          </label>
          <select
            id="tipoPersonal"
            name="tipoPersonal"
            defaultValue="VIGILANTE"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
          >
            <option value="VIGILANTE">Vigilante</option>
            <option value="APOYO_VOLANTE">Apoyo / Volante</option>
          </select>
        </div>

        <div>
          <label htmlFor="estadoLaboral" className="mb-1 block text-xs font-medium text-slate-600">
            Estado
          </label>
          <select
            id="estadoLaboral"
            name="estadoLaboral"
            defaultValue="ACTIVO"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
          >
            <option value="ACTIVO">ACTIVO</option>
            <option value="EN_PRUEBA">EN PRUEBA</option>
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label htmlFor="tallaPolo" className="mb-1 block text-[11px] font-medium text-slate-600">
              Polo
            </label>
            <input
              id="tallaPolo"
              name="tallaPolo"
              placeholder="L"
              className="w-full rounded-lg border border-slate-300 px-2 py-2 text-center text-sm uppercase outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label htmlFor="tallaPantalon" className="mb-1 block text-[11px] font-medium text-slate-600">
              Pant.
            </label>
            <input
              id="tallaPantalon"
              name="tallaPantalon"
              placeholder="32"
              className="w-full rounded-lg border border-slate-300 px-2 py-2 text-center text-sm uppercase outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label htmlFor="tallaCalzado" className="mb-1 block text-[11px] font-medium text-slate-600">
              Calz.
            </label>
            <input
              id="tallaCalzado"
              name="tallaCalzado"
              placeholder="41"
              className="w-full rounded-lg border border-slate-300 px-2 py-2 text-center text-sm outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="flex justify-end md:col-span-4">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {isPending ? 'Guardando...' : '+ Registrar Trabajador'}
          </button>
        </div>
      </form>
    </div>
  );
}