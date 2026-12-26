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

export function Navbar({ user }: { user: SessionPayload }) {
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
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`rounded-lg px-3 py-1.5 font-medium transition ${
                      activo
                        ? 'bg-slate-800 text-amber-400'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3 border-l border-slate-800 pl-4">
            <div className="text-right text-xs">
              <span className="block font-semibold text-white">{user.username}</span>
              <span className="text-amber-400">{user.rol}</span>
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-red-800 hover:bg-red-950 hover:text-red-200"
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