import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CertificateModal } from '../components/CertificateModal';
import { ScreenContainer } from '../components/ScreenContainer';
import { useTranslations } from '../i18n/translations';
import { RootStackParamList } from '../navigation/types';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors } from '../theme/tokens';
import { DigitalCertificate } from '../types/quizbangla';

export function ProfileScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const user = useAppStore((s) => s.user);
  const badges = useAppStore((s) => s.badges);
  const certificates = useAppStore((s) => s.certificates);
  const resultsHistory = useAppStore((s) => s.resultsHistory);
  const notifications = useAppStore((s) => s.notifications);

  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);

  const [selectedCert, setSelectedCert] = useState<DigitalCertificate | null>(
    null
  );

  const unreadCount = notifications.filter((n) => !n.read).length;
  const displayName = language === 'bn' ? user.fullNameBn : user.fullName;
  const initials = user.fullName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
          {t.profile.title}
        </Text>
        <View style={styles.headerBtns}>
          <Pressable
            onPress={() => nav.navigate('Notifications')}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons
              name="notifications-outline"
              size={20}
              color={colors.textPrimary}
            />
            {unreadCount > 0 && (
              <View style={[styles.badgeDot, { backgroundColor: colors.danger }]}>
                <Text style={styles.badgeDotText}>{unreadCount}</Text>
              </View>
            )}
          </Pressable>
          <Pressable
            onPress={() => nav.navigate('Settings')}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons
              name="settings-outline"
              size={20}
              color={colors.textPrimary}
            />
          </Pressable>
        </View>
      </View>

      <View
        style={[
          styles.identityCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.avatarText, { color: colors.primary }]}>
            {initials}
          </Text>
        </View>
        <View style={styles.identityText}>
          <Text style={[styles.name, { color: colors.textPrimary }]}>
            {displayName}
          </Text>
          <Text style={[styles.subInfo, { color: colors.textSecondary }]}>
            {user.educationalLevel}
            {user.privacy.showInstitution ? ` · ${user.institution}` : ''}
          </Text>
          {user.privacy.showDistrict && (
            <Text style={[styles.subInfo, { color: colors.textMuted }]}>
              {user.district}, {user.division} Division · {user.mobileNumber}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.statsGrid}>
        <StatBox
          label="XP"
          value={user.xp.toLocaleString()}
          colors={colors}
        />
        <StatBox
          label={t.profile.competitions}
          value={String(user.totalCompetitions)}
          colors={colors}
        />
        <StatBox
          label={t.profile.wins}
          value={String(user.totalWins)}
          colors={colors}
        />
        <StatBox
          label={t.profile.accuracy}
          value={`${user.averageAccuracy}%`}
          colors={colors}
        />
      </View>

      <View
        style={[
          styles.institutionBanner,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Ionicons name="school-outline" size={22} color={colors.primary} />
        <View style={styles.instTextWrap}>
          <Text style={[styles.instTitle, { color: colors.textPrimary }]}>
            {t.profile.institutionChallenge}: #{user.institutionRank} in{' '}
            {user.institution}
          </Text>
          <Text style={[styles.instSub, { color: colors.textMuted }]}>
            Verified Institutional Account · {user.division} Division
          </Text>
        </View>
      </View>

      {user.privacy.showAchievements && (
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              {t.profile.badges} ({badges.filter((b) => b.unlocked).length}/
              {badges.length})
            </Text>
            <Pressable onPress={() => nav.navigate('Achievements')}>
              <Text style={[styles.linkText, { color: colors.primary }]}>
                {t.profile.viewAllBadges}
              </Text>
            </Pressable>
          </View>

          <View style={styles.badgeList}>
            {badges.slice(0, 3).map((b) => (
              <View
                key={b.id}
                style={[
                  styles.listRowCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Ionicons
                  name={b.iconName as keyof typeof Ionicons.glyphMap}
                  size={20}
                  color={b.unlocked ? colors.gold : colors.textMuted}
                />
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                    {language === 'bn' ? b.titleBn : b.title}
                  </Text>
                  <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                    {b.progressText}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          {t.profile.certificates} ({certificates.length})
        </Text>

        {certificates.map((cert) => (
          <Pressable
            key={cert.id}
            onPress={() => setSelectedCert(cert)}
            style={[
              styles.listRowCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons name="ribbon-outline" size={20} color={colors.primary} />
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                {language === 'bn' ? cert.competitionTitleBn : cert.competitionTitle}
              </Text>
              <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                {cert.rankText} · {cert.scoreText} · {cert.issuedDate}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        ))}
      </View>

      {user.privacy.showHistory && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t.profile.history}
          </Text>

          {resultsHistory.length === 0 ? (
            <Text style={[styles.rowSub, { color: colors.textMuted }]}>
              {t.profile.noHistory}
            </Text>
          ) : (
            resultsHistory.map((res) => (
              <Pressable
                key={res.id}
                onPress={() => nav.navigate('Results', { result: res })}
                style={[
                  styles.listRowCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                    {language === 'bn'
                      ? res.competitionTitleBn
                      : res.competitionTitle}
                  </Text>
                  <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                    {res.completedAt} · Score {res.totalScore}/{res.maxScore} (
                    {res.accuracyPercent}%) · Rank #{res.rank}
                  </Text>
                </View>
                <Text style={[styles.xpDelta, { color: colors.primary }]}>
                  +{res.xpEarned} XP
                </Text>
              </Pressable>
            ))
          )}
        </View>
      )}

      <CertificateModal
        visible={selectedCert !== null}
        certificate={selectedCert}
        studentName={displayName}
        institution={user.institution}
        onClose={() => setSelectedCert(null)}
      />
    </ScreenContainer>
  );
}

function StatBox({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof getThemeColors>;
}) {
  return (
    <View
      style={[
        styles.statCard,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.statVal, { color: colors.textPrimary }]}>{value}</Text>
      <Text style={[styles.statLbl, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
  },
  headerBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeDotText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  identityCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '800',
  },
  identityText: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
  },
  subInfo: {
    fontSize: 13,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    minWidth: '22%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
    gap: 2,
  },
  statVal: {
    fontSize: 17,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statLbl: {
    fontSize: 11,
    fontWeight: '600',
  },
  institutionBanner: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 22,
  },
  instTextWrap: {
    flex: 1,
    gap: 2,
  },
  instTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  instSub: {
    fontSize: 12,
  },
  section: {
    gap: 10,
    marginBottom: 22,
  },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
  },
  badgeList: {
    gap: 8,
  },
  listRowCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  xpDelta: {
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
