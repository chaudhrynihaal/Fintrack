import { Platform } from 'react-native';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

export const fontSize = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,
  display: 36,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  heavy: '800',
} as const;

type Elevation = 'sm' | 'md' | 'lg';

const elevationMap: Record<Elevation, { offset: number; opacity: number; radius: number; android: number }> = {
  sm: { offset: 1, opacity: 0.06, radius: 3, android: 2 },
  md: { offset: 2, opacity: 0.1, radius: 8, android: 4 },
  lg: { offset: 6, opacity: 0.14, radius: 16, android: 8 },
};

export function getShadow(shadowColor: string, elevation: Elevation = 'md') {
  const preset = elevationMap[elevation];
  return {
    shadowColor,
    shadowOffset: { width: 0, height: preset.offset },
    shadowOpacity: preset.opacity,
    shadowRadius: preset.radius,
    // Android's `elevation` renders as a hard, flat drop shadow rather than iOS's soft native
    // shadow — on this app's dark backgrounds that shows up as a stark black line under cards
    // instead of a subtle lift, so it's disabled on Android and cards rely on their background
    // color contrast for depth instead.
    elevation: Platform.OS === 'android' ? 0 : preset.android,
  };
}
