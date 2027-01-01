import Link from 'next/link';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { carnetsSucamec, personas, trabajadores } from '@/db/schema';
import { getHoyPeru } from '@/lib/date-utils';
import { CarnetForm } from '@/modules/personal/carnets/carnet-form';
import { CarnetsTabla } from '@/modules/personal/carnets/carnets-tabla';

export default async function CarnetsSucamecPage() {
  const hoyPeru = getHoyPeru();

  const [listaTrabajadores, carnets] = await Promise.all([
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
        id: carnetsSucamec.id,
        trabajadorId: carnetsSucamec.trabajadorId,
        numeroCarnet: carnetsSucamec.numeroCarnet,
        numeroExpediente: carnetsSucamec.numeroExpediente,
        fechaEmision: carnetsSucamec.fechaEmision,
        fechaVencimiento: carnetsSucamec.fechaVencimiento,
        activo: carnetsSucamec.activo,
        apellidos: personas.apellidos,
        nombres: personas.nombres,
        dni: personas.dni,
      })
      .from(carnetsSucamec)
      .innerJoin(trabajadores, eq(carnetsSucamec.trabajadorId, trabajadores.id))
      .innerJoin(personas, eq(trabajadores.personaId, personas.id))
      .orderBy(desc(carnetsSucamec.fechaVencimiento)),
  ]);

  const idsConCarnetActivo = new Set(carnets.filter((c) => c.activo).map((c) => c.trabajadorId));
  const sinCarnetCount = listaTrabajadores.filter(
    (t) => t.estadoLaboral === 'ACTIVO' && !idsConCarnetActivo.has(t.id)
  ).length;

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Control de Carnets SUCAMEC</h1>
          <p className="text-sm text-slate-500">
            Vigilancia Privada — Alertas automáticas de vencimiento a 15 días
          </p>
        </div>

        <Link
          href="/personal"
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          ← Volver a Personal
        </Link>
      </div>

      <CarnetForm
        trabajadores={listaTrabajadores.map((t) => ({
          id: t.id,
          label: `${t.apellidos}, ${t.nombres} (${t.dni})`,
        }))}
      />

      <CarnetsTabla carnets={carnets} hoyPeru={hoyPeru} sinCarnetCount={sinCarnetCount} />
    </section>
  );
}