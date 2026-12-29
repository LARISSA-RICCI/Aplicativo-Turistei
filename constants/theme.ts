/**
 * Design tokens — identidade visual do Turistei.
 * Cores de texto foram ajustadas para contraste WCAG AA no fundo #F5F5F5.
 */
export const colors = {
  primary: '#2E7D32',
  primaryDark: '#1B5E20',
  primaryLight: '#E8F5E9',
  primaryMuted: 'rgba(46, 125, 50, 0.22)',
  background: '#F5F5F5',
  surface: '#fff',
  text: '#212121',
  textSecondary: '#5F6368',
  textMuted: '#616161',
  border: '#E0E0E0',
  error: '#C62828',
  closedOverlay: 'rgba(0,0,0,0.70)',
  favBtnBg: 'rgba(0,0,0,0.45)',
  notifBtnBg: 'rgba(255,255,255,0.2)',
} as const;

/** Cores de destaque das categorias (fundos e bordas, não texto pequeno). */
export const categoryColors: Record<string, string> = {
  Restaurantes: '#E53935',
  Bares: '#FB8C00',
  Pubs: '#7B1FA2',
  Padarias: '#8D6E63',
  Cafeterias: '#43A047',
};

/** Escala tipográfica de referência (já usada nas telas via classes Tailwind). */
export const typography = {
  display: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34 },
  title: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
  heading: { fontSize: 17, fontWeight: '700' as const, lineHeight: 22 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
  label: { fontSize: 11, fontWeight: '600' as const, lineHeight: 16 },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

/** Área mínima de toque recomendada (44×44). */
export const hitTarget = 44;

/** Padding inferior para as abas flutuantes não cobrirem o conteúdo. */
export const tabBarContentInset = 120;
