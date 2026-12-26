import { requireRole } from '@/lib/auth';
import { Navbar } from '@/components/layout/navbar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sesion = await requireRole();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <Navbar user={sesion} />
      <main>{children}</main>
    </div>
  );
}