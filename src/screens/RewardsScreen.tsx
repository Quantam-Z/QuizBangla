import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { useRewardsQuery } from '../hooks/useQuizBanglaData';
import { useTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors, useResponsiveLayout } from '../theme/tokens';

type RewardsTab = 'all' | 'digital' | 'physical' | 'claims';

export function RewardsScreen() {
  const { isTablet, contentMaxWidth, horizontalPadding } = useResponsiveLayout();
  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const user = useAppStore((s) => s.user);
  const claims = useAppStore((s) => s.claims);
  const claimReward = useAppStore((s) => s.claimReward);

  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);
  const { data: rewards = [] } = useRewardsQuery();

  const [tab, setTab] = useState<RewardsTab>('all');

  const visibleRewards =
    tab === 'all' ? rewards : rewards.filter((r) => r.kind === tab);

  const tabs: { value: RewardsTab; label: string }[] = [
    { value: 'all', label: t.competitions.allCategories },
    { value: 'digital', label: language === 'bn' ? 'ডিজিটাল' : 'Certificates' },
    { value: 'physical', label: language === 'bn' ? 'পুরস্কার' : 'Prizes' },
    { value: 'claims', label: `${t.rewards.myClaims} (${claims.length})` },
  ];

  return (
    <ScreenContainer noPadding edges={['top']} topBgColor={colors.navy}>
      <View style={[styles.navyHeader, { backgroundColor: colors.navy }]}>
        <View
          style={[
            styles.headerInner,
            { maxWidth: contentMaxWidth, paddingHorizontal: horizontalPadding },
          ]}
        >
          <Text style={styles.headerTitle}>{t.rewards.title}</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.pillRow}>
              {tabs.map((tb) => {
                const active = tb.value === tab;
                return (
                  <Pressable
                    key={tb.value}
                    onPress={() => setTab(tb.value)}
                    style={[
                      styles.pillBtn,
                      {
                        backgroundColor: active
                          ? '#FFFFFF'
                          : 'rgba(255,255,255,0.14)',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        { color: active ? colors.navy : '#FFFFFF' },
                      ]}
                    >
                      {tb.label}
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
        {tab === 'claims' ? (
          claims.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                {t.rewards.noClaimsYet}
              </Text>
            </View>
          ) : (
            <View style={styles.listGap}>
              {claims.map((c) => (
                <View
                  key={c.id}
                  style={[
                    styles.claimCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[styles.rewardTitle, { color: colors.textPrimary }]}
                  >
                    {language === 'bn' ? c.rewardTitleBn : c.rewardTitle}
                  </Text>
                  <Text style={[styles.metaLine, { color: colors.textMuted }]}>
                    Ref: {c.referenceCode} · Claimed {c.claimedAt}
                  </Text>
                  <Text style={[styles.statusLine, { color: colors.success }]}>
                    {c.verificationStatus.replace('_', ' ')} ·{' '}
                    {c.deliveryStatus.replace('_', ' ')}
                  </Text>
                </View>
              ))}
            </View>
          )
        ) : (
          <View style={isTablet ? styles.gridTwo : styles.listGap}>
            {visibleRewards.map((item) => {
              const alreadyClaimed = claims.some((c) => c.rewardId === item.id);
              const eligible = user.xp >= item.requiredXp && item.isEligible;
              const iconBg =
                item.kind === 'digital' ? colors.goldSoft : colors.lavenderHero;
              const iconColor =
                item.kind === 'digital' ? colors.gold : colors.primary;

              return (
                <View
                  key={item.id}
                  style={[
                    styles.rewardRowCard,
                    isTablet && styles.gridCell,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={[styles.badgeBox, { backgroundColor: iconBg }]}>
                    <Ionicons
                      name={item.iconName as keyof typeof Ionicons.glyphMap}
                      size={26}
                      color={iconColor}
                    />
                  </View>

                  <View style={styles.rewardInfo}>
                    <Text
                      style={[styles.rewardTitle, { color: colors.textPrimary }]}
                      numberOfLines={2}
                    >
                      {language === 'bn' ? item.titleBn : item.title}
                    </Text>
                    <Text
                      style={[styles.rewardSub, { color: colors.textMuted }]}
                      numberOfLines={2}
                    >
                      {language === 'bn'
                        ? item.eligibilityCriteriaBn
                        : item.eligibilityCriteria}
                    </Text>
                  </View>

                  <Pressable
                    disabled={!eligible || alreadyClaimed}
                    onPress={() => claimReward(item)}
                    style={[
                      styles.actionPill,
                      {
                        backgroundColor: alreadyClaimed
                          ? colors.success
                          : eligible
                            ? colors.navy
                            : colors.surfaceSecondary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.actionPillText,
                        {
                          color:
                            alreadyClaimed || eligible
                              ? '#FFFFFF'
                              : colors.textMuted,
                        },
                      ]}
                    >
                      {alreadyClaimed
                        ? language === 'bn'
                          ? 'সংগৃহীত'
                          : 'Owned'
                        : eligible
                          ? language === 'bn'
                            ? 'দাবি'
                            : 'Claim'
                          : `${item.requiredXp} XP`}
                    </Text>
                  </Pressable>
                </View>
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
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pillBtn: {
    minHeight: 36,
    paddingHorizontal: 16,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  bodyWrap: {
    width: '100%',
    alignSelf: 'center',
  },
  listGap: {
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
  rewardRowCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  badgeBox: {
    width: 58,
    height: 58,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rewardInfo: {
    flex: 1,
    gap: 3,
  },
  rewardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  rewardSub: {
    fontSize: 12,
    lineHeight: 17,
  },
  actionPill: {
    minHeight: 36,
    minWidth: 74,
    paddingHorizontal: 14,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  claimCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  metaLine: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  statusLine: {
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
});
