import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors } from '../theme/tokens';
import { Competition } from '../types/quizbangla';

interface CompetitionCardProps {
  competition: Competition;
  isRegistered: boolean;
  onPressDetails: () => void;
  onPressAction: () => void;
}

export function CompetitionCard({
  competition,
  isRegistered,
  onPressDetails,
  onPressAction,
}: CompetitionCardProps) {
  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);

  const title = language === 'bn' ? competition.titleBn : competition.title;
  const subject = language === 'bn' ? competition.subjectBn : competition.subject;
  const prize = language === 'bn' ? competition.prizeSummaryBn : competition.prizeSummary;

  const statusText =
    competition.status === 'live'
      ? t.competitions.liveNow
      : competition.status === 'registration_open'
        ? t.competitions.registrationOpen
        : competition.status === 'upcoming'
          ? t.competitions.upcoming
          : t.competitions.completed;

  const statusColor =
    competition.status === 'live'
      ? colors.danger
      : competition.status === 'registration_open'
        ? colors.primary
        : colors.textMuted;

  const canEnterDirectly = competition.status === 'live' || isRegistered;
  const actionLabel = canEnterDirectly
    ? t.competitions.startQuiz
    : t.competitions.register;

  return (
    <Pressable
      onPress={onPressDetails}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.96 : 1,
        },
      ]}
    >
      <View style={styles.metaRow}>
        <Text style={[styles.statusText, { color: statusColor }]}>
          {statusText}
        </Text>
        <Text style={[styles.metaSep, { color: colors.textMuted }]}>·</Text>
        <Text
          numberOfLines={1}
          style={[styles.metaText, { color: colors.textMuted }]}
        >
          {competition.format}
        </Text>
        <Text style={[styles.metaSep, { color: colors.textMuted }]}>·</Text>
        <Text
          numberOfLines={1}
          style={[styles.metaText, { color: colors.textMuted }]}
        >
          {subject}
        </Text>
      </View>

      <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={2}>
        {title}
      </Text>

      <View style={styles.statsLine}>
        <Text style={[styles.statsText, { color: colors.textSecondary }]}>
          {competition.questionCount} {t.competitions.questions}
        </Text>
        <Text style={[styles.metaSep, { color: colors.textMuted }]}>·</Text>
        <Text style={[styles.statsText, { color: colors.textSecondary }]}>
          {competition.durationMinutes} {t.competitions.mins}
        </Text>
        <Text style={[styles.metaSep, { color: colors.textMuted }]}>·</Text>
        <Text style={[styles.statsText, { color: colors.textSecondary }]}>
          {competition.participantsCount.toLocaleString()} {t.competitions.participants}
        </Text>
      </View>

      <View
        style={[
          styles.divider,
          { backgroundColor: colors.border },
        ]}
      />

      <View style={styles.footer}>
        <View style={styles.prizeWrap}>
          <Ionicons name="trophy-outline" size={16} color={colors.gold} />
          <Text
            numberOfLines={1}
            style={[styles.prizeText, { color: colors.textSecondary }]}
          >
            {prize}
          </Text>
        </View>

        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            onPressAction();
          }}
          style={({ pressed }) => [
            styles.ctaButton,
            {
              backgroundColor: canEnterDirectly
                ? colors.primary
                : colors.surfaceSecondary,
              borderColor: canEnterDirectly ? colors.primary : colors.borderStrong,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Text
            numberOfLines={1}
            style={[
              styles.ctaText,
              {
                color: canEnterDirectly ? colors.primaryText : colors.textPrimary,
              },
            ]}
          >
            {actionLabel}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  metaSep: {
    fontSize: 12,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '500',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 23,
  },
  statsLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  statsText: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    marginVertical: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  prizeWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  prizeText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  ctaButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
