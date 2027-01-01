const TIMEZONE_PERU = 'America/Lima';

/**
 * Devuelve la fecha actual en Perú en formato YYYY-MM-DD
 */
export function getHoyPeru(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE_PERU,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date()); // ej. "2026-12-22"
}

/**
 * Valida que una fecha (YYYY-MM-DD) no sea posterior a hoy en Perú
 */
export function esFechaFuturaEnPeru(fechaISO: string): boolean {
  return fechaISO > getHoyPeru();
}

/**
 * Suma años exactos a una fecha ISO (YYYY-MM-DD) devolviendo YYYY-MM-DD.
 * Útil para carnets SUCAMEC (+3 años).
 */
export function sumarAniosISO(fechaISO: string, anios: number): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaISO)) return '';
  const [anio, mes, dia] = fechaISO.split('-').map(Number);
  return `${anio + anios}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

/**
 * Calcula los días calendario entre hoy y una fecha objetivo (YYYY-MM-DD).
 * Valores negativos indican días vencidos.
 */
export function calcularDiasRestantes(fechaObjetivoISO: string, hoyISO: string): number {
  const dHoy = new Date(`${hoyISO}T00:00:00`);
  const dObj = new Date(`${fechaObjetivoISO}T00:00:00`);
  return Math.round((dObj.getTime() - dHoy.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Convierte una fecha ISO (YYYY-MM-DD) a formato peruano (DD/MM/YYYY).
 */
export function formatearFechaPeru(fechaISO: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaISO)) return fechaISO;
  const [anio, mes, dia] = fechaISO.split('-');
  return `${dia}/${mes}/${anio}`;
}