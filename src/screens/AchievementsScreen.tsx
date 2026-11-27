import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CertificateModal } from '../components/CertificateModal';
import { ScreenContainer } from '../components/ScreenContainer';
import { useTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors } from '../theme/tokens';
import { DigitalCertificate } from '../types/quizbangla';

export function AchievementsScreen() {
  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const user = useAppStore((s) => s.user);
  const badges = useAppStore((s) => s.badges);
  const certificates = useAppStore((s) => s.certificates);

  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);
  const [activeCert, setActiveCert] = useState<DigitalCertificate | null>(null);

  return (
    <ScreenContainer edges={['bottom']}>
      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
        {t.profile.badges}
      </Text>

      <View style={styles.list}>
        {badges.map((b) => (
          <View
            key={b.id}
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: b.unlocked ? 1 : 0.72,
              },
            ]}
          >
            <View
              style={[
                styles.iconWrap,
                {
                  backgroundColor: b.unlocked
                    ? colors.goldSoft
                    : colors.surfaceSecondary,
                },
              ]}
            >
              <Ionicons
                name={b.iconName as keyof typeof Ionicons.glyphMap}
                size={22}
                color={b.unlocked ? colors.gold : colors.textMuted}
              />
            </View>
            <View style={styles.content}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                {language === 'bn' ? b.titleBn : b.title}
              </Text>
              <Text style={[styles.desc, { color: colors.textSecondary }]}>
                {language === 'bn' ? b.descriptionBn : b.description}
              </Text>
              <Text style={[styles.meta, { color: colors.textMuted }]}>
                {b.category} · {b.progressText}
                {b.unlockedAt ? ` · Unlocked ${b.unlockedAt}` : ''}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <Text
        style={[
          styles.sectionTitle,
          { color: colors.textPrimary, marginTop: 24 },
        ]}
      >
        {t.profile.certificates}
      </Text>

      <View style={styles.list}>
        {certificates.map((cert) => (
          <Pressable
            key={cert.id}
            onPress={() => setActiveCert(cert)}
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons name="ribbon-outline" size={22} color={colors.primary} />
            </View>
            <View style={styles.content}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                {language === 'bn' ? cert.titleBn : cert.title}
              </Text>
              <Text style={[styles.desc, { color: colors.textSecondary }]}>
                {language === 'bn'
                  ? cert.competitionTitleBn
                  : cert.competitionTitle}
              </Text>
              <Text style={[styles.meta, { color: colors.primary }]}>
                {cert.rankText} · {cert.scoreText} · ID: {cert.verificationCode}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      <CertificateModal
        visible={activeCert !== null}
        certificate={activeCert}
        studentName={language === 'bn' ? user.fullNameBn : user.fullName}
        institution={user.institution}
        onClose={() => setActiveCert(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  list: {
    gap: 10,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  desc: {
    fontSize: 13,
    lineHeight: 18,
  },
  meta: {
    fontSize: 12,
    fontWeight: '600',
  },
});
