import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import {
  cuentasBancariasTrabajador,
  entidadesBancarias,
  personas,
  trabajadores,
} from '@/db/schema';
import { CuentaForm } from '@/modules/personal/cuentas/cuenta-form';
import { CuentasTabla } from '@/modules/personal/cuentas/cuentas-tabla';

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
        trabajadorId: cuentasBancariasTrabajador.trabajadorId,
        entidadBancariaId: cuentasBancariasTrabajador.entidadBancariaId,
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

  const bancosOptions = listaBancos.map((b) => ({
    id: b.id,
    codigo: b.codigo,
    label: `${b.codigo} — ${b.nombre}`,
  }));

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
        bancos={bancosOptions}
      />

      <CuentasTabla cuentas={cuentas} bancos={bancosOptions} />
    </section>
  );
}