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
import { getThemeColors, useResponsiveLayout } from '../theme/tokens';
import { DigitalCertificate } from '../types/quizbangla';

export function ProfileScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { contentMaxWidth, horizontalPadding } = useResponsiveLayout();
  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const user = useAppStore((s) => s.user);
  const badges = useAppStore((s) => s.badges);
  const certificates = useAppStore((s) => s.certificates);
  const resultsHistory = useAppStore((s) => s.resultsHistory);

  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);

  const [selectedCert, setSelectedCert] = useState<DigitalCertificate | null>(
    null
  );

  const displayName = language === 'bn' ? user.fullNameBn : user.fullName;
  const initials = user.fullName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const badgeColors = ['#2563EB', '#16A34A', '#D97706', '#7C3AED', '#DC2626'];

  return (
    <ScreenContainer noPadding edges={['top']} topBgColor={colors.navy}>
      <View style={[styles.navyHeader, { backgroundColor: colors.navy }]}>
        <View
          style={[
            styles.headerInner,
            { maxWidth: contentMaxWidth, paddingHorizontal: horizontalPadding },
          ]}
        >
          <View style={styles.topActionRow}>
            <Pressable
              onPress={() => nav.navigate('Notifications')}
              style={styles.headerIconBtn}
            >
              <Ionicons name="notifications-outline" size={20} color="#FFFFFF" />
            </Pressable>
            <Pressable
              onPress={() => nav.navigate('Settings')}
              style={styles.headerIconBtn}
            >
              <Ionicons name="settings-outline" size={20} color="#FFFFFF" />
            </Pressable>
          </View>

          <View style={styles.avatarCenter}>
            <View style={styles.avatarRing}>
              <Text style={[styles.avatarInit, { color: colors.navy }]}>
                {initials}
              </Text>
            </View>
            <Text style={styles.studentName}>{displayName}</Text>
            <Text style={styles.studentSub}>
              {user.educationalLevel}
              {user.privacy.showDistrict ? ` · ${user.district}` : ''}
            </Text>
          </View>
        </View>
      </View>

      <View
        style={[
          styles.bodyWrap,
          { maxWidth: contentMaxWidth, paddingHorizontal: horizontalPadding },
        ]}
      >
        <View
          style={[
            styles.statsCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.statCol}>
            <Text style={[styles.statVal, { color: colors.textPrimary }]}>
              {user.xp.toLocaleString()}
            </Text>
            <Text style={[styles.statLbl, { color: colors.textMuted }]}>XP</Text>
          </View>
          <View style={[styles.vDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statCol}>
            <Text style={[styles.statVal, { color: colors.textPrimary }]}>
              {user.totalCompetitions}
            </Text>
            <Text style={[styles.statLbl, { color: colors.textMuted }]}>
              {t.profile.competitions}
            </Text>
          </View>
          <View style={[styles.vDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statCol}>
            <Text style={[styles.statVal, { color: colors.textPrimary }]}>
              {user.totalWins}
            </Text>
            <Text style={[styles.statLbl, { color: colors.textMuted }]}>
              {t.profile.wins}
            </Text>
          </View>
        </View>

        {user.privacy.showAchievements && (
          <View style={styles.achSection}>
            <View style={styles.achHeader}>
              <Text style={[styles.achTitle, { color: colors.textPrimary }]}>
                {language === 'bn' ? 'আমার অর্জন' : 'My Achievements'}
              </Text>
              <Pressable onPress={() => nav.navigate('Achievements')}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>
                  {t.home.seeAll} →
                </Text>
              </Pressable>
            </View>

            <View style={styles.medalsRow}>
              {badges.concat(badges.slice(0, 1)).slice(0, 5).map((b, idx) => (
                <Pressable
                  key={`${b.id}_${idx}`}
                  onPress={() => nav.navigate('Achievements')}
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
        )}

        <View
          style={[
            styles.menuCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <MenuRow
            icon="ribbon-outline"
            label={`${t.profile.certificates} (${certificates.length})`}
            onPress={() => {
              if (certificates[0]) setSelectedCert(certificates[0]);
              else nav.navigate('Achievements');
            }}
            colors={colors}
          />
          <MenuRow
            icon="gift-outline"
            label={language === 'bn' ? 'পুরস্কারের ইতিহাস' : 'Reward History'}
            onPress={() => nav.navigate('Achievements')}
            colors={colors}
          />
          <MenuRow
            icon="time-outline"
            label={`${t.profile.history} (${resultsHistory.length})`}
            onPress={() => {
              if (resultsHistory[0]) {
                nav.navigate('Results', { result: resultsHistory[0] });
              }
            }}
            colors={colors}
          />
          <MenuRow
            icon="settings-outline"
            label={t.profile.settings}
            onPress={() => nav.navigate('Settings')}
            colors={colors}
          />
          <MenuRow
            icon="help-circle-outline"
            label={t.settings.helpTitle}
            onPress={() => nav.navigate('Settings')}
            colors={colors}
            isLast
          />
        </View>
      </View>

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

function MenuRow({
  icon,
  label,
  onPress,
  colors,
  isLast,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  colors: ReturnType<typeof getThemeColors>;
  isLast?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.menuRow,
        !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
        { opacity: pressed ? 0.75 : 1 },
      ]}
    >
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>
        {label}
      </Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  navyHeader: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingTop: 12,
    paddingBottom: 34,
  },
  headerInner: {
    width: '100%',
    alignSelf: 'center',
  },
  topActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarCenter: {
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  avatarRing: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#DBEAFE',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInit: {
    fontSize: 24,
    fontWeight: '800',
  },
  studentName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  studentSub: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 13,
  },
  bodyWrap: {
    width: '100%',
    alignSelf: 'center',
    marginTop: -20,
    gap: 16,
  },
  statsCard: {
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statVal: {
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statLbl: {
    fontSize: 12,
    fontWeight: '600',
  },
  vDivider: {
    width: 1,
    height: 32,
  },
  achSection: {
    gap: 10,
  },
  achHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  achTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '700',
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
  menuCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  menuRow: {
    minHeight: 54,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
});
