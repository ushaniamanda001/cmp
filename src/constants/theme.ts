import { Platform, ViewStyle } from 'react-native';

export const colors = {
  primary: '#152A24',
  primaryAlt: '#1F3626',
  accent: '#BCE955',
  accentHover: '#A8D43D',
  bodyGreen: '#41574A',

  black: '#000000',
  white: '#FFFFFF',
  pageBg: '#FAFAFA',
  surface: '#FFFFFF',
  surface2: '#FAFAFA',
  stroke: '#E5E5E5',
  stroke2: '#F6F6F6',
  lightGray: '#EEF1EF',
  muted: '#A0ACA6',

  success: '#3DB55F',
  successDeep: '#15803D',
  successBg: '#ECFDF0',
  warning: '#D97706',
  warningBg: '#FEF9EC',
  error: '#DC2626',
  errorDeep: '#B91C1C',
  errorBg: '#FEF2F2',
  info: '#0891B2',
  infoBg: '#F0FAFF',

  onDark: 'rgba(255,255,255,1)',
  onDarkSecondary: 'rgba(255,255,255,0.80)',
  onDarkMuted: 'rgba(255,255,255,0.60)',
  onDarkFaint: 'rgba(255,255,255,0.40)',
  onDarkStroke: 'rgba(255,255,255,0.10)',
  onDarkTintAccent: 'rgba(188,233,85,0.15)',
} as const;

export const courseGradients = {
  math: ['#1F3626', '#152A24'],
  sci: ['#21433A', '#15302A'],
  lit: ['#2B3D2A', '#1A2A1A'],
  soc: ['#2C3F31', '#1A2C1F'],
  code: ['#1F3626', '#284A38'],
  biz: ['#233D34', '#112621'],
} as const;

export const spacing = {
  s1: 4,
  s2: 8,
  s3: 12,
  s4: 16,
  s5: 20,
  s6: 24,
  s8: 32,
  s10: 40,
  s12: 48,
  s16: 64,
  s20: 80,
  s24: 96,
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  xxl: 24,
  full: 9999,
} as const;

export const fontFamily = {
  heading: Platform.select({ ios: 'Figtree', android: 'Figtree', default: 'System' }) as string,
  body: Platform.select({ ios: 'Inter', android: 'Inter', default: 'System' }) as string,
  mono: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }) as string,
} as const;

export const fontSize = {
  h1: 26,
  h2: 20,
  h3: 17,
  h4: 15,
  bodyLg: 16,
  body: 14,
  bodySm: 13,
  bodyXs: 12,
  micro: 11,
  tiny: 10,
} as const;

export const lineHeight = {
  h1: 30,
  h2: 24,
  h3: 21,
  h4: 20,
  body: 20,
  bodySm: 19,
} as const;

export const shadows: Record<'card' | 'modal' | 'mini', ViewStyle> = {
  card: {
    shadowColor: '#152A24',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  modal: {
    shadowColor: '#152A24',
    shadowOffset: { width: 0, height: 25 },
    shadowOpacity: 0.25,
    shadowRadius: 50,
    elevation: 24,
  },
  mini: {
    shadowColor: '#152A24',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
  },
} as const;

export const theme = {
  colors,
  courseGradients,
  spacing,
  radii,
  fontFamily,
  fontSize,
  lineHeight,
  shadows,
};

export type Theme = typeof theme;
