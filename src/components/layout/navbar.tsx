'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutAction } from '@/modules/auth/actions';
import type { SessionPayload } from '@/lib/auth';

const NAV_ITEMS = [
  { label: 'Tareaje Diario', href: '/tareaje' },
  { label: 'Personal', href: '/personal' },
  { label: 'Almacén', href: '/almacen' },
];

export function Navbar({
  user,
  alertasCarnets = 0,
}: {
  user: SessionPayload;
  alertasCarnets?: number;
}) {
  const pathname = usePathname();

  return (
    <header className="border-b border-slate-800 bg-slate-900 text-white shadow-sm">
      <nav
        aria-label="Navegación principal"
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3"
      >
        <Link href="/tareaje" className="flex items-center gap-3 focus:outline-none">
          <span className="rounded bg-amber-500 px-2 py-0.5 text-xs font-bold tracking-wider text-slate-950">
            PKS
          </span>
          <span className="text-base font-semibold tracking-tight">
            PKS Security — Gestión Operativa
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-4">
          <ul className="flex items-center gap-1 text-sm">
            {NAV_ITEMS.map((item) => {
              const activo = pathname.startsWith(item.href);
              const mostrarBadge = item.href === '/personal' && alertasCarnets > 0;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${
                      activo
                        ? 'bg-slate-800 text-amber-400'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {mostrarBadge && (
                      <span
                        title={`${alertasCarnets} carné(s) SUCAMEC vencido(s) o por vencer (≤15 días)`}
                        className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-slate-950"
                      >
                        {alertasCarnets}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3 border-l border-slate-700 pl-4">
            <div className="text-right text-xs leading-tight">
              <p className="font-semibold text-white">{user.username}</p>
              <p className="text-amber-400">{user.rol}</p>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800 hover:text-white"
              >
                Salir
              </button>
            </form>
          </div>
        </div>
      </nav>
    </header>
  );
}