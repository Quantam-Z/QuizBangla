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
}

export function ScreenContainer({
  children,
  scrollable = true,
  contentStyle,
  edges = ['top'],
}: ScreenContainerProps) {
  const themeMode = useAppStore((s) => s.themeMode);
  const colors = getThemeColors(themeMode);
  const { contentMaxWidth, horizontalPadding } = useResponsiveLayout();

  const innerContent = (
    <View
      style={[
        styles.inner,
        {
          maxWidth: contentMaxWidth,
          paddingHorizontal: horizontalPadding,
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
      style={[styles.safe, { backgroundColor: colors.background }]}
    >
      {scrollable ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={Platform.OS !== 'web'}
        >
          {innerContent}
        </ScrollView>
      ) : (
        <View style={styles.flexOne}>{innerContent}</View>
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
    paddingBottom: 36,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
    paddingTop: 16,
  },
});
