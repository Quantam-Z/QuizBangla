import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { useCompetitionsQuery } from '../hooks/useQuizBanglaData';
import { useTranslations } from '../i18n/translations';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors, useResponsiveLayout } from '../theme/tokens';

export function HomeScreen() {
  const stackNav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const tabNav = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const { isTablet, contentMaxWidth, horizontalPadding } = useResponsiveLayout();

  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const themeMode = useAppStore((s) => s.themeMode);
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const user = useAppStore((s) => s.user);
  const badges = useAppStore((s) => s.badges);
  const notifications = useAppStore((s) => s.notifications);

  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);
  const { data: competitions = [] } = useCompetitionsQuery();

  const unreadCount = notifications.filter((n) => !n.read).length;
  const dailyQuiz = competitions.find((c) => c.isDaily) ?? competitions[0];
  const featuredNational =
    competitions.find((c) => c.isFeatured) ?? competitions[1];

  const displayName = language === 'bn' ? user.fullNameBn : user.fullName;
  const firstName = displayName.split(' ')[0];
  const initials = user.fullName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const xpNextGoal = (user.level + 1) * 200;
  const xpRemaining = Math.max(40, xpNextGoal - user.xp);
  const xpPct = Math.min(92, Math.max(18, ((user.xp % 200) / 200) * 100));

  const badgeColors = ['#2563EB', '#7C3AED', '#DC2626', '#D97706', '#0D9488'];

  return (
    <ScreenContainer noPadding edges={['top']} topBgColor={colors.navy}>
      <View
        style={[
          styles.navyHeader,
          { backgroundColor: colors.navy },
        ]}
      >
        <View
          style={[
            styles.headerInner,
            { maxWidth: contentMaxWidth, paddingHorizontal: horizontalPadding },
          ]}
        >
          <View style={styles.topBar}>
            <Pressable
              onPress={() => tabNav.navigate('Profile')}
              style={styles.userRow}
            >
              <View style={styles.avatarCircle}>
                <Text style={[styles.avatarInit, { color: colors.navy }]}>
                  {initials}
                </Text>
              </View>
              <View style={styles.userText}>
                <Text style={styles.helloText} numberOfLines={1}>
                  {language === 'bn'
                    ? `হ্যালো, ${firstName}!`
                    : `Hello, ${firstName}!`}
                </Text>
                <Text style={styles.levelSub} numberOfLines={1}>
                  {t.home.levelLabel} {user.level} · Quiz Champion
                </Text>
              </View>
            </Pressable>

            <View style={styles.topControls}>
              <Pressable
                onPress={() => setLanguage(language === 'en' ? 'bn' : 'en')}
                style={styles.navyIconPill}
              >
                <Text style={styles.navyPillText}>
                  {language === 'en' ? 'বাং' : 'EN'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  setThemeMode(themeMode === 'light' ? 'dark' : 'light')
                }
                style={styles.navyIconBtn}
              >
                <Ionicons
                  name={themeMode === 'light' ? 'moon-outline' : 'sunny-outline'}
                  size={18}
                  color="#FFFFFF"
                />
              </Pressable>

              <Pressable
                onPress={() => stackNav.navigate('Notifications')}
                style={styles.navyIconBtn}
              >
                <Ionicons name="notifications" size={18} color="#FFFFFF" />
                {unreadCount > 0 && (
                  <View style={styles.bellBadge}>
                    <Text style={styles.bellBadgeText}>{unreadCount}</Text>
                  </View>
                )}
              </Pressable>
            </View>
          </View>

          <View style={[styles.xpBannerCard, { backgroundColor: colors.navyMid }]}>
            <View style={styles.xpTopRow}>
              <View style={styles.xpLeft}>
                <View style={styles.starCircle}>
                  <Ionicons name="star" size={24} color={colors.goldCta} />
                </View>
                <View>
                  <Text style={styles.xpLabelText}>
                    {language === 'bn' ? 'আপনার XP' : 'Your XP'}
                  </Text>
                  <Text style={styles.xpBigNum}>
                    {user.xp.toLocaleString()}
                  </Text>
                </View>
              </View>

              <View style={styles.xpRight}>
                <Text style={styles.nextLevelTitle}>
                  {language === 'bn' ? 'পরবর্তী লেভেল' : 'Next Level'}
                </Text>
                <Text style={styles.nextLevelSub}>
                  {xpRemaining} XP {language === 'bn' ? 'বাকি' : 'left'}
                </Text>
              </View>
            </View>

            <View style={styles.xpTrack}>
              <View
                style={[
                  styles.xpFill,
                  { backgroundColor: colors.goldCta, width: `${xpPct}%` },
                ]}
              />
            </View>
          </View>
        </View>
      </View>

      <View
        style={[
          styles.bodyWrap,
          { maxWidth: contentMaxWidth, paddingHorizontal: horizontalPadding },
        ]}
      >
        <View style={isTablet ? styles.twoColRow : styles.oneCol}>
          {dailyQuiz && (
            <View
              style={[
                styles.dailyCard,
                isTablet && styles.flexOne,
                { backgroundColor: colors.navyMid },
              ]}
            >
              <View style={styles.dailyTop}>
                <View style={styles.dailyIconBox}>
                  <Ionicons name="calendar" size={26} color="#FFFFFF" />
                </View>
                <View style={styles.dailyTextCol}>
                  <Text style={styles.dailyTitle}>
                    {language === 'bn' ? 'দৈনিক কুইজ' : 'Daily Quiz'}
                  </Text>
                  <Text style={styles.dailySub}>
                    {language === 'bn'
                      ? 'আপনার জ্ঞান যাচাই করুন!'
                      : 'Test your knowledge!'}
                  </Text>
                </View>
                <Ionicons name="gift" size={34} color={colors.goldCta} />
              </View>

              <Pressable
                onPress={() =>
                  stackNav.navigate('Quiz', { competitionId: dailyQuiz.id })
                }
                style={({ pressed }) => [
                  styles.playNowBtn,
                  {
                    backgroundColor: colors.goldCta,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              >
                <Text
                  style={[styles.playNowText, { color: colors.goldCtaText }]}
                >
                  {language === 'bn' ? 'এখনই খেলুন' : 'Play Now'} →
                </Text>
              </Pressable>
            </View>
          )}

          {featuredNational && (
            <View style={[styles.upcomingSection, isTablet && styles.flexOne]}>
              <View style={styles.sectionHeader}>
                <Text
                  style={[styles.sectionTitle, { color: colors.textPrimary }]}
                >
                  {language === 'bn'
                    ? 'আসন্ন প্রতিযোগিতা'
                    : 'Upcoming Competition'}
                </Text>
                <Pressable onPress={() => tabNav.navigate('Competitions')}>
                  <Text style={[styles.seeAllText, { color: colors.primary }]}>
                    {t.home.seeAll} →
                  </Text>
                </Pressable>
              </View>

              <Pressable
                onPress={() =>
                  stackNav.navigate('CompetitionDetail', {
                    competitionId: featuredNational.id,
                  })
                }
                style={[
                  styles.featuredDarkCard,
                  { backgroundColor: colors.navy },
                ]}
              >
                <View style={styles.featuredLeft}>
                  <Text style={styles.featuredTitle} numberOfLines={2}>
                    {language === 'bn'
                      ? featuredNational.titleBn
                      : featuredNational.title}
                  </Text>
                  <Text style={styles.featuredDate}>
                    {featuredNational.startTimeLabel}
                  </Text>

                  <View style={styles.countdownRow}>
                    <CountBox num="12" label="Hrs" />
                    <Text style={styles.colon}>:</Text>
                    <CountBox num="04" label="Min" />
                    <Text style={styles.colon}>:</Text>
                    <CountBox num="32" label="Sec" />
                  </View>
                </View>

                <View style={styles.trophyWrap}>
                  <Ionicons name="trophy" size={50} color={colors.goldCta} />
                </View>
              </Pressable>
            </View>
          )}
        </View>

        <View
          style={[
            styles.rankCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.rankLeft}>
            <View
              style={[styles.crownCircle, { backgroundColor: colors.goldSoft }]}
            >
              <Ionicons name="ribbon" size={22} color={colors.goldCta} />
            </View>
            <View>
              <Text style={[styles.rankLabel, { color: colors.textMuted }]}>
                {t.home.nationalRankLabel}
              </Text>
              <View style={styles.rankNumRow}>
                <Text style={[styles.rankBig, { color: colors.textPrimary }]}>
                  #{user.nationalRank}
                </Text>
                <Text style={[styles.rankUp, { color: colors.success }]}>
                  ↑ 12
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={() => tabNav.navigate('Leaderboard')}
            style={[
              styles.viewBoardBtn,
              { backgroundColor: colors.surfaceSecondary },
            ]}
          >
            <Text style={[styles.viewBoardText, { color: colors.primary }]}>
              {language === 'bn' ? 'লিডারবোর্ড' : 'View Leaderboard'} →
            </Text>
          </Pressable>
        </View>

        <View style={styles.achievementsSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              {t.home.recentAchievements}
            </Text>
            <Pressable onPress={() => stackNav.navigate('Achievements')}>
              <Text style={[styles.seeAllText, { color: colors.primary }]}>
                {t.home.seeAll} →
              </Text>
            </Pressable>
          </View>

          <View style={styles.medalsRow}>
            {badges.concat(badges.slice(0, 1)).slice(0, 5).map((b, idx) => (
              <Pressable
                key={`${b.id}_${idx}`}
                onPress={() => stackNav.navigate('Achievements')}
                style={[
                  styles.medalCircle,
                  {
                    backgroundColor: badgeColors[idx % badgeColors.length],
                    opacity: b.unlocked ? 1 : 0.45,
                  },
                ]}
              >
                <Ionicons name="star" size={22} color="#FFFFFF" />
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

function CountBox({ num, label }: { num: string; label: string }) {
  return (
    <View style={styles.countBox}>
      <Text style={styles.countNum}>{num}</Text>
      <Text style={styles.countLbl}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  navyHeader: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingTop: 12,
    paddingBottom: 22,
    marginBottom: 16,
  },
  headerInner: {
    width: '100%',
    alignSelf: 'center',
    gap: 16,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  userRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  avatarInit: {
    fontSize: 15,
    fontWeight: '800',
  },
  userText: {
    flex: 1,
    gap: 1,
  },
  helloText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  levelSub: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 12,
    fontWeight: '500',
  },
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  navyIconPill: {
    minWidth: 38,
    height: 38,
    paddingHorizontal: 10,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navyPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  navyIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.14)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  bellBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  xpBannerCard: {
    borderRadius: 18,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  xpTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  xpLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  starCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(245, 183, 26, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  xpLabelText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '600',
  },
  xpBigNum: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  xpRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  nextLevelTitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '600',
  },
  nextLevelSub: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  xpTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: 4,
  },
  bodyWrap: {
    width: '100%',
    alignSelf: 'center',
    gap: 16,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'stretch',
  },
  oneCol: {
    gap: 16,
  },
  flexOne: {
    flex: 1,
  },
  dailyCard: {
    borderRadius: 20,
    padding: 18,
    gap: 14,
    justifyContent: 'space-between',
  },
  dailyTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dailyIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dailyTextCol: {
    flex: 1,
    gap: 2,
  },
  dailyTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },
  dailySub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
  },
  playNowBtn: {
    alignSelf: 'center',
    minWidth: 160,
    minHeight: 44,
    paddingHorizontal: 22,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playNowText: {
    fontSize: 14,
    fontWeight: '800',
  },
  upcomingSection: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
  },
  featuredDarkCard: {
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  featuredLeft: {
    flex: 1,
    gap: 6,
  },
  featuredTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
  },
  featuredDate: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 12,
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  countBox: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    alignItems: 'center',
  },
  countNum: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  countLbl: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 10,
    fontWeight: '600',
  },
  colon: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  trophyWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(245, 183, 26, 0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  rankLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  crownCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  rankNumRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  rankBig: {
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  rankUp: {
    fontSize: 13,
    fontWeight: '700',
  },
  viewBoardBtn: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 12,
    justifyContent: 'center',
  },
  viewBoardText: {
    fontSize: 12,
    fontWeight: '700',
  },
  achievementsSection: {
    gap: 12,
  },
  medalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  medalCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
