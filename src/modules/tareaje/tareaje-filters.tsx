'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

interface UnidadOption {
  id: number;
  codigo: string;
  nombreCliente: string;
}

export function TareajeFilters({
  unidades,
  unidadActualId,
  fechaActual,
  hoyPeru,
}: {
  unidades: UnidadOption[];
  unidadActualId: number;
  fechaActual: string;
  hoyPeru: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function navegar(nuevaUnidadId: string, nuevaFecha: string) {
    startTransition(() => {
      router.push(`/tareaje?unidadId=${nuevaUnidadId}&fecha=${nuevaFecha}`);
    });
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div>
        <label htmlFor="unidadId" className="mb-1 block text-xs font-semibold text-slate-700">
          Unidad Operativa
        </label>
        <select
          id="unidadId"
          value={unidadActualId}
          disabled={isPending}
          onChange={(e) => navegar(e.target.value, fechaActual)}
          className="min-w-60 cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 disabled:opacity-60"
        >
          {unidades.map((u) => (
            <option key={u.id} value={u.id}>
              {u.codigo} — {u.nombreCliente}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="fecha" className="mb-1 block text-xs font-semibold text-slate-700">
          Fecha (máx. hoy)
        </label>
        <input
          id="fecha"
          type="date"
          max={hoyPeru}
          value={fechaActual}
          disabled={isPending}
          onClick={(e) => {
            try {
              e.currentTarget.showPicker?.();
            } catch {
              // Navegadores sin soporte de showPicker
            }
          }}
          onChange={(e) => {
            if (e.target.value) {
              navegar(String(unidadActualId), e.target.value);
            }
          }}
          className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500 disabled:opacity-60"
        />
      </div>

      {isPending && (
        <span className="pb-2.5 text-xs font-medium text-amber-600">Actualizando...</span>
      )}
    </div>
  );
}