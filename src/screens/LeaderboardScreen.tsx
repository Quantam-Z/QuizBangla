import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { SegmentedControl } from '../components/SegmentedControl';
import { BANGLADESH_DIVISIONS } from '../data/mockData';
import { useLeaderboardQuery } from '../hooks/useQuizBanglaData';
import { useTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors } from '../theme/tokens';
import {
  DivisionName,
  LeaderboardEntry,
  LeaderboardScope,
  LeaderboardTimeframe,
} from '../types/quizbangla';

const DIVISIONS = Object.keys(BANGLADESH_DIVISIONS) as DivisionName[];

type BoardViewMode = 'podium' | 'tiers';

export function LeaderboardScreen() {
  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const user = useAppStore((s) => s.user);
  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);

  const [viewMode, setViewMode] = useState<BoardViewMode>('podium');
  const [scope, setScope] = useState<LeaderboardScope>('national');
  const [timeframe, setTimeframe] = useState<LeaderboardTimeframe>('weekly');
  const [division, setDivision] = useState<DivisionName>(user.division);

  const { data: entries = [] } = useLeaderboardQuery(scope, timeframe, division);

  const top1 = entries[0];
  const top2 = entries[1];
  const top3 = entries[2];
  const restEntries = entries.slice(3);

  const tiers = [
    {
      label: 'PLATINUM',
      headerBg: '#444444',
      bodyBg: themeMode === 'dark' ? '#1E293B' : '#E5E7EB',
      items: entries.slice(0, 2),
    },
    {
      label: 'GOLD',
      headerBg: '#F59E0B',
      bodyBg: themeMode === 'dark' ? '#3B2F13' : '#FEF3C7',
      items: entries.slice(2, 4),
    },
    {
      label: 'SILVER',
      headerBg: '#9CA3AF',
      bodyBg: themeMode === 'dark' ? '#242E3D' : '#F1F5F9',
      items: entries.slice(4, 6),
    },
    {
      label: 'BRONZE',
      headerBg: '#C2783B',
      bodyBg: themeMode === 'dark' ? '#362317' : '#FFEDD5',
      items: entries.slice(6, 8),
    },
  ].filter((tier) => tier.items.length > 0);

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {viewMode === 'tiers'
              ? language === 'bn'
                ? 'শীর্ষ স্কোর'
                : 'Top Score'
              : t.leaderboard.title}
          </Text>
          <Ionicons name="trophy" size={22} color={colors.gold} />
        </View>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {t.leaderboard.subtitle}
        </Text>
      </View>

      <View style={styles.controls}>
        <SegmentedControl<BoardViewMode>
          selectedValue={viewMode}
          onSelect={setViewMode}
          scrollable={false}
          options={[
            {
              value: 'podium',
              label: language === 'bn' ? 'পোডিয়াম' : 'Podium View',
            },
            {
              value: 'tiers',
              label: language === 'bn' ? 'টিয়ার বোর্ড' : 'Tiered Top Score',
            },
          ]}
        />

        <SegmentedControl<LeaderboardScope>
          selectedValue={scope}
          onSelect={setScope}
          options={[
            { value: 'national', label: t.leaderboard.national },
            { value: 'division', label: t.leaderboard.division },
            { value: 'district', label: t.leaderboard.district },
            { value: 'institution', label: t.leaderboard.institution },
            { value: 'subject', label: t.leaderboard.subject },
          ]}
        />

        <SegmentedControl<LeaderboardTimeframe>
          selectedValue={timeframe}
          onSelect={setTimeframe}
          scrollable={false}
          options={[
            { value: 'weekly', label: t.leaderboard.weekly },
            { value: 'monthly', label: t.leaderboard.monthly },
            { value: 'all_time', label: t.leaderboard.allTime },
          ]}
        />

        {scope === 'division' && (
          <SegmentedControl<DivisionName>
            selectedValue={division}
            onSelect={setDivision}
            options={DIVISIONS.map((d) => ({ value: d, label: d }))}
          />
        )}
      </View>

      {viewMode === 'podium' ? (
        <>
          {top1 && (
            <View
              style={[
                styles.podiumWrap,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.podiumRow}>
                {top2 ? (
                  <PodiumSpot
                    entry={top2}
                    rank={2}
                    barHeight={84}
                    barColor={colors.skyHero}
                    language={language}
                    colors={colors}
                  />
                ) : (
                  <View style={styles.podiumSpacer} />
                )}

                <PodiumSpot
                  entry={top1}
                  rank={1}
                  barHeight={116}
                  barColor={colors.mintHero}
                  language={language}
                  colors={colors}
                />

                {top3 ? (
                  <PodiumSpot
                    entry={top3}
                    rank={3}
                    barHeight={68}
                    barColor={colors.lavenderHero}
                    language={language}
                    colors={colors}
                  />
                ) : (
                  <View style={styles.podiumSpacer} />
                )}
              </View>
            </View>
          )}

          <View style={styles.listWrap}>
            {restEntries.map((item) => (
              <View
                key={item.userId}
                style={[
                  styles.rankCard,
                  {
                    backgroundColor: item.isCurrentUser
                      ? colors.primarySoft
                      : colors.surface,
                    borderColor: item.isCurrentUser
                      ? colors.primary
                      : colors.border,
                  },
                ]}
              >
                <Text style={[styles.rowRankNum, { color: colors.textPrimary }]}>
                  #{item.rank}
                </Text>

                <View
                  style={[
                    styles.smallAvatar,
                    { backgroundColor: colors.surfaceSecondary },
                  ]}
                >
                  <Text style={[styles.avatarInit, { color: colors.primary }]}>
                    {item.name.slice(0, 2).toUpperCase()}
                  </Text>
                </View>

                <View style={styles.userCol}>
                  <Text
                    style={[styles.userName, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {language === 'bn' ? item.nameBn : item.name}
                  </Text>
                  <Text
                    style={[styles.userSub, { color: colors.textMuted }]}
                    numberOfLines={1}
                  >
                    {item.institution} · {item.district}
                  </Text>
                </View>

                <View
                  style={[
                    styles.scorePill,
                    { backgroundColor: colors.surfaceSecondary },
                  ]}
                >
                  <Ionicons name="diamond" size={12} color={colors.primary} />
                  <Text
                    style={[styles.scorePillText, { color: colors.textPrimary }]}
                  >
                    {item.xp}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </>
      ) : (
        <View style={styles.tiersWrap}>
          {tiers.map((tier) => (
            <View
              key={tier.label}
              style={[
                styles.tierCard,
                { backgroundColor: tier.bodyBg, borderColor: colors.border },
              ]}
            >
              <View
                style={[styles.tierHeader, { backgroundColor: tier.headerBg }]}
              >
                <Text style={styles.tierHeaderText}>{tier.label}</Text>
              </View>

              <View style={styles.tierBody}>
                {tier.items.map((entry) => (
                  <View key={entry.userId} style={styles.tierRow}>
                    <View
                      style={[
                        styles.smallAvatar,
                        { backgroundColor: colors.surface },
                      ]}
                    >
                      <Text
                        style={[styles.avatarInit, { color: colors.textPrimary }]}
                      >
                        {entry.name.slice(0, 2).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.tierNameCol}>
                      <Text
                        style={[styles.tierName, { color: colors.textPrimary }]}
                        numberOfLines={1}
                      >
                        {language === 'bn' ? entry.nameBn : entry.name}
                      </Text>
                      <Text
                        style={[styles.tierInst, { color: colors.textSecondary }]}
                        numberOfLines={1}
                      >
                        {entry.institution}
                      </Text>
                    </View>
                    <Text
                      style={[styles.tierScore, { color: colors.textPrimary }]}
                    >
                      {(entry.xp * 100).toLocaleString()}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

function PodiumSpot({
  entry,
  rank,
  barHeight,
  barColor,
  language,
  colors,
}: {
  entry: LeaderboardEntry;
  rank: number;
  barHeight: number;
  barColor: string;
  language: 'en' | 'bn';
  colors: ReturnType<typeof getThemeColors>;
}) {
  const displayName = (language === 'bn' ? entry.nameBn : entry.name)
    .replace(' (You)', '')
    .replace(' (আপনি)', '');

  return (
    <View style={styles.podiumSpot}>
      <View style={styles.podiumAvatarWrap}>
        <View
          style={[
            styles.podiumAvatar,
            {
              backgroundColor: colors.surfaceSecondary,
              borderColor: rank === 1 ? colors.gold : colors.borderStrong,
            },
          ]}
        >
          <Text style={[styles.podiumInit, { color: colors.textPrimary }]}>
            {displayName.slice(0, 2).toUpperCase()}
          </Text>
        </View>
        <View
          style={[
            styles.podiumRankBadge,
            { backgroundColor: rank === 1 ? colors.gold : colors.primary },
          ]}
        >
          <Text style={styles.podiumRankNum}>{rank}</Text>
        </View>
      </View>

      <Text
        style={[styles.podiumName, { color: colors.textPrimary }]}
        numberOfLines={1}
      >
        {displayName}
      </Text>

      <View
        style={[
          styles.podiumXpPill,
          { backgroundColor: colors.goldSoft },
        ]}
      >
        <Ionicons name="diamond" size={11} color={colors.gold} />
        <Text style={[styles.podiumXpText, { color: colors.textPrimary }]}>
          {entry.xp}
        </Text>
      </View>

      <View
        style={[
          styles.podiumBar,
          { height: barHeight, backgroundColor: barColor },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    gap: 4,
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
  },
  controls: {
    gap: 10,
    marginBottom: 16,
  },
  podiumWrap: {
    borderRadius: 20,
    borderWidth: 1,
    paddingTop: 20,
    paddingHorizontal: 14,
    marginBottom: 14,
    overflow: 'hidden',
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    gap: 10,
  },
  podiumSpot: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  podiumSpacer: {
    flex: 1,
  },
  podiumAvatarWrap: {
    position: 'relative',
  },
  podiumAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  podiumInit: {
    fontSize: 16,
    fontWeight: '800',
  },
  podiumRankBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  podiumRankNum: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  podiumName: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  podiumXpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  podiumXpText: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  podiumBar: {
    width: '100%',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    marginTop: 4,
  },
  listWrap: {
    gap: 10,
  },
  rankCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowRankNum: {
    width: 34,
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  smallAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInit: {
    fontSize: 13,
    fontWeight: '800',
  },
  userCol: {
    flex: 1,
    gap: 2,
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
  },
  userSub: {
    fontSize: 12,
  },
  scorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  scorePillText: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  tiersWrap: {
    gap: 14,
  },
  tierCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  tierHeader: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  tierHeaderText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
  },
  tierBody: {
    padding: 14,
    gap: 12,
  },
  tierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tierNameCol: {
    flex: 1,
    gap: 1,
  },
  tierName: {
    fontSize: 15,
    fontWeight: '700',
  },
  tierInst: {
    fontSize: 12,
  },
  tierScore: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
});
