import Link from 'next/link';
import { and, asc, eq, gte, inArray, lte } from 'drizzle-orm';
import { db } from '@/db';
import {
  clientesUnidades,
  personas,
  tareajeDiario,
  tiposTurno,
  trabajadores,
} from '@/db/schema';
import { getHoyPeru } from '@/lib/date-utils';
import { getTurnoStyle } from '@/lib/turno-styles';

function generarDiasRango(anio: number, mes: number, corte: string): number[] {
  const ultimoDiaMes = new Date(anio, mes, 0).getDate();
  let inicio = 1;
  let fin = ultimoDiaMes;

  if (corte === 'Q1') {
    fin = Math.min(15, ultimoDiaMes);
  } else if (corte === 'Q2') {
    inicio = 16;
  }

  const dias: number[] = [];
  for (let d = inicio; d <= fin; d++) dias.push(d);
  return dias;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export default async function TareajeMatrizPage({
  searchParams,
}: {
  searchParams: Promise<{ unidadId?: string; mes?: string; corte?: string }>;
}) {
  const params = await searchParams;
  const hoyPeru = getHoyPeru(); // YYYY-MM-DD
  const mesDefault = hoyPeru.slice(0, 7); // YYYY-MM
  const mesSeleccionado =
    params.mes && /^\d{4}-\d{2}$/.test(params.mes) ? params.mes : mesDefault;
  const corteSeleccionado =
    params.corte === 'Q1' || params.corte === 'Q2' || params.corte === 'MES'
      ? params.corte
      : 'Q1';

  const [anioStr, mesStr] = mesSeleccionado.split('-');
  const anio = Number(anioStr);
  const mes = Number(mesStr);
  const dias = generarDiasRango(anio, mes, corteSeleccionado);
  const fechaInicio = `${mesSeleccionado}-${pad2(dias[0])}`;
  const fechaFin = `${mesSeleccionado}-${pad2(dias[dias.length - 1])}`;

  const [unidadesActivas, listaTurnos] = await Promise.all([
    db
      .select()
      .from(clientesUnidades)
      .where(eq(clientesUnidades.activo, true))
      .orderBy(asc(clientesUnidades.codigo)),
    db.select().from(tiposTurno).where(eq(tiposTurno.activo, true)).orderBy(asc(tiposTurno.id)),
  ]);

  const unidadIdSolicitada = Number(params.unidadId);
  const unidadActual =
    unidadesActivas.find((u) => u.id === unidadIdSolicitada) ?? unidadesActivas[0] ?? null;

  // Traer todos los registros del rango (todas las unidades) para detectar doblajes > 12h
  const registrosRango = await db
    .select({
      trabajadorId: tareajeDiario.trabajadorId,
      clienteUnidadId: tareajeDiario.clienteUnidadId,
      fecha: tareajeDiario.fecha,
      horasRegulares: tareajeDiario.horasRegulares,
      horasAdicionales: tareajeDiario.horasAdicionales,
      turnoCodigo: tiposTurno.codigo,
      cuentaComoLaborado: tiposTurno.cuentaComoLaborado,
    })
    .from(tareajeDiario)
    .innerJoin(tiposTurno, eq(tareajeDiario.tipoTurnoId, tiposTurno.id))
    .where(and(gte(tareajeDiario.fecha, fechaInicio), lte(tareajeDiario.fecha, fechaFin)));

  // Horas totales por trabajador+fecha en TODAS las unidades
  const horasGlobalesPorDia = new Map<string, number>();
  // Registros que pertenecen a la unidad seleccionada
  const registrosUnidad = registrosRango.filter((r) => {
    const key = `${r.trabajadorId}_${r.fecha}`;
    const total = Number(r.horasRegulares) + Number(r.horasAdicionales);
    horasGlobalesPorDia.set(key, (horasGlobalesPorDia.get(key) ?? 0) + total);
    return unidadActual ? r.clienteUnidadId === unidadActual.id : false;
  });

  // Incluir trabajadores que tengan unidad base = unidadActual O que hayan hecho turno en ella
  const idsConTurno = Array.from(new Set(registrosUnidad.map((r) => r.trabajadorId)));

  const trabajadoresBase = unidadActual
    ? await db
        .select({
          id: trabajadores.id,
          dni: personas.dni,
          apellidos: personas.apellidos,
          nombres: personas.nombres,
        })
        .from(trabajadores)
        .innerJoin(personas, eq(trabajadores.personaId, personas.id))
        .where(
          and(
            eq(trabajadores.unidadBaseId, unidadActual.id),
            eq(trabajadores.estadoLaboral, 'ACTIVO')
          )
        )
        .orderBy(asc(personas.apellidos))
    : [];

  const idsBaseSet = new Set(trabajadoresBase.map((t) => t.id));
  const idsExtra = idsConTurno.filter((id) => !idsBaseSet.has(id));

  const trabajadoresExtra =
    idsExtra.length > 0
      ? await db
          .select({
            id: trabajadores.id,
            dni: personas.dni,
            apellidos: personas.apellidos,
            nombres: personas.nombres,
          })
          .from(trabajadores)
          .innerJoin(personas, eq(trabajadores.personaId, personas.id))
          .where(inArray(trabajadores.id, idsExtra))
          .orderBy(asc(personas.apellidos))
      : [];

  const filasTrabajadores = [...trabajadoresBase, ...trabajadoresExtra].sort((a, b) =>
    a.apellidos.localeCompare(b.apellidos)
  );

  // Agrupar celdas: trabajadorId_fecha -> string[] de códigos
  const mapaCeldas = new Map<string, string[]>();
  const mapaHorasUnidad = new Map<number, number>();
  const mapaDiasLab = new Map<number, number>();
  const mapaFaltas = new Map<number, number>();
  const mapaDM = new Map<number, number>();

  for (const r of registrosUnidad) {
    const key = `${r.trabajadorId}_${r.fecha}`;
    const lista = mapaCeldas.get(key) ?? [];
    lista.push(r.turnoCodigo);
    mapaCeldas.set(key, lista);

    const horas = Number(r.horasRegulares) + Number(r.horasAdicionales);
    mapaHorasUnidad.set(r.trabajadorId, (mapaHorasUnidad.get(r.trabajadorId) ?? 0) + horas);

    if (r.cuentaComoLaborado) {
      mapaDiasLab.set(r.trabajadorId, (mapaDiasLab.get(r.trabajadorId) ?? 0) + 1);
    } else if (r.turnoCodigo === 'FALTA') {
      mapaFaltas.set(r.trabajadorId, (mapaFaltas.get(r.trabajadorId) ?? 0) + 1);
    } else if (r.turnoCodigo === 'DM') {
      mapaDM.set(r.trabajadorId, (mapaDM.get(r.trabajadorId) ?? 0) + 1);
    }
  }

  return (
    <section className="mx-auto max-w-full space-y-5 px-4 py-6">
      {/* Encabezado y filtros */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-l-4 border-slate-200 border-l-amber-500 bg-white p-5 shadow-xs">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">Matriz de Tareaje</h1>
            <Link
              href="/tareaje"
              className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              ← Volver a Vista Diaria
            </Link>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Rango mostrado: <span className="font-mono font-semibold">{fechaInicio}</span> al{' '}
            <span className="font-mono font-semibold">{fechaFin}</span>
          </p>
        </div>

        <form method="GET" action="/tareaje/matriz" className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="unidadId" className="mb-1 block text-xs font-semibold text-slate-700">
              Unidad Operativa
            </label>
            <select
              id="unidadId"
              name="unidadId"
              defaultValue={unidadActual?.id ?? ''}
              className="min-w-52 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500"
            >
              {unidadesActivas.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.codigo} — {u.nombreCliente}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="mes" className="mb-1 block text-xs font-semibold text-slate-700">
              Mes
            </label>
            <input
              id="mes"
              name="mes"
              type="month"
              defaultValue={mesSeleccionado}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label htmlFor="corte" className="mb-1 block text-xs font-semibold text-slate-700">
              Corte
            </label>
            <select
              id="corte"
              name="corte"
              defaultValue={corteSeleccionado}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500"
            >
              <option value="Q1">1ra Quincena (1–15)</option>
              <option value="Q2">2da Quincena (16–Fin)</option>
              <option value="MES">Mes Completo</option>
            </select>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            Consultar
          </button>
        </form>
      </div>

      {/* Leyenda */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-xs">
        <span className="text-xs font-bold tracking-wider text-slate-600 uppercase">Turnos:</span>
        {listaTurnos.map((turno) => (
          <span
            key={turno.id}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getTurnoStyle(turno.codigo).badgeClass}`}
          >
            {turno.codigo}
          </span>
        ))}
        <span className="ml-auto rounded-md border border-amber-400 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
          Borde ámbar = Doble turno (&gt;12 h en el día)
        </span>
      </div>

      {/* Cuadrícula matricial */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="sticky left-0 z-10 min-w-56 border-r border-slate-700 bg-slate-900 px-3 py-2.5 font-semibold">
                  Vigilante
                </th>
                {dias.map((d) => (
                  <th
                    key={d}
                    className="min-w-10 border-r border-slate-700 px-1 py-2 text-center font-mono"
                  >
                    {pad2(d)}
                  </th>
                ))}
                <th className="border-r border-slate-700 bg-slate-800 px-2 py-2 text-center">
                  Lab.
                </th>
                <th className="border-r border-slate-700 bg-slate-800 px-2 py-2 text-center">
                  DM
                </th>
                <th className="border-r border-slate-700 bg-slate-800 px-2 py-2 text-center">
                  Falta
                </th>
                <th className="bg-slate-800 px-2.5 py-2 text-right">Horas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filasTrabajadores.length === 0 ? (
                <tr>
                  <td
                    colSpan={dias.length + 5}
                    className="px-4 py-8 text-center text-sm text-slate-400"
                  >
                    No hay personal con unidad base asignada ni turnos registrados en{' '}
                    {unidadActual?.nombreCliente ?? 'esta unidad'} para este rango.
                  </td>
                </tr>
              ) : (
                filasTrabajadores.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-3 py-2">
                      <span className="block font-semibold text-slate-900">
                        {t.apellidos}, {t.nombres}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">DNI: {t.dni}</span>
                    </td>

                    {dias.map((d) => {
                      const fechaStr = `${mesSeleccionado}-${pad2(d)}`;
                      const key = `${t.id}_${fechaStr}`;
                      const codigos = mapaCeldas.get(key) ?? [];
                      const horasGlobales = horasGlobalesPorDia.get(key) ?? 0;
                      const esDobleTurno = horasGlobales > 12;

                      return (
                        <td
                          key={d}
                          title={
                            esDobleTurno
                              ? `Doble turno detectado: ${horasGlobales}h totales el ${fechaStr}`
                              : fechaStr
                          }
                          className={`border-r border-slate-100 px-0.5 py-1 text-center ${
                            esDobleTurno ? 'bg-amber-50 ring-1 ring-inset ring-amber-400' : ''
                          }`}
                        >
                          <div className="flex flex-col items-center gap-0.5">
                            {codigos.map((cod, idx) => (
                              <span
                                key={`${key}-${idx}`}
                                className={`inline-block min-w-7 rounded px-1 py-0.5 text-[10px] font-bold ${getTurnoStyle(cod).badgeClass}`}
                              >
                                {cod}
                              </span>
                            ))}
                          </div>
                        </td>
                      );
                    })}

                    <td className="border-r border-slate-200 bg-slate-50 px-2 py-2 text-center font-mono font-bold text-slate-800">
                      {mapaDiasLab.get(t.id) ?? 0}
                    </td>
                    <td className="border-r border-slate-200 bg-slate-50 px-2 py-2 text-center font-mono text-purple-700">
                      {mapaDM.get(t.id) ?? 0}
                    </td>
                    <td className="border-r border-slate-200 bg-slate-50 px-2 py-2 text-center font-mono text-red-700">
                      {mapaFaltas.get(t.id) ?? 0}
                    </td>
                    <td className="bg-slate-50 px-2.5 py-2 text-right font-mono font-bold text-slate-900">
                      {(mapaHorasUnidad.get(t.id) ?? 0).toFixed(2)}h
                    </td>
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