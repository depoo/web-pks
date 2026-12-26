import { redirect } from 'next/navigation';
import { getSesion } from '@/lib/auth';
import { LoginForm } from '@/modules/auth/login-form';

export default async function LoginPage() {
  const sesion = await getSesion();
  if (sesion) {
    redirect('/tareaje');
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-900 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-white p-8 shadow-xl">
        <div className="mb-6 text-center">
          <span className="inline-block rounded-md bg-amber-500 px-3 py-1 text-xs font-bold tracking-widest text-slate-950">
            PKS SECURITY SAC
          </span>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">Acceso al Sistema</h1>
          <p className="mt-1 text-sm text-slate-500">Gestión Operativa, Tareaje y Almacén</p>
        </div>

        <LoginForm />
      </div>
    </main>
  );
}