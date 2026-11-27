import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompetitionCard } from '../components/CompetitionCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { useCompetitionsQuery } from '../hooks/useQuizBanglaData';
import { useTranslations } from '../i18n/translations';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors, useResponsiveLayout } from '../theme/tokens';

export function HomeScreen() {
  const stackNav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const tabNav = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const { isTablet } = useResponsiveLayout();

  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const themeMode = useAppStore((s) => s.themeMode);
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const user = useAppStore((s) => s.user);
  const registeredIds = useAppStore((s) => s.registeredCompetitionIds);
  const registerForCompetition = useAppStore((s) => s.registerForCompetition);
  const notifications = useAppStore((s) => s.notifications);

  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);
  const { data: competitions = [] } = useCompetitionsQuery();

  const unreadCount = notifications.filter((n) => !n.read).length;
  const dailyQuiz = competitions.find((c) => c.isDaily) ?? competitions[0];
  const featuredNational =
    competitions.find((c) => c.isFeatured) ?? competitions[1];
  const popularCards = competitions.slice(2, 4);
  const remainingList = competitions.slice(4);

  const displayName = language === 'bn' ? user.fullNameBn : user.fullName;
  const initials = user.fullName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <ScreenContainer>
      <View style={styles.topHeader}>
        <Pressable
          onPress={() => tabNav.navigate('Profile')}
          style={styles.userRow}
        >
          <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {initials}
            </Text>
          </View>
          <View style={styles.userMeta}>
            <Text
              style={[styles.userName, { color: colors.textPrimary }]}
              numberOfLines={1}
            >
              {displayName}
            </Text>
            <Text
              style={[styles.userRole, { color: colors.textMuted }]}
              numberOfLines={1}
            >
              {user.educationalLevel} · {user.district}
            </Text>
          </View>
        </Pressable>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => tabNav.navigate('Rewards')}
            style={[
              styles.xpBadgeBtn,
              { backgroundColor: colors.goldSoft, borderColor: colors.border },
            ]}
          >
            <Ionicons name="diamond" size={14} color={colors.gold} />
            <Text style={[styles.xpBadgeText, { color: colors.textPrimary }]}>
              {user.xp}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setLanguage(language === 'en' ? 'bn' : 'en')}
            accessibilityLabel="Switch language"
            style={[
              styles.iconPillBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.langBtnText, { color: colors.textPrimary }]}>
              {language === 'en' ? 'বাং' : 'EN'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              setThemeMode(themeMode === 'light' ? 'dark' : 'light')
            }
            accessibilityLabel="Toggle theme"
            style={[
              styles.iconBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons
              name={themeMode === 'light' ? 'moon-outline' : 'sunny-outline'}
              size={18}
              color={colors.textPrimary}
            />
          </Pressable>

          <Pressable
            onPress={() => stackNav.navigate('Notifications')}
            accessibilityLabel="Notifications"
            style={[
              styles.iconBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons
              name="notifications-outline"
              size={18}
              color={colors.textPrimary}
            />
            {unreadCount > 0 && (
              <View
                style={[styles.unreadBadge, { backgroundColor: colors.danger }]}
              >
                <Text style={styles.unreadText}>{unreadCount}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      <View
        style={[
          styles.heroSplit,
          isTablet ? styles.heroSplitRow : styles.heroSplitCol,
        ]}
      >
        {featuredNational && (
          <Pressable
            onPress={() =>
              stackNav.navigate('CompetitionDetail', {
                competitionId: featuredNational.id,
              })
            }
            style={({ pressed }) => [
              styles.riseCard,
              {
                backgroundColor: colors.skyHero,
                borderColor: colors.border,
                opacity: pressed ? 0.94 : 1,
              },
            ]}
          >
            <View style={styles.riseTextCol}>
              <Text style={[styles.riseTitle, { color: colors.textPrimary }]}>
                {language === 'bn'
                  ? 'জাতীয় কুইজ চ্যাম্পিয়ন'
                  : 'Rise Up Quiz Champion'}
              </Text>
              <Text style={[styles.riseSub, { color: colors.textSecondary }]}>
                {language === 'bn'
                  ? featuredNational.titleBn
                  : featuredNational.title}
              </Text>
              <Text style={[styles.riseMeta, { color: colors.primary }]}>
                {featuredNational.participantsCount.toLocaleString()} participants · +
                {featuredNational.xpReward} XP →
              </Text>
            </View>

            <View
              style={[
                styles.trophyShowcase,
                { backgroundColor: colors.goldSoft },
              ]}
            >
              <Ionicons name="trophy" size={38} color={colors.gold} />
            </View>
          </Pressable>
        )}

        {dailyQuiz && (
          <Pressable
            onPress={() =>
              stackNav.navigate('Quiz', { competitionId: dailyQuiz.id })
            }
            style={({ pressed }) => [
              styles.sprintStrip,
              {
                backgroundColor: colors.surfaceSecondary,
                borderColor: colors.border,
                opacity: pressed ? 0.93 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.crownIconBox,
                { backgroundColor: colors.goldSoft },
              ]}
            >
              <Ionicons name="flash" size={20} color={colors.gold} />
            </View>

            <View style={styles.sprintTextCol}>
              <Text style={[styles.sprintTitle, { color: colors.textPrimary }]}>
                {t.home.dailyQuizTitle}
              </Text>
              <Text style={[styles.sprintSub, { color: colors.textSecondary }]}>
                {t.home.dailyQuizSub}
              </Text>
            </View>

            <View
              style={[
                styles.circleArrowBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Ionicons
                name="arrow-up-outline"
                size={18}
                color={colors.textPrimary}
                style={styles.diagonalArrow}
              />
            </View>
          </Pressable>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {language === 'bn' ? 'জনপ্রিয় প্রতিযোগিতা' : 'Popular Competitions'}
          </Text>
          <Pressable onPress={() => tabNav.navigate('Competitions')}>
            <Text style={[styles.seeAllText, { color: colors.primary }]}>
              {t.home.seeAll}
            </Text>
          </Pressable>
        </View>

        <View style={isTablet ? styles.twoColGrid : styles.oneColList}>
          {popularCards.map((comp, idx) => {
            const bgTint =
              idx % 2 === 0 ? colors.lavenderHero : colors.mintHero;
            return (
              <Pressable
                key={comp.id}
                onPress={() =>
                  stackNav.navigate('CompetitionDetail', {
                    competitionId: comp.id,
                  })
                }
                style={({ pressed }) => [
                  styles.pastelCard,
                  isTablet ? styles.gridItem : undefined,
                  {
                    backgroundColor: bgTint,
                    borderColor: colors.border,
                    opacity: pressed ? 0.95 : 1,
                  },
                ]}
              >
                <View style={styles.pastelTop}>
                  <Text
                    style={[styles.pastelCat, { color: colors.textSecondary }]}
                  >
                    {comp.category} · {comp.format}
                  </Text>
                  <Ionicons
                    name="bookmark-outline"
                    size={18}
                    color={colors.textSecondary}
                  />
                </View>

                <Text
                  style={[styles.pastelTitle, { color: colors.textPrimary }]}
                  numberOfLines={2}
                >
                  {language === 'bn' ? comp.titleBn : comp.title}
                </Text>

                <Text
                  style={[styles.pastelDesc, { color: colors.textSecondary }]}
                  numberOfLines={2}
                >
                  {language === 'bn' ? comp.descriptionBn : comp.description}
                </Text>

                <View style={styles.pastelBottom}>
                  <Text
                    style={[styles.pastelStats, { color: colors.textPrimary }]}
                  >
                    {comp.questionCount} Qs · {comp.durationMinutes}m · +
                    {comp.xpReward} XP
                  </Text>

                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      stackNav.navigate('Quiz', { competitionId: comp.id });
                    }}
                    style={[
                      styles.darkCircleBtn,
                      { backgroundColor: colors.textPrimary },
                    ]}
                  >
                    <Ionicons
                      name="arrow-up-outline"
                      size={18}
                      color={colors.surface}
                      style={styles.diagonalArrow}
                    />
                  </Pressable>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t.home.upcomingHeader}
          </Text>
          <Pressable onPress={() => tabNav.navigate('Leaderboard')}>
            <Text style={[styles.seeAllText, { color: colors.primary }]}>
              {t.home.nationalRankLabel} #{user.nationalRank} →
            </Text>
          </Pressable>
        </View>

        <View style={isTablet ? styles.twoColGrid : styles.oneColList}>
          {remainingList.map((comp) => (
            <View key={comp.id} style={isTablet ? styles.gridItem : undefined}>
              <CompetitionCard
                competition={comp}
                isRegistered={registeredIds.includes(comp.id)}
                onPressDetails={() =>
                  stackNav.navigate('CompetitionDetail', {
                    competitionId: comp.id,
                  })
                }
                onPressAction={() => {
                  if (
                    comp.status === 'live' ||
                    registeredIds.includes(comp.id)
                  ) {
                    stackNav.navigate('Quiz', { competitionId: comp.id });
                  } else {
                    registerForCompetition(comp.id);
                  }
                }}
              />
            </View>
          ))}
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  userRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '800',
  },
  userMeta: {
    flex: 1,
    gap: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
  },
  userRole: {
    fontSize: 12,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  xpBadgeBtn: {
    minHeight: 38,
    paddingHorizontal: 10,
    borderRadius: 19,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  xpBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  iconPillBtn: {
    minWidth: 38,
    height: 38,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  langBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  unreadBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    paddingHorizontal: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  heroSplit: {
    gap: 12,
    marginBottom: 22,
  },
  heroSplitRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  heroSplitCol: {
    flexDirection: 'column',
  },
  riseCard: {
    flex: 1.35,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  riseTextCol: {
    flex: 1,
    gap: 6,
  },
  riseTitle: {
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 25,
  },
  riseSub: {
    fontSize: 13,
    lineHeight: 18,
  },
  riseMeta: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  trophyShowcase: {
    width: 72,
    height: 72,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sprintStrip: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  crownIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sprintTextCol: {
    flex: 1,
    gap: 2,
  },
  sprintTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  sprintSub: {
    fontSize: 12,
    lineHeight: 17,
  },
  circleArrowBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  diagonalArrow: {
    transform: [{ rotate: '45deg' }],
  },
  section: {
    marginBottom: 22,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
  },
  oneColList: {
    gap: 12,
  },
  twoColGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  gridItem: {
    width: '48.8%',
  },
  pastelCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  pastelTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pastelCat: {
    fontSize: 12,
    fontWeight: '600',
  },
  pastelTitle: {
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
  },
  pastelDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  pastelBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  pastelStats: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  darkCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
