'use client';

import { useEffect, useRef, useState } from 'react';

interface CallyDatepickerProps {
  name: string;
  value: string;
  onChange: (fechaISO: string) => void;
  placeholder?: string;
  required?: boolean;
}

export function CallyDatepicker({
  name,
  value,
  onChange,
  placeholder = 'Selecciona una fecha',
  required = false,
}: CallyDatepickerProps) {
  const [abierto, setAbierto] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const calendarRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    import('cally');
  }, []);

  // Cerrar al hacer clic fuera o presionar Escape
  useEffect(() => {
    if (!abierto) return;

    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setAbierto(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setAbierto(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [abierto]);

  useEffect(() => {
    const el = calendarRef.current;
    if (!el) return;

    const handleChange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target?.value) {
        onChange(target.value);
        setAbierto(false);
      }
    };

    el.addEventListener('change', handleChange);
    return () => el.removeEventListener('change', handleChange);
  }, [onChange, abierto]);

  return (
    <div ref={containerRef} className="relative w-full">
      <input type="hidden" name={name} value={value} required={required} />

      <button
        type="button"
        onClick={() => setAbierto((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm text-slate-900 transition outline-none focus:border-amber-500"
      >
        <span className={value ? 'font-mono text-slate-900' : 'text-slate-400'}>
          {value || placeholder}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-4 w-4 text-slate-500"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      </button>

      {abierto && (
        <div className="absolute left-0 z-50 mt-2 rounded-xl border border-slate-200 bg-white p-3 text-slate-900 shadow-lg">
          <calendar-date
            ref={calendarRef}
            className="cally bg-white text-slate-900"
            value={value}
            locale="es-PE"
          >
            <svg
              aria-label="Mes anterior"
              className="size-4 fill-current text-slate-700"
              slot="previous"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
            >
              <path d="M15.75 19.5 8.25 12l7.5-7.5"></path>
            </svg>
            <svg
              aria-label="Mes siguiente"
              className="size-4 fill-current text-slate-700"
              slot="next"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
            >
              <path d="m8.25 4.5 7.5 7.5-7.5 7.5"></path>
            </svg>
            <calendar-month></calendar-month>
          </calendar-date>
        </div>
      )}
    </div>
  );
}