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
  primary: string;
  primaryDark: string;
  primarySoft: string;
  primaryText: string;
  skyHero: string;
  lavenderHero: string;
  mintHero: string;
  danger: string;
  dangerSoft: string;
  gold: string;
  goldSoft: string;
  success: string;
  successSoft: string;
  tabBarBg: string;
}

export const lightColors: ColorPalette = {
  background: '#F4F7FC',
  surface: '#FFFFFF',
  surfaceSecondary: '#EBF1FA',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  primary: '#2563EB',
  primaryDark: '#2E4C8D',
  primarySoft: '#DBEAFE',
  primaryText: '#FFFFFF',
  skyHero: '#C9E2FF',
  lavenderHero: '#F5D6FA',
  mintHero: '#D6F5E8',
  danger: '#E11D48',
  dangerSoft: '#FFE4E6',
  gold: '#D97706',
  goldSoft: '#FEF3C7',
  success: '#10B981',
  successSoft: '#D1FAE5',
  tabBarBg: '#FFFFFF',
};

export const darkColors: ColorPalette = {
  background: '#0B1220',
  surface: '#131E33',
  surfaceSecondary: '#1C2A45',
  border: '#253552',
  borderStrong: '#364B73',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  primary: '#3B82F6',
  primaryDark: '#1E3A8A',
  primarySoft: '#172E59',
  primaryText: '#FFFFFF',
  skyHero: '#172E59',
  lavenderHero: '#2E1F47',
  mintHero: '#12382E',
  danger: '#FB7185',
  dangerSoft: '#451A24',
  gold: '#FBBF24',
  goldSoft: '#3B2C10',
  success: '#34D399',
  successSoft: '#10382C',
  tabBarBg: '#0F172A',
};

export function getThemeColors(mode: ThemeMode): ColorPalette {
  return mode === 'dark' ? darkColors : lightColors;
}

export function useResponsiveLayout() {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 768;
  const isDesktop = width >= 1024;
  const contentMaxWidth = 1120;
  const horizontalPadding = isDesktop ? 28 : isTablet ? 22 : 16;

  return {
    width,
    height,
    isTablet,
    isDesktop,
    contentMaxWidth,
    horizontalPadding,
  };
}
