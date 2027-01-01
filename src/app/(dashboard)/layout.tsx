import { redirect } from 'next/navigation';
import { and, eq, lte } from 'drizzle-orm';
import { db } from '@/db';
import { carnetsSucamec } from '@/db/schema';
import { getSesion } from '@/lib/auth';
import { getHoyPeru } from '@/lib/date-utils';
import { Navbar } from '@/components/layout/navbar';

function sumarDiasISO(fechaISO: string, dias: number): string {
  const fecha = new Date(`${fechaISO}T00:00:00`);
  fecha.setDate(fecha.getDate() + dias);
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSesion();
  if (!session) {
    redirect('/login');
  }

  const hoyPeru = getHoyPeru();
  const limite15Dias = sumarDiasISO(hoyPeru, 15);

  const carnetsAlerta = await db
    .select({ id: carnetsSucamec.id })
    .from(carnetsSucamec)
    .where(
      and(
        eq(carnetsSucamec.activo, true),
        lte(carnetsSucamec.fechaVencimiento, limite15Dias)
      )
    );

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={session} alertasCarnets={carnetsAlerta.length} />
      <main>{children}</main>
    </div>
  );
}