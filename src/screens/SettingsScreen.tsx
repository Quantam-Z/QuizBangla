import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { SegmentedControl } from '../components/SegmentedControl';
import { useTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors } from '../theme/tokens';
import { Language, ThemeMode } from '../types/quizbangla';

export function SettingsScreen() {
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const themeMode = useAppStore((s) => s.themeMode);
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const lowDataMode = useAppStore((s) => s.lowDataMode);
  const toggleLowDataMode = useAppStore((s) => s.toggleLowDataMode);
  const user = useAppStore((s) => s.user);
  const updatePrivacy = useAppStore((s) => s.updatePrivacy);
  const logout = useAppStore((s) => s.logout);
  const deleteAccount = useAppStore((s) => s.deleteAccount);

  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <ScreenContainer edges={['bottom']}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          {t.settings.language}
        </Text>
        <SegmentedControl<Language>
          selectedValue={language}
          onSelect={setLanguage}
          scrollable={false}
          options={[
            { value: 'en', label: 'English' },
            { value: 'bn', label: 'বাংলা' },
          ]}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          {t.settings.appearance}
        </Text>
        <SegmentedControl<ThemeMode>
          selectedValue={themeMode}
          onSelect={setThemeMode}
          scrollable={false}
          options={[
            { value: 'light', label: t.settings.lightMode },
            { value: 'dark', label: t.settings.darkMode },
          ]}
        />
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
              {t.settings.lowDataMode}
            </Text>
            <Text style={[styles.rowSub, { color: colors.textMuted }]}>
              {t.settings.lowDataDesc}
            </Text>
          </View>
          <Switch
            value={lowDataMode}
            onValueChange={toggleLowDataMode}
            trackColor={{ false: colors.borderStrong, true: colors.primary }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          {t.settings.privacyTitle}
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <PrivacyRow
            label={t.settings.showInstitution}
            value={user.privacy.showInstitution}
            onChange={(v) => updatePrivacy({ showInstitution: v })}
            colors={colors}
          />
          <PrivacyRow
            label={t.settings.showDistrict}
            value={user.privacy.showDistrict}
            onChange={(v) => updatePrivacy({ showDistrict: v })}
            colors={colors}
          />
          <PrivacyRow
            label={t.settings.showHistory}
            value={user.privacy.showHistory}
            onChange={(v) => updatePrivacy({ showHistory: v })}
            colors={colors}
          />
          <PrivacyRow
            label={t.settings.showAchievements}
            value={user.privacy.showAchievements}
            onChange={(v) => updatePrivacy({ showAchievements: v })}
            colors={colors}
            isLast
          />
        </View>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.infoHeader}>
          <Ionicons name="shield-checkmark-outline" size={18} color={colors.primary} />
          <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
            {t.settings.parentalConsent}
          </Text>
        </View>
        <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
          {t.settings.parentalVerified}
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
          {t.settings.helpTitle}
        </Text>
        <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
          {language === 'bn'
            ? 'কুইজ সংক্রান্ত সহায়তা বা ইনস্টিটিউশন ভেরিফিকেশনের জন্য support@quizbangla.example ঠিকানায় যোগাযোগ করুন।'
            : 'For competition disputes, winner verification, or school onboarding, contact support@quizbangla.example.'}
        </Text>
      </View>

      <View style={styles.actionsWrap}>
        <Pressable
          onPress={logout}
          style={[
            styles.outlineBtn,
            { backgroundColor: colors.surface, borderColor: colors.borderStrong },
          ]}
        >
          <Text style={[styles.outlineBtnText, { color: colors.textPrimary }]}>
            {t.settings.switchAccount}
          </Text>
        </Pressable>

        {!confirmDelete ? (
          <Pressable
            onPress={() => setConfirmDelete(true)}
            style={[
              styles.outlineBtn,
              { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
            ]}
          >
            <Text style={[styles.outlineBtnText, { color: colors.danger }]}>
              {t.settings.deleteAccount}
            </Text>
          </Pressable>
        ) : (
          <View style={styles.confirmRow}>
            <Pressable
              onPress={() => setConfirmDelete(false)}
              style={[
                styles.halfBtn,
                { backgroundColor: colors.surfaceSecondary },
              ]}
            >
              <Text style={[styles.outlineBtnText, { color: colors.textPrimary }]}>
                {t.quiz.cancel}
              </Text>
            </Pressable>
            <Pressable
              onPress={deleteAccount}
              style={[styles.halfBtn, { backgroundColor: colors.danger }]}
            >
              <Text style={[styles.outlineBtnText, { color: '#FFFFFF' }]}>
                Confirm Delete
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

function PrivacyRow({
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
        styles.switchRow,
        !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <Text style={[styles.privacyLabel, { color: colors.textPrimary }]}>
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
  section: {
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 6,
    marginBottom: 14,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 50,
    gap: 12,
  },
  switchText: {
    flex: 1,
    gap: 2,
  },
  privacyLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: 13,
    lineHeight: 18,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionsWrap: {
    gap: 10,
    marginTop: 6,
  },
  outlineBtn: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  outlineBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  confirmRow: {
    flexDirection: 'row',
    gap: 10,
  },
  halfBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
