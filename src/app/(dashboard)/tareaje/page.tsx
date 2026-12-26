import Link from 'next/link';
import { and, asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import {
  clientesUnidades,
  personas,
  tareajeDiario,
  tiposTurno,
  trabajadores,
} from '@/db/schema';
import { getHoyPeru, esFechaFuturaEnPeru } from '@/lib/date-utils';
import { getTurnoStyle } from '@/lib/turno-styles';
import { TareajeFilters } from '@/modules/tareaje/tareaje-filters';
import { TareajeForm } from '@/modules/tareaje/tareaje-form';

export default async function TareajePage({
  searchParams,
}: {
  searchParams: Promise<{ unidadId?: string; fecha?: string }>;
}) {
  const params = await searchParams;
  const hoyPeru = getHoyPeru();
  const fechaSeleccionada =
    params.fecha && !esFechaFuturaEnPeru(params.fecha) ? params.fecha : hoyPeru;

  const [unidadesActivas, listaTurnos, personalActivo] = await Promise.all([
    db
      .select()
      .from(clientesUnidades)
      .where(eq(clientesUnidades.activo, true))
      .orderBy(asc(clientesUnidades.codigo)),
    db.select().from(tiposTurno).where(eq(tiposTurno.activo, true)).orderBy(asc(tiposTurno.id)),
    db
      .select({
        id: trabajadores.id,
        dni: personas.dni,
        apellidos: personas.apellidos,
        nombres: personas.nombres,
      })
      .from(trabajadores)
      .innerJoin(personas, eq(trabajadores.personaId, personas.id))
      .where(eq(trabajadores.estadoLaboral, 'ACTIVO'))
      .orderBy(asc(personas.apellidos)),
  ]);

  const unidadIdSolicitada = Number(params.unidadId);
  const unidadActual =
    unidadesActivas.find((u) => u.id === unidadIdSolicitada) ?? unidadesActivas[0] ?? null;

  const registros = unidadActual
    ? await db
        .select({
          id: tareajeDiario.id,
          fecha: tareajeDiario.fecha,
          horasRegulares: tareajeDiario.horasRegulares,
          observacion: tareajeDiario.observacion,
          dni: personas.dni,
          apellidos: personas.apellidos,
          nombres: personas.nombres,
          turnoCodigo: tiposTurno.codigo,
        })
        .from(tareajeDiario)
        .innerJoin(trabajadores, eq(tareajeDiario.trabajadorId, trabajadores.id))
        .innerJoin(personas, eq(trabajadores.personaId, personas.id))
        .innerJoin(tiposTurno, eq(tareajeDiario.tipoTurnoId, tiposTurno.id))
        .where(
          and(
            eq(tareajeDiario.fecha, fechaSeleccionada),
            eq(tareajeDiario.clienteUnidadId, unidadActual.id)
          )
        )
        .orderBy(asc(personas.apellidos))
    : [];

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      {/* Encabezado + Filtros reactivos */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-l-4 border-slate-200 border-l-amber-500 bg-white p-5 shadow-xs">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">Control de Tareaje Diario</h1>
            <Link
              href="/tareaje/matriz"
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              Ver Matriz (1–15 / 16–31)
            </Link>
          </div>
          <p className="text-sm text-slate-500">
            Selecciona la unidad operativa para gestionar su personal asignado
          </p>
        </div>

        {unidadActual && (
          <TareajeFilters
            unidades={unidadesActivas}
            unidadActualId={unidadActual.id}
            fechaActual={fechaSeleccionada}
            hoyPeru={hoyPeru}
          />
        )}
      </div>

      {/* Leyenda de turnos con contraste alto desde el frontend */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-xs">
        <span className="text-xs font-bold tracking-wider text-slate-600 uppercase">Turnos:</span>
        {listaTurnos.map((turno) => (
          <span
            key={turno.id}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide shadow-xs ${getTurnoStyle(turno.codigo).badgeClass}`}
          >
            <span>{turno.codigo}</span>
            <span className="font-medium">— {turno.descripcion}</span>
          </span>
        ))}
      </div>

      {/* Formulario de registro */}
      {unidadActual && (
        <TareajeForm
          key={`${unidadActual.id}-${fechaSeleccionada}`}
          fecha={fechaSeleccionada}
          unidadId={unidadActual.id}
          unidadNombre={`${unidadActual.codigo} — ${unidadActual.nombreCliente}`}
          trabajadores={personalActivo}
          tiposTurno={listaTurnos}
        />
      )}

      {/* Tabla filtrada SOLO para la unidad seleccionada */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <h2 className="text-base font-bold text-slate-800">
            Personal en{' '}
            {unidadActual ? `${unidadActual.codigo} — ${unidadActual.nombreCliente}` : 'Unidad'}
          </h2>
          <span className="rounded-md bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {registros.length} registro(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Vigilante</th>
                <th className="px-4 py-3 text-center">Turno</th>
                <th className="px-4 py-3 text-center">Fecha</th>
                <th className="px-4 py-3 text-right">Horas Reg.</th>
                <th className="px-4 py-3">Observación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {registros.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    No hay registros en {unidadActual?.nombreCliente ?? 'esta unidad'} para la fecha{' '}
                    {fechaSeleccionada}.
                  </td>
                </tr>
              ) : (
                registros.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <span className="font-medium text-slate-900">
                        {item.apellidos}, {item.nombres}
                      </span>
                      <span className="block font-mono text-xs text-slate-500">
                        DNI: {item.dni}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block min-w-12 rounded-md px-2.5 py-1 text-xs font-bold ${getTurnoStyle(item.turnoCodigo).badgeClass}`}
                      >
                        {item.turnoCodigo}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-xs text-slate-700">
                      {item.fecha}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-800">
                      {item.horasRegulares} h
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item.observacion || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}