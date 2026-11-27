import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors } from '../theme/tokens';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
  scrollable?: boolean;
}

export function SegmentedControl<T extends string>({
  options,
  selectedValue,
  onSelect,
  scrollable = true,
}: SegmentedControlProps<T>) {
  const themeMode = useAppStore((s) => s.themeMode);
  const colors = getThemeColors(themeMode);

  const content = options.map((opt) => {
    const active = opt.value === selectedValue;
    return (
      <Pressable
        key={opt.value}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        onPress={() => onSelect(opt.value)}
        style={({ pressed }) => [
          styles.tab,
          {
            backgroundColor: active ? colors.surface : 'transparent',
            borderColor: active ? colors.border : 'transparent',
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Text
          numberOfLines={1}
          style={[
            styles.tabText,
            {
              color: active ? colors.textPrimary : colors.textSecondary,
              fontWeight: active ? '600' : '500',
            },
          ]}
        >
          {opt.label}
        </Text>
      </Pressable>
    );
  });

  if (scrollable) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[
          styles.trackScroll,
          {
            backgroundColor: colors.surfaceSecondary,
            borderColor: colors.border,
          },
        ]}
        contentContainerStyle={styles.trackContent}
      >
        {content}
      </ScrollView>
    );
  }

  return (
    <View
      style={[
        styles.trackRow,
        {
          backgroundColor: colors.surfaceSecondary,
          borderColor: colors.border,
        },
      ]}
    >
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  trackScroll: {
    borderRadius: 12,
    borderWidth: 1,
    flexGrow: 0,
  },
  trackContent: {
    padding: 4,
    gap: 4,
    alignItems: 'center',
  },
  trackRow: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  tab: {
    minHeight: 38,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabText: {
    fontSize: 13,
  },
});
