import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { SegmentedControl } from '../components/SegmentedControl';
import { useRewardsQuery } from '../hooks/useQuizBanglaData';
import { useTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors, useResponsiveLayout } from '../theme/tokens';

type RewardsTab = 'digital' | 'physical' | 'claims';

export function RewardsScreen() {
  const { isTablet } = useResponsiveLayout();
  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const user = useAppStore((s) => s.user);
  const claims = useAppStore((s) => s.claims);
  const claimReward = useAppStore((s) => s.claimReward);

  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);
  const { data: rewards = [] } = useRewardsQuery();

  const [tab, setTab] = useState<RewardsTab>('digital');

  const visibleRewards = rewards.filter((r) => r.kind === tab);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {t.rewards.title}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {t.rewards.subtitle}
        </Text>
      </View>

      <View
        style={[
          styles.balanceCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View>
          <Text style={[styles.balLabel, { color: colors.textMuted }]}>
            {t.home.levelLabel} {user.level} · Available Milestone XP
          </Text>
          <Text style={[styles.balVal, { color: colors.primary }]}>
            {user.xp.toLocaleString()} XP
          </Text>
        </View>
        <Ionicons name="ribbon-outline" size={28} color={colors.gold} />
      </View>

      <View style={styles.tabsWrap}>
        <SegmentedControl<RewardsTab>
          selectedValue={tab}
          onSelect={setTab}
          scrollable={false}
          options={[
            { value: 'digital', label: t.rewards.digital },
            { value: 'physical', label: t.rewards.physical },
            { value: 'claims', label: `${t.rewards.myClaims} (${claims.length})` },
          ]}
        />
      </View>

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
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.rewardTitle, { color: colors.textPrimary }]}>
                  {language === 'bn' ? c.rewardTitleBn : c.rewardTitle}
                </Text>
                <Text style={[styles.metaLine, { color: colors.textMuted }]}>
                  Ref: {c.referenceCode} · Claimed {c.claimedAt}
                </Text>
                <Text style={[styles.statusLine, { color: colors.primary }]}>
                  Verification: {c.verificationStatus.replace('_', ' ')} · Delivery:{' '}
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
            return (
              <View
                key={item.id}
                style={[
                  styles.rewardCard,
                  isTablet ? styles.gridCell : undefined,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.rewardTop}>
                  <View
                    style={[
                      styles.iconWrap,
                      { backgroundColor: colors.primarySoft },
                    ]}
                  >
                    <Ionicons
                      name={item.iconName as keyof typeof Ionicons.glyphMap}
                      size={22}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.rewardHeadText}>
                    <Text
                      style={[styles.rewardTitle, { color: colors.textPrimary }]}
                    >
                      {language === 'bn' ? item.titleBn : item.title}
                    </Text>
                    <Text style={[styles.metaLine, { color: colors.textMuted }]}>
                      {item.competitionTitle}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.rewardDesc, { color: colors.textSecondary }]}>
                  {language === 'bn' ? item.descriptionBn : item.description}
                </Text>

                <Text style={[styles.metaLine, { color: colors.textMuted }]}>
                  {t.rewards.requiredXp}: {item.requiredXp.toLocaleString()} ·{' '}
                  {t.rewards.winners}: {item.winnerCount} · {t.rewards.deadline}:{' '}
                  {item.claimDeadline}
                </Text>

                <Pressable
                  disabled={!eligible || alreadyClaimed}
                  onPress={() => claimReward(item)}
                  style={[
                    styles.claimBtn,
                    {
                      backgroundColor: alreadyClaimed
                        ? colors.surfaceSecondary
                        : eligible
                          ? colors.primary
                          : colors.surfaceSecondary,
                      opacity: eligible || alreadyClaimed ? 1 : 0.7,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.claimBtnText,
                      {
                        color: alreadyClaimed
                          ? colors.textMuted
                          : eligible
                            ? colors.primaryText
                            : colors.textSecondary,
                      },
                    ]}
                  >
                    {alreadyClaimed
                      ? t.rewards.claimed
                      : eligible
                        ? t.rewards.claimNow
                        : `${t.rewards.locked} (${item.requiredXp} XP)`}
                  </Text>
                </Pressable>
              </View>
            );
          })}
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
    fontSize: 13,
    lineHeight: 19,
  },
  balanceCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  balLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  balVal: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  tabsWrap: {
    marginBottom: 16,
  },
  listGap: {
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
  rewardCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  rewardTop: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rewardHeadText: {
    flex: 1,
    gap: 2,
  },
  rewardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  rewardDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  metaLine: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  statusLine: {
    fontSize: 13,
    fontWeight: '600',
  },
  claimBtn: {
    minHeight: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  claimBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  claimCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 6,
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
