'use client';

import { useActionState, useState } from 'react';
import { registrarCuentaBancariaAction, type CuentaActionState } from './cuentas-actions';
import { FlashAlert } from '@/components/ui/flash-alert';
import { formatearNumeroCuenta, getPlaceholderCuenta, soloDigitos } from '@/lib/bank-utils';

interface OptionItem {
  id: number;
  codigo: string;
  label: string;
}

const initialState: CuentaActionState = { error: null, success: null };

export function CuentaForm({
  trabajadores,
  bancos,
}: {
  trabajadores: { id: number; label: string }[];
  bancos: OptionItem[];
}) {
  const [state, formAction, isPending] = useActionState(registrarCuentaBancariaAction, initialState);
  const [dismissKey, setDismissKey] = useState(0);
  const [bancoId, setBancoId] = useState('');
  const [numeroCuenta, setNumeroCuenta] = useState('');
  const [telefono, setTelefono] = useState('');

  const bancoActual = bancos.find((b) => String(b.id) === bancoId);
  const esYape = bancoActual?.codigo === 'YAPE';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="mb-4 text-base font-semibold text-slate-800">Registrar Cuenta Bancaria</h2>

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
            <label htmlFor="entidadBancariaId" className="mb-1 block text-xs font-medium text-slate-600">
              Entidad Bancaria
            </label>
            <select
              id="entidadBancariaId"
              name="entidadBancariaId"
              required
              value={bancoId}
              onChange={(e) => {
                const nuevoId = e.target.value;
                setBancoId(nuevoId);
                const nuevoBanco = bancos.find((b) => String(b.id) === nuevoId);
                if (nuevoBanco?.codigo === 'YAPE') {
                  setNumeroCuenta('');
                } else {
                  setNumeroCuenta((prev) => formatearNumeroCuenta(prev, nuevoBanco?.codigo));
                }
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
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
              N.º de Cuenta
            </label>
            <input
              id="numeroCuenta"
              name="numeroCuenta"
              value={numeroCuenta}
              disabled={esYape}
              required={!esYape}
              onChange={(e) =>
                setNumeroCuenta(formatearNumeroCuenta(e.target.value, bancoActual?.codigo))
              }
              placeholder={getPlaceholderCuenta(bancoActual?.codigo)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-amber-500 disabled:bg-slate-100 disabled:text-slate-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4 md:items-end">
          <div>
            <label htmlFor="telefono" className="mb-1 block text-xs font-medium text-slate-600">
              Teléfono (Yape)
            </label>
            <input
              id="telefono"
              name="telefono"
              type="tel"
              value={telefono}
              required={esYape}
              onChange={(e) => setTelefono(soloDigitos(e.target.value).slice(0, 9))}
              placeholder="Ej. 956123456"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label htmlFor="cci" className="mb-1 block text-xs font-medium text-slate-600">
              CCI (opcional)
            </label>
            <input
              id="cci"
              name="cci"
              disabled={esYape}
              placeholder="Ej. 002191..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-amber-500 disabled:bg-slate-100 disabled:text-slate-400"
            />
          </div>

          <label
            htmlFor="esPrincipal"
            className="flex items-center gap-2 pb-2.5 text-xs font-medium text-slate-700"
          >
            <input id="esPrincipal" name="esPrincipal" type="checkbox" className="h-4 w-4" />
            Cuenta principal para pagos
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-lg bg-slate-900 px-6 py-2 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {isPending ? 'Guardando...' : '+ Guardar Cuenta'}
          </button>
        </div>
      </form>
    </div>
  );
}