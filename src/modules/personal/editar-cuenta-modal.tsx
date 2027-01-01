'use client';

import { useActionState, useEffect, useState } from 'react';
import { actualizarCuentaBancariaAction, type CuentaActionState } from './cuentas-actions';
import { FlashAlert } from '@/components/ui/flash-alert';
import { formatearNumeroCuenta, getPlaceholderCuenta, soloDigitos } from '@/lib/bank-utils';

interface OptionItem {
  id: number;
  codigo: string;
  label: string;
}

export interface CuentaEditable {
  id: number;
  trabajadorId: number;
  entidadBancariaId: number;
  numeroCuenta: string;
  cci: string | null;
  esPrincipal: boolean;
  apellidos: string;
  nombres: string;
  dni: string;
  bancoCodigo: string;
}

const initialState: CuentaActionState = { error: null, success: null };

export function EditarCuentaModal({
  cuenta,
  bancos,
}: {
  cuenta: CuentaEditable;
  bancos: OptionItem[];
}) {
  const [abierto, setAbierto] = useState(false);
  const [state, formAction, isPending] = useActionState(actualizarCuentaBancariaAction, initialState);
  const [bancoId, setBancoId] = useState(String(cuenta.entidadBancariaId));
  const [numeroCuenta, setNumeroCuenta] = useState(
    formatearNumeroCuenta(cuenta.numeroCuenta, cuenta.bancoCodigo)
  );
  const [telefono, setTelefono] = useState(
    cuenta.bancoCodigo === 'YAPE' ? soloDigitos(cuenta.numeroCuenta).slice(0, 9) : ''
  );

  const bancoActual = bancos.find((b) => String(b.id) === bancoId);
  const esYape = bancoActual?.codigo === 'YAPE';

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
          setBancoId(String(cuenta.entidadBancariaId));
          setNumeroCuenta(formatearNumeroCuenta(cuenta.numeroCuenta, cuenta.bancoCodigo));
          setTelefono(
            cuenta.bancoCodigo === 'YAPE' ? soloDigitos(cuenta.numeroCuenta).slice(0, 9) : ''
          );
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
                <h3 className="text-lg font-bold text-slate-900">Editar Cuenta Bancaria</h3>
                <p className="text-xs text-slate-500">
                  {cuenta.apellidos}, {cuenta.nombres} — DNI: {cuenta.dni}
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
              <input type="hidden" name="cuentaId" value={cuenta.id} />
              <input type="hidden" name="trabajadorId" value={cuenta.trabajadorId} />

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Entidad Bancaria
                </label>
                <select
                  name="entidadBancariaId"
                  value={bancoId}
                  onChange={(e) => {
                    const nuevoId = e.target.value;
                    setBancoId(nuevoId);
                    const nb = bancos.find((b) => String(b.id) === nuevoId);
                    if (nb?.codigo !== 'YAPE') {
                      setNumeroCuenta((prev) => formatearNumeroCuenta(prev, nb?.codigo));
                    }
                  }}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
                >
                  {bancos.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              {esYape ? (
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Teléfono (Yape)
                  </label>
                  <input
                    name="telefono"
                    type="tel"
                    value={telefono}
                    required
                    onChange={(e) => setTelefono(soloDigitos(e.target.value).slice(0, 9))}
                    placeholder="Ej. 956123456"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-amber-500"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      N.º de Cuenta
                    </label>
                    <input
                      name="numeroCuenta"
                      value={numeroCuenta}
                      required
                      onChange={(e) =>
                        setNumeroCuenta(formatearNumeroCuenta(e.target.value, bancoActual?.codigo))
                      }
                      placeholder={getPlaceholderCuenta(bancoActual?.codigo)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      CCI (opcional)
                    </label>
                    <input
                      name="cci"
                      defaultValue={cuenta.cci ?? ''}
                      placeholder="Opcional"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-amber-500"
                    />
                  </div>
                </>
              )}

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  name="esPrincipal"
                  type="checkbox"
                  defaultChecked={cuenta.esPrincipal}
                  className="h-4 w-4"
                />
                Cuenta principal para depósito de pago
              </label>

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