import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { useLeaderboardQuery } from '../hooks/useQuizBanglaData';
import { useTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors, useResponsiveLayout } from '../theme/tokens';
import { LeaderboardEntry, LeaderboardScope } from '../types/quizbangla';

export function LeaderboardScreen() {
  const { contentMaxWidth, horizontalPadding } = useResponsiveLayout();
  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const user = useAppStore((s) => s.user);
  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);

  const [scope, setScope] = useState<LeaderboardScope>('national');
  const { data: entries = [] } = useLeaderboardQuery(
    scope,
    'all_time',
    user.division
  );

  const scopes: { value: LeaderboardScope; label: string }[] = [
    { value: 'national', label: t.leaderboard.national },
    { value: 'division', label: t.leaderboard.division },
    { value: 'district', label: t.leaderboard.district },
    { value: 'institution', label: t.leaderboard.institution },
  ];

  const top1 = entries[0];
  const top2 = entries[1];
  const top3 = entries[2];
  const restEntries = entries.slice(3);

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
            <Ionicons name="trophy" size={22} color={colors.goldCta} />
            <Text style={styles.headerTitle}>{t.leaderboard.title}</Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View
              style={[
                styles.scopeTrack,
                { backgroundColor: 'rgba(255,255,255,0.94)' },
              ]}
            >
              {scopes.map((sc) => {
                const active = sc.value === scope;
                return (
                  <Pressable
                    key={sc.value}
                    onPress={() => setScope(sc.value)}
                    style={[
                      styles.scopePill,
                      active && { backgroundColor: colors.navy },
                    ]}
                  >
                    <Text
                      style={[
                        styles.scopeText,
                        { color: active ? '#FFFFFF' : colors.navy },
                      ]}
                    >
                      {sc.label}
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
        {top1 && (
          <View
            style={[
              styles.podiumCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.podiumRow}>
              {top2 ? (
                <PodiumColumn
                  entry={top2}
                  rank={2}
                  height={92}
                  colBg={themeMode === 'dark' ? '#1E3A5F' : '#E2E8F0'}
                  medalColor="#94A3B8"
                  language={language}
                  colors={colors}
                />
              ) : (
                <View style={styles.flexOne} />
              )}

              <PodiumColumn
                entry={top1}
                rank={1}
                height={122}
                colBg={themeMode === 'dark' ? '#3B2F10' : '#FEF3C7'}
                medalColor={colors.goldCta}
                language={language}
                colors={colors}
              />

              {top3 ? (
                <PodiumColumn
                  entry={top3}
                  rank={3}
                  height={76}
                  colBg={themeMode === 'dark' ? '#3D2518' : '#FFEDD5'}
                  medalColor="#C2783B"
                  language={language}
                  colors={colors}
                />
              ) : (
                <View style={styles.flexOne} />
              )}
            </View>
          </View>
        )}

        <View
          style={[
            styles.listCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {restEntries.map((item, idx) => (
            <View
              key={item.userId}
              style={[
                styles.rankRow,
                item.isCurrentUser && { backgroundColor: colors.primarySoft },
                idx < restEntries.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.rowIdx, { color: colors.textMuted }]}>
                {item.rank}
              </Text>
              <View
                style={[
                  styles.avatarSmall,
                  { backgroundColor: colors.surfaceSecondary },
                ]}
              >
                <Text style={[styles.avatarInit, { color: colors.primary }]}>
                  {item.name.slice(0, 2).toUpperCase()}
                </Text>
              </View>
              <View style={styles.nameCol}>
                <Text
                  style={[styles.rowName, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {language === 'bn' ? item.nameBn : item.name}
                </Text>
                <Text
                  style={[styles.rowInst, { color: colors.textMuted }]}
                  numberOfLines={1}
                >
                  {item.institution}
                </Text>
              </View>
              <Text style={[styles.rowScore, { color: colors.textPrimary }]}>
                {(item.xp * 4).toLocaleString()}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScreenContainer>
  );
}

function PodiumColumn({
  entry,
  rank,
  height,
  colBg,
  medalColor,
  language,
  colors,
}: {
  entry: LeaderboardEntry;
  rank: number;
  height: number;
  colBg: string;
  medalColor: string;
  language: 'en' | 'bn';
  colors: ReturnType<typeof getThemeColors>;
}) {
  const displayName = (language === 'bn' ? entry.nameBn : entry.name)
    .replace(' (You)', '')
    .replace(' (আপনি)', '');

  return (
    <View style={styles.podiumCol}>
      <View
        style={[
          styles.podiumAvatar,
          {
            backgroundColor: colors.surfaceSecondary,
            borderColor: medalColor,
          },
        ]}
      >
        <Text style={[styles.podiumInit, { color: colors.textPrimary }]}>
          {displayName.slice(0, 2).toUpperCase()}
        </Text>
      </View>

      <View
        style={[
          styles.podiumBox,
          { height, backgroundColor: colBg },
        ]}
      >
        <View style={[styles.medalCircle, { backgroundColor: medalColor }]}>
          <Text style={styles.medalNum}>{rank}</Text>
        </View>
        <Text
          style={[styles.podiumName, { color: colors.textPrimary }]}
          numberOfLines={1}
        >
          {displayName}
        </Text>
        <Text style={[styles.podiumScore, { color: colors.textSecondary }]}>
          {(entry.xp * 4).toLocaleString()}
        </Text>
      </View>
    </View>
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
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  scopeTrack: {
    flexDirection: 'row',
    borderRadius: 22,
    padding: 4,
    gap: 4,
  },
  scopePill: {
    minHeight: 36,
    paddingHorizontal: 16,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scopeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  bodyWrap: {
    width: '100%',
    alignSelf: 'center',
    gap: 14,
  },
  podiumCard: {
    borderRadius: 20,
    borderWidth: 1,
    paddingTop: 18,
    paddingHorizontal: 12,
    overflow: 'hidden',
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  flexOne: {
    flex: 1,
  },
  podiumCol: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  podiumAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  podiumInit: {
    fontSize: 15,
    fontWeight: '800',
  },
  podiumBox: {
    width: '100%',
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    paddingHorizontal: 6,
    paddingTop: 10,
    alignItems: 'center',
    gap: 3,
  },
  medalCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  medalNum: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  podiumName: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  podiumScore: {
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  listCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
  },
  rowIdx: {
    width: 22,
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  avatarSmall: {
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
  nameCol: {
    flex: 1,
    gap: 1,
  },
  rowName: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowInst: {
    fontSize: 11,
  },
  rowScore: {
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
});
