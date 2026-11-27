import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompetitionCard } from '../components/CompetitionCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { SegmentedControl } from '../components/SegmentedControl';
import { useCompetitionsQuery } from '../hooks/useQuizBanglaData';
import { useTranslations } from '../i18n/translations';
import { RootStackParamList } from '../navigation/types';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors, useResponsiveLayout } from '../theme/tokens';
import { CompetitionCategory } from '../types/quizbangla';

type CategoryFilter = 'All' | CompetitionCategory;
type StatusFilter = 'all' | 'live' | 'registration_open' | 'upcoming';

export function CompetitionsScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isTablet } = useResponsiveLayout();
  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const registeredIds = useAppStore((s) => s.registeredCompetitionIds);
  const registerForCompetition = useAppStore((s) => s.registerForCompetition);

  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);
  const { data: competitions = [] } = useCompetitionsQuery();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return competitions.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.titleBn.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.format.toLowerCase().includes(q)
      );
    });
  }, [competitions, category, statusFilter, search]);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {t.competitions.title}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {t.competitions.subtitle}
        </Text>
      </View>

      <View
        style={[
          styles.searchBox,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={t.competitions.searchPlaceholder}
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.textPrimary }]}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')} style={styles.clearBtn}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </View>

      <View style={styles.filtersWrap}>
        <SegmentedControl<CategoryFilter>
          selectedValue={category}
          onSelect={setCategory}
          options={[
            { value: 'All', label: t.competitions.allCategories },
            { value: 'Academic', label: t.competitions.academic },
            { value: 'General Knowledge', label: t.competitions.generalKnowledge },
            { value: 'Career Preparation', label: t.competitions.careerPrep },
          ]}
        />

        <SegmentedControl<StatusFilter>
          selectedValue={statusFilter}
          onSelect={setStatusFilter}
          options={[
            { value: 'all', label: t.competitions.allFormats },
            { value: 'live', label: t.competitions.liveNow },
            { value: 'registration_open', label: t.competitions.registrationOpen },
            { value: 'upcoming', label: t.competitions.upcoming },
          ]}
        />
      </View>

      {filtered.length === 0 ? (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="compass-outline" size={28} color={colors.textMuted} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t.competitions.emptySearch}
          </Text>
        </View>
      ) : (
        <View style={isTablet ? styles.gridTwo : styles.listOne}>
          {filtered.map((comp) => (
            <View key={comp.id} style={isTablet ? styles.gridCell : undefined}>
              <CompetitionCard
                competition={comp}
                isRegistered={registeredIds.includes(comp.id)}
                onPressDetails={() =>
                  nav.navigate('CompetitionDetail', { competitionId: comp.id })
                }
                onPressAction={() => {
                  if (comp.status === 'live' || registeredIds.includes(comp.id)) {
                    nav.navigate('Quiz', { competitionId: comp.id });
                  } else {
                    registerForCompetition(comp.id);
                  }
                }}
              />
            </View>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 4,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    minHeight: 46,
    gap: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 10,
  },
  clearBtn: {
    minWidth: 32,
    minHeight: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filtersWrap: {
    gap: 10,
    marginBottom: 18,
  },
  listOne: {
    gap: 12,
  },
  gridTwo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  gridCell: {
    width: '48.8%',
  },
  emptyBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
