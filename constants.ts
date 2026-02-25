
export const COLORS = {
  primary: 'blue-600',
  secondary: 'orange-500',
  success: 'green-500',
  background: 'slate-50',
  text: 'slate-900'
};

export const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Pendente', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  ANALYZING: { label: 'Em Análise', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  RESPONDED: { label: 'Respondido', color: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
  RESOLVED: { label: 'Resolvido', color: 'bg-green-100 text-green-700 border-green-200' },
};
