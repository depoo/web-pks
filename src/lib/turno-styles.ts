export interface TurnoBadgeStyle {
  badgeClass: string;
}

const ESTILOS_POR_CODIGO: Record<string, TurnoBadgeStyle> = {
  D: { badgeClass: 'bg-emerald-700 text-white ring-1 ring-emerald-800/20' },
  N: { badgeClass: 'bg-blue-700 text-white ring-1 ring-blue-800/20' },
  AH: { badgeClass: 'bg-lime-700 text-white ring-1 ring-lime-800/20' },
  F: { badgeClass: 'bg-amber-600 text-white ring-1 ring-amber-700/20' },
  DM: { badgeClass: 'bg-purple-700 text-white ring-1 ring-purple-800/20' },
  FALTA: { badgeClass: 'bg-red-700 text-white ring-1 ring-red-800/20' },
};

const ESTILO_DEFAULT: TurnoBadgeStyle = {
  badgeClass: 'bg-slate-700 text-white',
};

export function getTurnoStyle(codigo: string): TurnoBadgeStyle {
  return ESTILOS_POR_CODIGO[codigo?.toUpperCase()] ?? ESTILO_DEFAULT;
}