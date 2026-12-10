export const colors = {
  background: '#0F1115',
  card: '#1A1D24',
  border: '#2A2E38',
  text: '#F2F3F5',
  muted: '#8B91A0',
  accent: '#4ADE80',
  accentText: '#0F1115',
  warning: '#FBBF24',
};

export function formatReps(min: number | null, max: number | null) {
  if (min == null) return '-';
  return max != null && max !== min ? `${min}-${max}` : `${min}`;
}

export function formatRest(min: number | null, max: number | null) {
  if (min == null) return '-';
  return max != null && max !== min ? `${min}-${max} min` : `${min} min`;
}

export function formatWeight(weight: number | null) {
  if (weight == null) return 'PC'; // peso corporal
  return `${String(weight).replace('.', ',')}kg`;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
}
