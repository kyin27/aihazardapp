export const light = {
  primaryFrom: '#2563EB',
  primaryTo: '#1D4ED8',
  dangerFrom: '#DC2626',
  dangerTo: '#B91C1C',
  background: '#FFFFFF',
  surface: '#EFF6FF',
  muted: '#6B7280',
  border: '#E5E7EB',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  bullet: '#1D4ED8',
};

export const dark = {
  primaryFrom: '#2563EB',
  primaryTo: '#1D4ED8',
  dangerFrom: '#DC2626',
  dangerTo: '#B91C1C',
  background: '#0B1220',
  surface: '#111827',
  muted: '#9CA3AF',
  border: '#374151',
  textPrimary: '#FFFFFF',
  textSecondary: '#9CA3AF',
  bullet: '#60A5FA',
};

export type ThemeTokens = typeof light;

export function tokens(themeMode: 'Light' | 'Dark'): ThemeTokens {
  return themeMode === 'Dark' ? dark : light;
}
