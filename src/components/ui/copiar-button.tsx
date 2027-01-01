'use client';

import { useState } from 'react';

export function CopiarButton({ valor }: { valor: string }) {
  const [copiado, setCopiado] = useState(false);

  async function handleCopy() {
    const soloNumeros = valor.replace(/\D/g, '');
    await navigator.clipboard.writeText(soloNumeros);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copiar solo dígitos (sin guiones)"
      className="ml-2 rounded border border-slate-300 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 transition hover:bg-slate-200"
    >
      {copiado ? '¡Copiado!' : 'Copiar'}
    </button>
  );
}