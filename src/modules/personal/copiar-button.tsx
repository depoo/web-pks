'use client';

import { useState } from 'react';

export function CopiarButton({ valor }: { valor: string }) {
  const [copiado, setCopiado] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(valor);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="ml-2 rounded border border-slate-300 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 transition hover:bg-slate-200"
    >
      {copiado ? '¡Copiado!' : 'Copiar'}
    </button>
  );
}