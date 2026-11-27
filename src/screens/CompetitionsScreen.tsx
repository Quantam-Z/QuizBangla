import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { useCompetitionsQuery } from '../hooks/useQuizBanglaData';
import { useTranslations } from '../i18n/translations';
import { RootStackParamList } from '../navigation/types';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors, useResponsiveLayout } from '../theme/tokens';
import { CompetitionCategory } from '../types/quizbangla';

type CategoryFilter = 'All' | CompetitionCategory;

export function CompetitionsScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isTablet, contentMaxWidth, horizontalPadding } = useResponsiveLayout();
  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);

  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);
  const { data: competitions = [] } = useCompetitionsQuery();

  const [showSearch, setShowSearch] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return competitions.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.titleBn.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.format.toLowerCase().includes(q)
      );
    });
  }, [competitions, category, search]);

  const categories: { value: CategoryFilter; label: string }[] = [
    { value: 'All', label: t.competitions.allCategories },
    { value: 'Academic', label: t.competitions.academic },
    { value: 'General Knowledge', label: language === 'bn' ? 'সাধারণ জ্ঞান' : 'GK' },
    { value: 'Career Preparation', label: language === 'bn' ? 'ক্যারিয়ার' : 'Career' },
  ];

  const getVisualIcon = (subject: string, idx: number) => {
    if (subject.includes('Physics') || subject.includes('ICT')) {
      return { icon: 'calculator' as const, bg: '#1E40AF', fg: '#FFFFFF' };
    }
    if (subject.includes('Bangladesh') || subject.includes('Mixed')) {
      return { icon: 'flag' as const, bg: '#047857', fg: '#FFFFFF' };
    }
    if (subject.includes('BCS') || subject.includes('Admission')) {
      return { icon: 'library' as const, bg: '#B45309', fg: '#FFFFFF' };
    }
    return {
      icon: idx % 2 === 0 ? ('book' as const) : ('globe' as const),
      bg: '#0E7490',
      fg: '#FFFFFF',
    };
  };

  return (
    <ScreenContainer noPadding edges={['top']} topBgColor={colors.navy}>
      <View style={[styles.navyHeader, { backgroundColor: colors.navy }]}>
        <View
          style={[
            styles.headerInner,
            { maxWidth: contentMaxWidth, paddingHorizontal: horizontalPadding },
          ]}
        >
          <View style={styles.titleRow}>
            <Text style={styles.headerTitle}>{t.competitions.title}</Text>
            <Pressable
              onPress={() => setShowSearch((v) => !v)}
              style={styles.searchIconBtn}
            >
              <Ionicons name="search" size={20} color="#FFFFFF" />
            </Pressable>
          </View>

          {showSearch && (
            <View style={styles.searchBar}>
              <Ionicons name="search" size={16} color={colors.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder={t.competitions.searchPlaceholder}
                placeholderTextColor={colors.textMuted}
                style={[styles.searchInput, { color: colors.textPrimary }]}
              />
            </View>
          )}

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.filterPillsRow}>
              {categories.map((cat) => {
                const active = cat.value === category;
                return (
                  <Pressable
                    key={cat.value}
                    onPress={() => setCategory(cat.value)}
                    style={[
                      styles.filterPill,
                      {
                        backgroundColor: active
                          ? '#FFFFFF'
                          : 'rgba(255,255,255,0.14)',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        { color: active ? colors.navy : '#FFFFFF' },
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>

      <View
        style={[
          styles.bodyWrap,
          { maxWidth: contentMaxWidth, paddingHorizontal: horizontalPadding },
        ]}
      >
        {filtered.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {t.competitions.emptySearch}
            </Text>
          </View>
        ) : (
          <View style={isTablet ? styles.gridTwo : styles.listOne}>
            {filtered.map((comp, idx) => {
              const vis = getVisualIcon(comp.subject, idx);
              const title = language === 'bn' ? comp.titleBn : comp.title;
              const statusShort =
                comp.status === 'live'
                  ? t.competitions.liveNow
                  : comp.status === 'registration_open'
                    ? '1d 5h'
                    : '3d 2h';
              return (
                <Pressable
                  key={comp.id}
                  onPress={() =>
                    nav.navigate('CompetitionDetail', { competitionId: comp.id })
                  }
                  style={({ pressed }) => [
                    styles.compRowCard,
                    isTablet && styles.gridCell,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      opacity: pressed ? 0.94 : 1,
                    },
                  ]}
                >
                  <View style={[styles.thumbBox, { backgroundColor: vis.bg }]}>
                    <Ionicons name={vis.icon} size={28} color={vis.fg} />
                  </View>

                  <View style={styles.compMid}>
                    <Text
                      style={[styles.compTitle, { color: colors.textPrimary }]}
                      numberOfLines={2}
                    >
                      {title}
                    </Text>
                    <Text style={[styles.compSub, { color: colors.textMuted }]}>
                      {(comp.participantsCount / 1000).toFixed(1)}K+ Participants ·{' '}
                      {comp.questionCount} Qs
                    </Text>
                  </View>

                  <View style={styles.compRight}>
                    <Text style={[styles.startsLbl, { color: colors.textMuted }]}>
                      {comp.status === 'live' ? 'Status' : 'Starts in'}
                    </Text>
                    <View style={styles.timeArrowRow}>
                      <Text
                        style={[
                          styles.timeVal,
                          {
                            color:
                              comp.status === 'live'
                                ? colors.success
                                : colors.textPrimary,
                          },
                        ]}
                      >
                        {statusShort}
                      </Text>
                      <Ionicons
                        name="chevron-forward"
                        size={14}
                        color={colors.textMuted}
                      />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  navyHeader: {
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingTop: 14,
    paddingBottom: 18,
    marginBottom: 16,
  },
  headerInner: {
    width: '100%',
    alignSelf: 'center',
    gap: 14,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  searchIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBar: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8,
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterPill: {
    minHeight: 38,
    paddingHorizontal: 18,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  bodyWrap: {
    width: '100%',
    alignSelf: 'center',
  },
  listOne: {
    gap: 12,
  },
  gridTwo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridCell: {
    width: '48.8%',
  },
  compRowCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  thumbBox: {
    width: 60,
    height: 60,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compMid: {
    flex: 1,
    gap: 4,
  },
  compTitle: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  compSub: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  compRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  startsLbl: {
    fontSize: 11,
  },
  timeArrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  timeVal: {
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  emptyBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
});
