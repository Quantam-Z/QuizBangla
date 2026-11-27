import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { useCompetitionByIdQuery } from '../hooks/useQuizBanglaData';
import { useTranslations } from '../i18n/translations';
import { RootStackParamList } from '../navigation/types';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors } from '../theme/tokens';

export function CompetitionDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'CompetitionDetail'>>();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { competitionId } = route.params;

  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const registeredIds = useAppStore((s) => s.registeredCompetitionIds);
  const registerForCompetition = useAppStore((s) => s.registerForCompetition);

  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);
  const { data: comp } = useCompetitionByIdQuery(competitionId);

  if (!comp) return null;

  const isRegistered = registeredIds.includes(comp.id);
  const title = language === 'bn' ? comp.titleBn : comp.title;
  const description = language === 'bn' ? comp.descriptionBn : comp.description;
  const subject = language === 'bn' ? comp.subjectBn : comp.subject;
  const eligibility = language === 'bn' ? comp.eligibilityBn : comp.eligibility;
  const prize = language === 'bn' ? comp.prizeSummaryBn : comp.prizeSummary;

  return (
    <ScreenContainer edges={['bottom']}>
      <View
        style={[
          styles.heroCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.kicker, { color: colors.primary }]}>
          {comp.category} · {comp.format} · {subject}
        </Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
        <Text style={[styles.desc, { color: colors.textSecondary }]}>
          {description}
        </Text>

        <View style={styles.statGrid}>
          <View
            style={[
              styles.statBox,
              { backgroundColor: colors.surfaceSecondary },
            ]}
          >
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              {t.competitions.questions}
            </Text>
            <Text style={[styles.statVal, { color: colors.textPrimary }]}>
              {comp.questionCount}
            </Text>
          </View>
          <View
            style={[
              styles.statBox,
              { backgroundColor: colors.surfaceSecondary },
            ]}
          >
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              {language === 'bn' ? 'সময়কাল' : 'Duration'}
            </Text>
            <Text style={[styles.statVal, { color: colors.textPrimary }]}>
              {comp.durationMinutes} {t.competitions.mins}
            </Text>
          </View>
          <View
            style={[
              styles.statBox,
              { backgroundColor: colors.surfaceSecondary },
            ]}
          >
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              XP
            </Text>
            <Text style={[styles.statVal, { color: colors.primary }]}>
              +{comp.xpReward}
            </Text>
          </View>
        </View>
      </View>

      <View
        style={[
          styles.infoCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <InfoRow
          icon="people-outline"
          label={t.detail.eligibility}
          value={eligibility}
          colors={colors}
        />
        <InfoRow
          icon="calendar-outline"
          label={t.detail.schedule}
          value={`${comp.startTimeLabel} (${comp.registrationPeriod})`}
          colors={colors}
        />
        <InfoRow
          icon="calculator-outline"
          label={t.detail.scoringPolicy}
          value={`+${comp.marksPerQuestion} per correct · ${
            comp.negativeMarking > 0
              ? `-${comp.negativeMarking} ${t.detail.perWrong}`
              : t.detail.noNegative
          }`}
          colors={colors}
        />
        <InfoRow
          icon="trophy-outline"
          label={t.detail.prizePool}
          value={prize}
          colors={colors}
          isLast
        />
      </View>

      <View
        style={[
          styles.rulesCard,
          { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
        ]}
      >
        <View style={styles.rulesHeader}>
          <Ionicons name="shield-checkmark-outline" size={18} color={colors.primary} />
          <Text style={[styles.rulesTitle, { color: colors.textPrimary }]}>
            {t.detail.rulesTitle}
          </Text>
        </View>
        <Text style={[styles.rulesBody, { color: colors.textSecondary }]}>
          {t.detail.rulesBody}
        </Text>
      </View>

      <View style={styles.actionsWrap}>
        {isRegistered && (
          <Text style={[styles.registeredNote, { color: colors.success }]}>
            {t.detail.alreadyRegistered}
          </Text>
        )}

        {!isRegistered && comp.status !== 'live' ? (
          <Pressable
            onPress={() => registerForCompetition(comp.id)}
            style={({ pressed }) => [
              styles.primaryBtn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            <Text style={[styles.primaryBtnText, { color: colors.primaryText }]}>
              {t.detail.registerAction}
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={() => nav.navigate('Quiz', { competitionId: comp.id })}
          style={({ pressed }) => [
            styles.primaryBtn,
            {
              backgroundColor:
                comp.status === 'live' || isRegistered
                  ? colors.primary
                  : colors.surface,
              borderWidth: comp.status === 'live' || isRegistered ? 0 : 1,
              borderColor: colors.borderStrong,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <Text
            style={[
              styles.primaryBtnText,
              {
                color:
                  comp.status === 'live' || isRegistered
                    ? colors.primaryText
                    : colors.textPrimary,
              },
            ]}
          >
            {comp.status === 'live' || isRegistered
              ? t.detail.startAction
              : t.detail.practiceAction}
          </Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

function InfoRow({
  icon,
  label,
  value,
  colors,
  isLast,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  colors: ReturnType<typeof getThemeColors>;
  isLast?: boolean;
}) {
  return (
    <View
      style={[
        styles.infoRow,
        !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <Ionicons name={icon} size={18} color={colors.primary} style={styles.infoIcon} />
      <View style={styles.infoTextWrap}>
        <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.textPrimary }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    gap: 10,
    marginBottom: 16,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 28,
  },
  desc: {
    fontSize: 14,
    lineHeight: 21,
  },
  statGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  statBox: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    gap: 2,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  statVal: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  infoCard: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 14,
    gap: 12,
  },
  infoIcon: {
    marginTop: 2,
  },
  infoTextWrap: {
    flex: 1,
    gap: 2,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
    lineHeight: 20,
  },
  rulesCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 6,
    marginBottom: 20,
  },
  rulesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rulesTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  rulesBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  actionsWrap: {
    gap: 10,
  },
  registeredNote: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  primaryBtn: {
    minHeight: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
