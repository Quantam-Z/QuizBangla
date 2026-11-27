import React from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors, useResponsiveLayout } from '../theme/tokens';

interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  contentStyle?: ViewStyle;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  noPadding?: boolean;
  topBgColor?: string;
}

export function ScreenContainer({
  children,
  scrollable = true,
  contentStyle,
  edges = ['top'],
  noPadding = false,
  topBgColor,
}: ScreenContainerProps) {
  const themeMode = useAppStore((s) => s.themeMode);
  const colors = getThemeColors(themeMode);
  const { contentMaxWidth, horizontalPadding } = useResponsiveLayout();

  const innerContent = (
    <View
      style={[
        styles.inner,
        {
          maxWidth: noPadding ? undefined : contentMaxWidth,
          paddingHorizontal: noPadding ? 0 : horizontalPadding,
          paddingTop: noPadding ? 0 : 14,
        },
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <SafeAreaView
      edges={edges}
      style={[
        styles.safe,
        { backgroundColor: topBgColor ?? colors.background },
      ]}
    >
      {scrollable ? (
        <ScrollView
          style={[styles.scroll, { backgroundColor: colors.background }]}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={Platform.OS !== 'web'}
        >
          {innerContent}
        </ScrollView>
      ) : (
        <View style={[styles.flexOne, { backgroundColor: colors.background }]}>
          {innerContent}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
});
