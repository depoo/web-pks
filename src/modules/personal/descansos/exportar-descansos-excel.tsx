'use client';

import * as XLSX from 'xlsx';
import { formatearFechaPeru } from '@/lib/date-utils';

export interface DescansoExportRow {
  dni: string;
  apellidos: string;
  nombres: string;
  codigoCitt: string | null;
  fechaInicio: string;
  fechaFin: string;
  dias: number;
  motivo: string | null;
}

export function ExportarDescansosExcel({ rows }: { rows: DescansoExportRow[] }) {
  function exportar() {
    const datos = rows.map((d) => ({
      DNI: d.dni,
      Apellidos: d.apellidos,
      Nombres: d.nombres,
      'Código CITT': d.codigoCitt ?? '',
      Inicio: formatearFechaPeru(d.fechaInicio),
      Fin: formatearFechaPeru(d.fechaFin),
      Días: d.dias,
      Motivo: d.motivo ?? '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(datos);
    worksheet['!cols'] = [
      { wch: 12 },
      { wch: 24 },
      { wch: 22 },
      { wch: 20 },
      { wch: 13 },
      { wch: 13 },
      { wch: 8 },
      { wch: 30 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Descansos CITT');
    XLSX.writeFile(
      workbook,
      `descansos_citt_pks_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  }

  return (
    <button
      type="button"
      onClick={exportar}
      disabled={rows.length === 0}
      className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="16" y2="17" />
      </svg>
      Exportar a Excel ({rows.length})
    </button>
  );
}