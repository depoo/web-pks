import Link from 'next/link';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { historialLaboralTrabajador, personas, trabajadores } from '@/db/schema';
import { getHoyPeru } from '@/lib/date-utils';
import { HistorialForm } from '@/modules/personal/historial/historial-form';

export default async function HistorialLaboralPage() {
  const hoyPeru = getHoyPeru();

  const [listaTrabajadores, eventos] = await Promise.all([
    db
      .select({
        id: trabajadores.id,
        dni: personas.dni,
        apellidos: personas.apellidos,
        nombres: personas.nombres,
        estadoLaboral: trabajadores.estadoLaboral,
      })
      .from(trabajadores)
      .innerJoin(personas, eq(trabajadores.personaId, personas.id))
      .orderBy(asc(personas.apellidos)),
    db
      .select({
        id: historialLaboralTrabajador.id,
        tipoEvento: historialLaboralTrabajador.tipoEvento,
        fechaEvento: historialLaboralTrabajador.fechaEvento,
        motivo: historialLaboralTrabajador.motivo,
        observacion: historialLaboralTrabajador.observacion,
        dni: personas.dni,
        apellidos: personas.apellidos,
        nombres: personas.nombres,
      })
      .from(historialLaboralTrabajador)
      .innerJoin(trabajadores, eq(historialLaboralTrabajador.trabajadorId, trabajadores.id))
      .innerJoin(personas, eq(trabajadores.personaId, personas.id))
      .orderBy(desc(historialLaboralTrabajador.fechaEvento), desc(historialLaboralTrabajador.id)),
  ]);

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Historial Laboral y Reingresos</h1>
          <p className="text-sm text-slate-500">
            Control de ingresos, ceses y reingresos sin perder el historial de tareaje ni cuentas
          </p>
        </div>

        <Link
          href="/personal"
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          ← Volver a Personal
        </Link>
      </div>

      <HistorialForm
        hoyPeru={hoyPeru}
        trabajadores={listaTrabajadores.map((t) => ({
          id: t.id,
          label: `${t.apellidos}, ${t.nombres} (${t.dni}) — ${t.estadoLaboral}`,
        }))}
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Trabajador</th>
                <th className="px-4 py-3 text-center">Evento</th>
                <th className="px-4 py-3">Motivo</th>
                <th className="px-4 py-3">Observación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {eventos.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    Aún no hay movimientos laborales registrados.
                  </td>
                </tr>
              ) : (
                eventos.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">{e.fechaEvento}</td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-slate-900">
                        {e.apellidos}, {e.nombres}
                      </span>
                      <span className="block font-mono text-xs text-slate-500">DNI: {e.dni}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          e.tipoEvento === 'CESE'
                            ? 'bg-red-100 text-red-700'
                            : e.tipoEvento === 'REINGRESO'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {e.tipoEvento}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{e.motivo || '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{e.observacion || '—'}</td>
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