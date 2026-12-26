import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import {
  cuentasBancariasTrabajador,
  entidadesBancarias,
  personas,
  trabajadores,
} from '@/db/schema';
import { CuentaForm } from '@/modules/personal/cuenta-form';
import { CopiarButton } from '@/modules/personal/copiar-button';
import { toggleEstadoCuentaAction } from '@/modules/personal/cuentas-actions';

export default async function CuentasBancariasPage() {
  const [listaTrabajadores, listaBancos, cuentas] = await Promise.all([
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
      .select()
      .from(entidadesBancarias)
      .where(eq(entidadesBancarias.activo, true))
      .orderBy(asc(entidadesBancarias.nombre)),
    db
      .select({
        id: cuentasBancariasTrabajador.id,
        numeroCuenta: cuentasBancariasTrabajador.numeroCuenta,
        cci: cuentasBancariasTrabajador.cci,
        esPrincipal: cuentasBancariasTrabajador.esPrincipal,
        activo: cuentasBancariasTrabajador.activo,
        bancoCodigo: entidadesBancarias.codigo,
        bancoNombre: entidadesBancarias.nombre,
        apellidos: personas.apellidos,
        nombres: personas.nombres,
        dni: personas.dni,
      })
      .from(cuentasBancariasTrabajador)
      .innerJoin(trabajadores, eq(cuentasBancariasTrabajador.trabajadorId, trabajadores.id))
      .innerJoin(personas, eq(trabajadores.personaId, personas.id))
      .innerJoin(
        entidadesBancarias,
        eq(cuentasBancariasTrabajador.entidadBancariaId, entidadesBancarias.id)
      )
      .orderBy(asc(personas.apellidos)),
  ]);

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cuentas Bancarias del Personal</h1>
          <p className="text-sm text-slate-500">
            Balotario digital de cuentas para depósito de pagos y múltiples bancos por trabajador
          </p>
        </div>

        <Link
          href="/personal"
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          ← Volver a Personal
        </Link>
      </div>

      <CuentaForm
        trabajadores={listaTrabajadores.map((t) => ({
          id: t.id,
          label: `${t.apellidos}, ${t.nombres} (${t.dni})`,
        }))}
        bancos={listaBancos.map((b) => ({
          id: b.id,
          label: `${b.codigo} — ${b.nombre}`,
        }))}
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-3">Trabajador</th>
                <th className="px-4 py-3">Entidad Bancaria</th>
                <th className="px-4 py-3">Número de Cuenta / CCI</th>
                <th className="px-4 py-3 text-center">Estado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cuentas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    No hay cuentas bancarias registradas todavía.
                  </td>
                </tr>
              ) : (
                cuentas.map((c) => {
                  const toggle = toggleEstadoCuentaAction.bind(null, c.id, c.activo);
                  return (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-900">
                          {c.apellidos}, {c.nombres}
                        </span>
                        <span className="block font-mono text-xs text-slate-500">DNI: {c.dni}</span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-700">
                        {c.bancoCodigo}
                        <span className="block text-xs font-normal text-slate-500">
                          {c.bancoNombre}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-800">
                        <div className="flex items-center">
                          <span>{c.numeroCuenta}</span>
                          <CopiarButton valor={c.numeroCuenta} />
                        </div>
                        {c.cci && (
                          <div className="mt-1 flex items-center text-slate-500">
                            <span>CCI: {c.cci}</span>
                            <CopiarButton valor={c.cci} />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            !c.activo
                              ? 'bg-red-100 text-red-700'
                              : c.esPrincipal
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {!c.activo ? 'INACTIVA' : c.esPrincipal ? 'PRINCIPAL' : 'SECUNDARIA'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <form action={toggle}>
                          <button
                            type="submit"
                            className={`text-xs font-semibold hover:underline ${
                              c.activo ? 'text-red-600' : 'text-emerald-700'
                            }`}
                          >
                            {c.activo ? 'Desactivar' : 'Activar'}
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