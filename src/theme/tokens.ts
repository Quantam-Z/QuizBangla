import { useWindowDimensions } from 'react-native';
import { ThemeMode } from '../types/quizbangla';

export interface ColorPalette {
  background: string;
  surface: string;
  surfaceSecondary: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  navy: string;
  navyMid: string;
  navyCard: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  primaryText: string;
  goldCta: string;
  goldCtaText: string;
  gold: string;
  goldSoft: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  skyHero: string;
  lavenderHero: string;
  mintHero: string;
  tabBarBg: string;
}

export const lightColors: ColorPalette = {
  background: '#F3F6FB',
  surface: '#FFFFFF',
  surfaceSecondary: '#E9EFF8',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  textPrimary: '#0B1D48',
  textSecondary: '#475569',
  textMuted: '#64748B',
  navy: '#0A2463',
  navyMid: '#133C8C',
  navyCard: '#0E2E73',
  primary: '#0E3178',
  primaryDark: '#0A2463',
  primarySoft: '#DCE7FA',
  primaryText: '#FFFFFF',
  goldCta: '#F5B71A',
  goldCtaText: '#0A2463',
  gold: '#D97706',
  goldSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  skyHero: '#DBEAFE',
  lavenderHero: '#EDE9FE',
  mintHero: '#DCFCE7',
  tabBarBg: '#FFFFFF',
};

export const darkColors: ColorPalette = {
  background: '#081124',
  surface: '#111F3B',
  surfaceSecondary: '#192B50',
  border: '#22365E',
  borderStrong: '#324B7D',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  navy: '#0D2766',
  navyMid: '#184299',
  navyCard: '#12317A',
  primary: '#2563EB',
  primaryDark: '#0A2463',
  primarySoft: '#1A346B',
  primaryText: '#FFFFFF',
  goldCta: '#F5B71A',
  goldCtaText: '#0A2463',
  gold: '#FBBF24',
  goldSoft: '#3B2C10',
  danger: '#F87171',
  dangerSoft: '#451A24',
  success: '#22C55E',
  successSoft: '#103824',
  skyHero: '#162C5B',
  lavenderHero: '#291E4A',
  mintHero: '#103824',
  tabBarBg: '#0E1930',
};

export function getThemeColors(mode: ThemeMode): ColorPalette {
  return mode === 'dark' ? darkColors : lightColors;
}

export function useResponsiveLayout() {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 768;
  const isDesktop = width >= 1024;
  const contentMaxWidth = 1120;
  const horizontalPadding = isDesktop ? 28 : isTablet ? 20 : 16;

  return {
    width,
    height,
    isTablet,
    isDesktop,
    contentMaxWidth,
    horizontalPadding,
  };
}
