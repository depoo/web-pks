'use client';

import { useActionState } from 'react';
import { registrarCuentaBancariaAction, type CuentaActionState } from './cuentas-actions';

interface OptionItem {
  id: number;
  label: string;
}

const initialState: CuentaActionState = { error: null, success: null };

export function CuentaForm({
  trabajadores,
  bancos,
}: {
  trabajadores: OptionItem[];
  bancos: OptionItem[];
}) {
  const [state, formAction, isPending] = useActionState(registrarCuentaBancariaAction, initialState);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="mb-4 text-base font-semibold text-slate-800">Registrar Cuenta Bancaria</h2>

      {state.error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {state.error}
        </div>
      )}
      {state.success && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          {state.success}
        </div>
      )}

      <form action={formAction} className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="md:col-span-2">
          <label htmlFor="trabajadorId" className="mb-1 block text-xs font-medium text-slate-600">
            Trabajador
          </label>
          <select
            id="trabajadorId"
            name="trabajadorId"
            required
            defaultValue=""
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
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
          <label htmlFor="entidadBancariaId" className="mb-1 block text-xs font-medium text-slate-600">
            Entidad Bancaria
          </label>
          <select
            id="entidadBancariaId"
            name="entidadBancariaId"
            required
            defaultValue=""
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="" disabled>
              Seleccione banco...
            </option>
            {bancos.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="numeroCuenta" className="mb-1 block text-xs font-medium text-slate-600">
            N.º de Cuenta / Teléfono
          </label>
          <input
            id="numeroCuenta"
            name="numeroCuenta"
            required
            placeholder="Ej. 191-12345678-0-12"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="cci" className="mb-1 block text-xs font-medium text-slate-600">
            CCI (opcional)
          </label>
          <input
            id="cci"
            name="cci"
            placeholder="Ej. 002191..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div className="flex items-center gap-2 pt-5 md:col-span-2">
          <input id="esPrincipal" name="esPrincipal" type="checkbox" className="h-4 w-4" />
          <label htmlFor="esPrincipal" className="text-xs font-medium text-slate-700">
            Marcar como cuenta principal para depósito de pago
          </label>
        </div>

        <div className="flex items-end justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {isPending ? 'Guardando...' : '+ Guardar Cuenta'}
          </button>
        </div>
      </form>
    </div>
  );
}