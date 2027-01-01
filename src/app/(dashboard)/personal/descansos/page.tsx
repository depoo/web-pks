import Link from 'next/link';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { descansosMedicos, personas, trabajadores } from '@/db/schema';
import { DescansoForm } from '@/modules/personal/descansos/descanso-form';
import { anularDescansoMedicoAction } from '@/modules/personal/descansos/descansos-actions';
import {
  ExportarDescansosExcel,
  type DescansoExportRow,
} from '@/modules/personal/descansos/exportar-descansos-excel';
import { formatearFechaPeru } from '@/lib/date-utils';

export default async function DescansosMedicosPage() {
  const [listaTrabajadores, registros] = await Promise.all([
    db
      .select({
        id: trabajadores.id,
        dni: personas.dni,
        apellidos: personas.apellidos,
        nombres: personas.nombres,
      })
      .from(trabajadores)
      .innerJoin(personas, eq(trabajadores.personaId, personas.id))
      .orderBy(asc(personas.apellidos)),
    db
      .select({
        id: descansosMedicos.id,
        codigoCitt: descansosMedicos.codigoCitt,
        fechaInicio: descansosMedicos.fechaInicio,
        fechaFin: descansosMedicos.fechaFin,
        dias: descansosMedicos.dias,
        diagnostico: descansosMedicos.diagnostico,
        observacion: descansosMedicos.observacion,
        activo: descansosMedicos.activo,
        dni: personas.dni,
        apellidos: personas.apellidos,
        nombres: personas.nombres,
      })
      .from(descansosMedicos)
      .innerJoin(trabajadores, eq(descansosMedicos.trabajadorId, trabajadores.id))
      .innerJoin(personas, eq(trabajadores.personaId, personas.id))
      .orderBy(desc(descansosMedicos.fechaInicio)),
  ]);

  const rowsParaExcel: DescansoExportRow[] = registros.map((r) => ({
    dni: r.dni,
    apellidos: r.apellidos,
    nombres: r.nombres,
    codigoCitt: r.codigoCitt ?? null,
    fechaInicio: r.fechaInicio,
    fechaFin: r.fechaFin,
    dias: r.dias,
    motivo: r.diagnostico || r.observacion || null,
  }));

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Descansos Médicos (CITT)
          </h1>
          <p className="text-sm text-slate-500">
            Registro y control de certificados de incapacidad temporal para el
            trabajo
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExportarDescansosExcel rows={rowsParaExcel} />
          <Link
            href="/personal"
            className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            ← Volver a Personal
          </Link>
        </div>
      </div>

      <DescansoForm
        trabajadores={listaTrabajadores.map((t) => ({
          id: t.id,
          label: `${t.apellidos}, ${t.nombres} (${t.dni})`,
        }))}
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Trabajador</th>
                <th className="px-4 py-3">Código CITT</th>
                <th className="px-4 py-3 text-center">Inicio</th>
                <th className="px-4 py-3 text-center">Fin</th>
                <th className="px-4 py-3 text-center">Días</th>
                <th className="px-4 py-3">Diagnóstico</th>
                <th className="px-4 py-3 text-center">Estado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {registros.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-slate-400"
                  >
                    No hay descansos médicos registrados todavía.
                  </td>
                </tr>
              ) : (
                registros.map((r) => {
                  const toggle = anularDescansoMedicoAction.bind(
                    null,
                    r.id,
                    r.activo,
                  );
                  return (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-900">
                          {r.apellidos}, {r.nombres}
                        </span>
                        <span className="block font-mono text-xs text-slate-500">
                          DNI: {r.dni}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-purple-800">
                        {r.codigoCitt}
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs text-slate-700">
                        {formatearFechaPeru(r.fechaInicio)}
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs text-slate-700">
                        {formatearFechaPeru(r.fechaFin)}
                      </td>
                      <td className="px-4 py-3 text-center font-mono font-bold text-slate-900">
                        {r.dias}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {r.diagnostico || '—'}
                        {r.observacion && (
                          <span className="block text-xs text-slate-400">
                            {r.observacion}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            r.activo
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {r.activo ? 'VIGENTE' : 'ANULADO'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <form action={toggle}>
                          <button
                            type="submit"
                            className={`text-xs font-semibold hover:underline ${
                              r.activo ? 'text-red-600' : 'text-emerald-700'
                            }`}
                          >
                            {r.activo ? 'Anular' : 'Restaurar'}
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}