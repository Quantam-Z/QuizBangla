import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { SegmentedControl } from '../components/SegmentedControl';
import { BANGLADESH_DIVISIONS, EDUCATIONAL_LEVELS } from '../data/mockData';
import { useTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors, useResponsiveLayout } from '../theme/tokens';
import { DivisionName, EducationalLevel } from '../types/quizbangla';

type AuthMode = 'login' | 'register' | 'otp';

const RANDOM_NAMES = [
  'Sadia Afrin',
  'Tanvir Hasan',
  'Mehedi Hasan',
  'Nusrat Jahan',
  'Tariqul Islam',
  'Tasnim Tabassum',
];

const RANDOM_INSTITUTIONS = [
  'Notre Dame College, Dhaka',
  'Viqarunnisa Noon School & College',
  'Dhaka College',
  'Rajuk Uttara Model College',
  'Chattogram Collegiate School',
  'Sylhet Cadet College',
];

export function AuthScreen() {
  const { isTablet } = useResponsiveLayout();
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const themeMode = useAppStore((s) => s.themeMode);
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const loginDemo = useAppStore((s) => s.loginDemo);
  const loginWithInput = useAppStore((s) => s.loginWithInput);
  const registerStudent = useAppStore((s) => s.registerStudent);

  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);

  const [mode, setMode] = useState<AuthMode>('login');
  const [loginId, setLoginId] = useState('+880 1711-004821');
  const [password, setPassword] = useState('123456');

  const [fullName, setFullName] = useState('Sadia Afrin');
  const [mobile, setMobile] = useState('+880 1712-345678');
  const [email, setEmail] = useState('sadia.student@example.com');
  const [dob, setDob] = useState('2008-05-14');
  const [level, setLevel] = useState<EducationalLevel>('HSC (College)');
  const [institution, setInstitution] = useState('Viqarunnisa Noon School & College');
  const [division, setDivision] = useState<DivisionName>('Dhaka');
  const [district, setDistrict] = useState('Dhaka');
  const [parentConsent, setParentConsent] = useState(true);
  const [otpCode, setOtpCode] = useState('1234');

  const divisions = Object.keys(BANGLADESH_DIVISIONS) as DivisionName[];
  const districts = BANGLADESH_DIVISIONS[division];

  const fillRandomStudent = () => {
    const randName =
      RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
    const randInst =
      RANDOM_INSTITUTIONS[
        Math.floor(Math.random() * RANDOM_INSTITUTIONS.length)
      ];
    const randDiv = divisions[Math.floor(Math.random() * divisions.length)];
    const randDistList = BANGLADESH_DIVISIONS[randDiv];
    const randDist =
      randDistList[Math.floor(Math.random() * randDistList.length)];
    const randDigits = Math.floor(10000000 + Math.random() * 89999999);
    const randLevel =
      EDUCATIONAL_LEVELS[Math.floor(Math.random() * EDUCATIONAL_LEVELS.length)];

    setFullName(randName);
    setMobile(`+880 17${String(randDigits).slice(0, 2)}-${String(randDigits).slice(2, 8)}`);
    setEmail(`${randName.toLowerCase().replace(/\s+/g, '.')}@example.com`);
    setInstitution(randInst);
    setDivision(randDiv);
    setDistrict(randDist);
    setLevel(randLevel);
    setLoginId(`+880 17${String(randDigits).slice(0, 2)}-${String(randDigits).slice(2, 8)}`);
  };

  const handleLoginSubmit = () => {
    loginWithInput(loginId || 'Demo Student');
  };

  const handleQuickRandomEnter = () => {
    const randName =
      RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
    const randDiv = divisions[Math.floor(Math.random() * divisions.length)];
    const randDist = BANGLADESH_DIVISIONS[randDiv][0];
    registerStudent({
      fullName: randName,
      mobileNumber: `+880 17${Math.floor(10 + Math.random() * 89)}-${Math.floor(100000 + Math.random() * 899999)}`,
      division: randDiv,
      district: randDist,
      institution:
        RANDOM_INSTITUTIONS[
          Math.floor(Math.random() * RANDOM_INSTITUTIONS.length)
        ],
      xp: 1250 + Math.floor(Math.random() * 1800),
      level: 8 + Math.floor(Math.random() * 8),
    });
  };

  const handleVerifyOtp = () => {
    registerStudent({
      fullName: fullName.trim() || 'Bangla Learner',
      mobileNumber: mobile.trim() || '+880 1700-000000',
      email: email.trim() || undefined,
      dateOfBirth: dob,
      isMinor: true,
      parentalConsentVerified: parentConsent,
      educationalLevel: level,
      institution: institution.trim() || 'Bangladesh College',
      division,
      district,
      preferredLanguage: language,
    });
  };

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <View style={isTablet ? styles.tabletLayout : styles.mobileLayout}>
        <View
          style={[
            styles.heroCard,
            isTablet && styles.tabletHero,
            { backgroundColor: colors.skyHero, borderColor: colors.border },
          ]}
        >
          <View style={styles.heroTopBar}>
            <View style={styles.brandRow}>
              <Text style={[styles.brandName, { color: colors.textPrimary }]}>
                {t.appName}
              </Text>
              <Ionicons name="trophy" size={18} color={colors.gold} />
            </View>

            <View style={styles.topActions}>
              <Pressable
                onPress={() => setLanguage(language === 'en' ? 'bn' : 'en')}
                style={[
                  styles.smallBtn,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.smallBtnText, { color: colors.textPrimary }]}>
                  {language === 'en' ? 'বাংলা' : 'EN'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  setThemeMode(themeMode === 'light' ? 'dark' : 'light')
                }
                style={[
                  styles.smallIconBtn,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Ionicons
                  name={themeMode === 'light' ? 'moon-outline' : 'sunny-outline'}
                  size={16}
                  color={colors.textPrimary}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.heroCenter}>
            <View
              style={[
                styles.trophyCircle,
                { backgroundColor: colors.goldSoft },
              ]}
            >
              <Ionicons name="trophy" size={44} color={colors.gold} />
            </View>
            <Text style={[styles.heroHeadline, { color: colors.textPrimary }]}>
              {language === 'bn' ? 'খেলুন ও শিখুন' : 'Smart Play Wins'}
            </Text>
            <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
              {t.auth.welcomeSub}
            </Text>
          </View>

          <View style={styles.quickEnterRow}>
            <Pressable
              onPress={loginDemo}
              style={[styles.demoPillBtn, { backgroundColor: colors.textPrimary }]}
            >
              <Text style={[styles.demoPillText, { color: colors.surface }]}>
                {t.auth.continueDemo}
              </Text>
              <Ionicons name="arrow-forward" size={16} color={colors.surface} />
            </Pressable>

            <Pressable
              onPress={handleQuickRandomEnter}
              style={[
                styles.randomEnterBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Ionicons name="shuffle" size={16} color={colors.primary} />
              <Text style={[styles.randomEnterText, { color: colors.primary }]}>
                {language === 'bn' ? 'র‍্যান্ডম এন্ট্রি' : 'Random Login'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View
          style={[
            styles.authSheet,
            isTablet && styles.tabletSheet,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {mode !== 'otp' && (
            <View style={styles.modeTabs}>
              <SegmentedControl<'login' | 'register'>
                selectedValue={mode}
                onSelect={setMode}
                scrollable={false}
                options={[
                  { value: 'login', label: t.auth.loginTab },
                  { value: 'register', label: t.auth.registerTab },
                ]}
              />
            </View>
          )}

          {mode === 'otp' ? (
            <View style={styles.formBody}>
              <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
                {t.auth.otpTitle}
              </Text>
              <Text style={[styles.sheetSub, { color: colors.textSecondary }]}>
                {t.auth.otpSubtitle}
              </Text>
              <TextInput
                value={otpCode}
                onChangeText={setOtpCode}
                keyboardType="number-pad"
                maxLength={6}
                style={[
                  styles.input,
                  styles.otpInput,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.borderStrong,
                    color: colors.textPrimary,
                  },
                ]}
              />
              <Pressable
                onPress={handleVerifyOtp}
                style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.primaryBtnText, { color: colors.primaryText }]}>
                  {t.auth.verifyOtp}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setMode('register')}
                style={styles.textLinkBtn}
              >
                <Text style={[styles.textLink, { color: colors.textMuted }]}>
                  {language === 'bn' ? 'ফিরে যান' : 'Back to registration'}
                </Text>
              </Pressable>
            </View>
          ) : mode === 'login' ? (
            <View style={styles.formBody}>
              <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
                {language === 'bn' ? 'লগইন করুন' : 'Sign in to QuizBangla'}
              </Text>
              <Text style={[styles.sheetSub, { color: colors.textSecondary }]}>
                {language === 'bn'
                  ? 'যেকোনো মোবাইল নম্বর বা নাম দিয়ে প্রবেশ করুন'
                  : 'Enter any mobile number, email, or name to test immediately'}
              </Text>

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                {t.auth.mobileLabel} / Name
              </Text>
              <TextInput
                value={loginId}
                onChangeText={setLoginId}
                placeholder="+880 17XX-XXXXXX"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                {t.auth.passwordLabel}
              </Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="Any password"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
              />

              <Pressable
                onPress={handleLoginSubmit}
                style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.primaryBtnText, { color: colors.primaryText }]}>
                  {t.auth.loginBtn}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setMode('register')}
                style={[
                  styles.secondaryBtn,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.secondaryBtnText, { color: colors.textPrimary }]}>
                  {language === 'bn'
                    ? 'নতুন অ্যাকাউন্ট তৈরি করুন'
                    : 'Create New Student Account'}
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.formBody}>
              <View style={styles.regHeaderRow}>
                <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
                  {language === 'bn' ? 'শিক্ষার্থী নিবন্ধন' : 'Student Registration'}
                </Text>
                <Pressable
                  onPress={fillRandomStudent}
                  style={[
                    styles.fillRandomBtn,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <Ionicons name="sparkles" size={14} color={colors.primary} />
                  <Text style={[styles.fillRandomText, { color: colors.primary }]}>
                    {language === 'bn' ? 'র‍্যান্ডম তথ্য' : 'Randomize'}
                  </Text>
                </Pressable>
              </View>

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                {t.auth.fullNameLabel}
              </Text>
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                {t.auth.mobileLabel}
              </Text>
              <TextInput
                value={mobile}
                onChangeText={setMobile}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                {t.auth.institutionLabel}
              </Text>
              <TextInput
                value={institution}
                onChangeText={setInstitution}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                {t.auth.levelLabel}
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.chipRow}>
                  {EDUCATIONAL_LEVELS.map((lvl) => (
                    <Pressable
                      key={lvl}
                      onPress={() => setLevel(lvl)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor:
                            level === lvl
                              ? colors.primarySoft
                              : colors.surfaceSecondary,
                          borderColor:
                            level === lvl ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          {
                            color:
                              level === lvl ? colors.primary : colors.textPrimary,
                          },
                        ]}
                      >
                        {lvl}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                {t.auth.divisionLabel} · {district}
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.chipRow}>
                  {divisions.map((div) => (
                    <Pressable
                      key={div}
                      onPress={() => {
                        setDivision(div);
                        setDistrict(BANGLADESH_DIVISIONS[div][0]);
                      }}
                      style={[
                        styles.chip,
                        {
                          backgroundColor:
                            division === div
                              ? colors.primarySoft
                              : colors.surfaceSecondary,
                          borderColor:
                            division === div ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          {
                            color:
                              division === div
                                ? colors.primary
                                : colors.textPrimary,
                          },
                        ]}
                      >
                        {div}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>

              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.chipRow}>
                  {districts.map((dist) => (
                    <Pressable
                      key={dist}
                      onPress={() => setDistrict(dist)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor:
                            district === dist
                              ? colors.primarySoft
                              : colors.surfaceSecondary,
                          borderColor:
                            district === dist ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          {
                            color:
                              district === dist
                                ? colors.primary
                                : colors.textPrimary,
                          },
                        ]}
                      >
                        {dist}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>

              <View style={styles.consentRow}>
                <Text style={[styles.consentText, { color: colors.textSecondary }]}>
                  {t.auth.parentConsentCheck}
                </Text>
                <Switch
                  value={parentConsent}
                  onValueChange={setParentConsent}
                  trackColor={{ false: colors.borderStrong, true: colors.primary }}
                />
              </View>

              <View style={styles.regActions}>
                <Pressable
                  onPress={handleVerifyOtp}
                  style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
                >
                  <Text style={[styles.primaryBtnText, { color: colors.primaryText }]}>
                    {language === 'bn'
                      ? 'নিবন্ধন সম্পন্ন করুন'
                      : 'Register & Start'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setMode('otp')}
                  style={[
                    styles.secondaryBtn,
                    {
                      backgroundColor: colors.surfaceSecondary,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[styles.secondaryBtnText, { color: colors.textPrimary }]}
                  >
                    {t.auth.sendOtp}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  mobileLayout: {
    gap: 16,
  },
  tabletLayout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 20,
  },
  heroCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    gap: 18,
  },
  tabletHero: {
    flex: 1,
  },
  heroTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandName: {
    fontSize: 18,
    fontWeight: '800',
  },
  topActions: {
    flexDirection: 'row',
    gap: 8,
  },
  smallBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
  },
  smallBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  smallIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroCenter: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  trophyCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroHeadline: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
  heroSub: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    maxWidth: 340,
  },
  quickEnterRow: {
    flexDirection: 'row',
    gap: 10,
  },
  demoPillBtn: {
    flex: 1.3,
    minHeight: 46,
    borderRadius: 23,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },
  demoPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  randomEnterBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 23,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  randomEnterText: {
    fontSize: 13,
    fontWeight: '700',
  },
  authSheet: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  tabletSheet: {
    flex: 1.1,
  },
  modeTabs: {
    marginBottom: 2,
  },
  formBody: {
    gap: 10,
  },
  regHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  fillRandomBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  fillRandomText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sheetTitle: {
    fontSize: 19,
    fontWeight: '800',
  },
  sheetSub: {
    fontSize: 13,
    lineHeight: 18,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  input: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  otpInput: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 8,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 9,
    borderWidth: 1,
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 4,
  },
  consentText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  regActions: {
    gap: 8,
    marginTop: 4,
  },
  primaryBtn: {
    minHeight: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  textLinkBtn: {
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textLink: {
    fontSize: 13,
    fontWeight: '600',
  },
});
