import { useWindowDimensions } from 'react-native';
/**
 * FilterFresh design tokens.
 * Identity: "the home schematic". Deep teal ink #07332F, mint
 * #2FBF9B theme color, amber #F2A81D accent, on a pale blueprint
 * grid ground #E9F4F1. Space Grotesk display type (technical,
 * schematic feel), circular lifespan gauge rings as the recurring
 * motif, blueprint cards with dashed measure lines and corner
 * ticks, a bottom dock nav on phones and a master-detail rail on
 * wide screens. Distinct from ReturnReady (warm cream/coral/
 * Archivo/ticket/top segmented tabs) and QuietHours.
 */
export const palette = {
  teal: '#0E7C66', tealDeep: '#07332F', tealSoft: '#D3EFE6',
  mint: '#2FBF9B', mintSoft: '#DFF6EE',
  amber: '#D98A06', amberBright: '#F2A81D', amberSoft: '#FCEED3',
  blueprint: '#E9F4F1', blueprintDeep: '#D8ECE7',
  surface: '#FBFEFC', surfaceSoft: '#E3F1EC',
  ink: '#07332F', inkSoft: '#3E5F59', inkLight: '#7E9A94',
  body: '#24473F', line: 'rgba(7, 51, 47, 0.18)',
  grid: 'rgba(14, 124, 102, 0.10)',
  ok: '#0E7C66', okSoft: '#D3EFE6',
  warn: '#9A6206', warnSoft: '#FCEED3',
  urgent: '#C2410C', urgentSoft: '#FDE3D3',
  error: '#B3261E', errorSoft: '#FBE3E0',
  glass: 'rgba(251, 254, 252, 0.88)', glassStrong: 'rgba(251, 254, 252, 0.97)',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 10, md: 16, card: 28, sheet: 36, pill: 999, input: 16 } as const;
export const font = { display: 'SpaceGrotesk_700Bold', displayHeavy: 'SpaceGrotesk_700Bold', bold: 'SpaceGrotesk_600SemiBold' } as const;
export const type = {
  display: { fontFamily: font.display, fontSize: 36, lineHeight: 40, letterSpacing: -0.5 },
  displayWide: { fontFamily: font.display, fontSize: 50, lineHeight: 54, letterSpacing: -0.8 },
  heroNumber: { fontFamily: font.display, fontSize: 58, lineHeight: 60, letterSpacing: -1.2 },
  title: { fontFamily: font.display, fontSize: 23, lineHeight: 28, letterSpacing: -0.3 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.2 },
} as const;
export const shadows = {
  card: { shadowColor: '#07332F', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 22, elevation: 6 },
  glow: { shadowColor: '#0E7C66', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.42, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#07332F', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.11, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; rail: boolean; display: typeof type.display | typeof type.displayWide; }
/** Breakpoints cover 360/390/430 phones, 600 foldable folded, 840 tablet/unfolded (master-detail rail + two pane), 1024 and 1440 desktop. Bottom dock nav below 840. */
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 2, twoPane: false, rail: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 680, pad: 24, columns: 4, twoPane: false, rail: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1020, pad: 30, columns: 4, twoPane: true, rail: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1160, pad: 36, columns: 4, twoPane: true, rail: true, display: type.displayWide };
}
