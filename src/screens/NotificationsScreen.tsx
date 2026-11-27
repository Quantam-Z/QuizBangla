import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { RootStackParamList } from '../navigation/types';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors } from '../theme/tokens';

export function NotificationsScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const notifications = useAppStore((s) => s.notifications);
  const prefs = useAppStore((s) => s.user.notificationPrefs);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAppStore(
    (s) => s.markAllNotificationsRead
  );
  const updateNotificationPrefs = useAppStore((s) => s.updateNotificationPrefs);

  const colors = getThemeColors(themeMode);

  return (
    <ScreenContainer edges={['bottom']}>
      <View style={styles.topRow}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          {language === 'bn' ? 'সাম্প্রতিক বিজ্ঞপ্তি' : 'Recent Alerts'}
        </Text>
        <Pressable onPress={markAllNotificationsRead}>
          <Text style={[styles.markAll, { color: colors.primary }]}>
            {language === 'bn' ? 'সবগুলো পঠিত করুন' : 'Mark all read'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.list}>
        {notifications.map((n) => (
          <Pressable
            key={n.id}
            onPress={() => {
              markNotificationRead(n.id);
              if (n.competitionId) {
                nav.navigate('CompetitionDetail', {
                  competitionId: n.competitionId,
                });
              }
            }}
            style={[
              styles.card,
              {
                backgroundColor: n.read ? colors.surface : colors.primarySoft,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.cardHead}>
              <Ionicons
                name={
                  n.type === 'reward'
                    ? 'ribbon-outline'
                    : n.type === 'leaderboard'
                      ? 'podium-outline'
                      : 'notifications-outline'
                }
                size={18}
                color={colors.primary}
              />
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                {language === 'bn' ? n.titleBn : n.title}
              </Text>
              <Text style={[styles.timeText, { color: colors.textMuted }]}>
                {n.timestamp}
              </Text>
            </View>
            <Text style={[styles.cardBody, { color: colors.textSecondary }]}>
              {language === 'bn' ? n.bodyBn : n.body}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text
        style={[
          styles.sectionTitle,
          { color: colors.textPrimary, marginTop: 24, marginBottom: 12 },
        ]}
      >
        {language === 'bn'
          ? 'নোটিফিকেশন পছন্দসমূহ'
          : 'Push Notification Preferences'}
      </Text>

      <View
        style={[
          styles.prefsCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <PrefToggle
          label={
            language === 'bn'
              ? 'নতুন ও আসন্ন প্রতিযোগিতা'
              : 'New & Upcoming Competitions'
          }
          value={prefs.newCompetitions}
          onChange={(v) => updateNotificationPrefs({ newCompetitions: v })}
          colors={colors}
        />
        <PrefToggle
          label={
            language === 'bn'
              ? 'প্রতিযোগিতা শুরুর রিমাইন্ডার'
              : 'Competition Starting Reminders'
          }
          value={prefs.startingReminders}
          onChange={(v) => updateNotificationPrefs({ startingReminders: v })}
          colors={colors}
        />
        <PrefToggle
          label={
            language === 'bn'
              ? 'ফলাফল ও র‍্যাংকিং পরিবর্তন'
              : 'Results & Leaderboard Changes'
          }
          value={prefs.resultsAndRankings}
          onChange={(v) => updateNotificationPrefs({ resultsAndRankings: v })}
          colors={colors}
        />
        <PrefToggle
          label={
            language === 'bn'
              ? 'পুরস্কার ও সার্টিফিকেট ঘোষণা'
              : 'Rewards & Certificate Availability'
          }
          value={prefs.rewardsAndCertificates}
          onChange={(v) =>
            updateNotificationPrefs({ rewardsAndCertificates: v })
          }
          colors={colors}
          isLast
        />
      </View>
    </ScreenContainer>
  );
}

function PrefToggle({
  label,
  value,
  onChange,
  colors,
  isLast,
}: {
  label: string;
  value: boolean;
  onChange: (val: boolean) => void;
  colors: ReturnType<typeof getThemeColors>;
  isLast?: boolean;
}) {
  return (
    <View
      style={[
        styles.prefRow,
        !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
        {label}
      </Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.borderStrong, true: colors.primary }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  markAll: {
    fontSize: 13,
    fontWeight: '600',
  },
  list: {
    gap: 10,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  timeText: {
    fontSize: 11,
  },
  cardBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  prefsCard: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  prefRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 54,
    gap: 12,
  },
  prefLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
});
