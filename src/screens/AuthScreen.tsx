import React, { useState } from 'react';
import {
  Image,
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
import { BANGLADESH_DIVISIONS, EDUCATIONAL_LEVELS } from '../data/mockData';
import { useTranslations } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors, useResponsiveLayout } from '../theme/tokens';
import { DivisionName, EducationalLevel } from '../types/quizbangla';

const MEMORIAL_IMG = require('../assets/images/splash_bangladesh_memorial_1795806750742.jpg');
const STUDENT_HERO_IMG = require('../assets/images/login_student_hero_1795806750789.jpg');

type AuthMode = 'login' | 'register';

const RANDOM_NAMES = [
  'Rakib Hossain',
  'Sadia Afrin',
  'Tanvir Hasan',
  'Nusrat Jahan',
  'Mehedi Hasan',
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

  const [showSplashPreview, setShowSplashPreview] = useState(false);
  const [mode, setMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [loginId, setLoginId] = useState('+880 1711-004821');
  const [password, setPassword] = useState('123456');

  const [fullName, setFullName] = useState('Rakib Hossain');
  const [mobile, setMobile] = useState('+880 1712-345678');
  const [email, setEmail] = useState('rakib.student@example.com');
  const [dob, setDob] = useState('2008-05-14');
  const [level, setLevel] = useState<EducationalLevel>('HSC (College)');
  const [institution, setInstitution] = useState('Dhaka College');
  const [division, setDivision] = useState<DivisionName>('Dhaka');
  const [district, setDistrict] = useState('Dhaka');
  const [parentConsent, setParentConsent] = useState(true);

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

    const formattedPhone = `+880 17${String(randDigits).slice(0, 2)}-${String(
      randDigits
    ).slice(2, 8)}`;
    setFullName(randName);
    setMobile(formattedPhone);
    setEmail(`${randName.toLowerCase().replace(/\s+/g, '.')}@example.com`);
    setInstitution(randInst);
    setDivision(randDiv);
    setDistrict(randDist);
    setLevel(randLevel);
    setLoginId(formattedPhone);
  };

  const handleLoginSubmit = () => {
    loginWithInput(loginId || 'Rakib Hossain');
  };

  const handleQuickRandomLogin = () => {
    const randName =
      RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
    const randDiv = divisions[Math.floor(Math.random() * divisions.length)];
    const randDist = BANGLADESH_DIVISIONS[randDiv][0];
    registerStudent({
      fullName: randName,
      mobileNumber: `+880 17${Math.floor(10 + Math.random() * 89)}-${Math.floor(
        100000 + Math.random() * 899999
      )}`,
      division: randDiv,
      district: randDist,
      institution:
        RANDOM_INSTITUTIONS[
          Math.floor(Math.random() * RANDOM_INSTITUTIONS.length)
        ],
      xp: 2450,
      level: 12,
    });
  };

  const handleRegisterSubmit = () => {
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
      xp: 450,
      level: 3,
    });
  };

  if (showSplashPreview && !isTablet) {
    return (
      <ScreenContainer scrollable={false} noPadding edges={['top', 'bottom']} topBgColor={colors.navy}>
        <View style={[styles.splashFull, { backgroundColor: colors.navy }]}>
          <Image
            source={MEMORIAL_IMG}
            resizeMode="cover"
            style={styles.splashBgImg}
          />
          <View style={styles.splashOverlay}>
            <View style={styles.splashTopBrand}>
              <View style={[styles.capBadge, { backgroundColor: 'rgba(255,255,255,0.16)' }]}>
                <Ionicons name="school" size={34} color={colors.goldCta} />
              </View>
              <Text style={styles.splashTitle}>{t.appName}</Text>
              <Text style={styles.splashTagline}>{t.tagline}</Text>
            </View>

            <View style={styles.splashBottomActions}>
              <Pressable
                onPress={() => setShowSplashPreview(false)}
                style={[styles.goldPillBtn, { backgroundColor: colors.goldCta }]}
              >
                <Text style={[styles.goldPillText, { color: colors.goldCtaText }]}>
                  {language === 'bn' ? 'শুরু করুন' : 'Get Started'} →
                </Text>
              </Pressable>
              <Text style={styles.splashFooterNote}>
                A Quiz Platform for Bangladesh&apos;s Learners
              </Text>
            </View>
          </View>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <View style={isTablet ? styles.tabletRow : styles.mobileCol}>
        {isTablet && (
          <View style={[styles.splashCard, { backgroundColor: colors.navy }]}>
            <Image
              source={MEMORIAL_IMG}
              resizeMode="cover"
              style={styles.splashCardImg}
            />
            <View style={styles.splashCardOverlay}>
              <View style={styles.splashTopBrand}>
                <View style={[styles.capBadge, { backgroundColor: 'rgba(255,255,255,0.16)' }]}>
                  <Ionicons name="school" size={34} color={colors.goldCta} />
                </View>
                <Text style={styles.splashTitle}>{t.appName}</Text>
                <Text style={styles.splashTagline}>{t.tagline}</Text>
              </View>

              <View style={styles.splashBottomActions}>
                <Pressable
                  onPress={loginDemo}
                  style={[styles.goldPillBtn, { backgroundColor: colors.goldCta }]}
                >
                  <Text style={[styles.goldPillText, { color: colors.goldCtaText }]}>
                    {language === 'bn' ? 'ডেমো প্রবেশ' : 'Get Started'} →
                  </Text>
                </Pressable>
                <Text style={styles.splashFooterNote}>
                  A Quiz Platform for Bangladesh&apos;s Learners
                </Text>
              </View>
            </View>
          </View>
        )}

        <View
          style={[
            styles.authCard,
            isTablet && styles.tabletAuthCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.authHeroWrap}>
            <Image
              source={STUDENT_HERO_IMG}
              resizeMode="cover"
              style={styles.studentHeroImg}
            />
            <View style={styles.authFloatingControls}>
              {!isTablet && (
                <Pressable
                  onPress={() => setShowSplashPreview(true)}
                  style={[styles.miniPillBtn, { backgroundColor: colors.navy }]}
                >
                  <Ionicons name="school" size={14} color={colors.goldCta} />
                  <Text style={styles.miniPillBtnWhite}>{t.appName}</Text>
                </Pressable>
              )}
              <View style={styles.rightMiniRow}>
                <Pressable
                  onPress={() => setLanguage(language === 'en' ? 'bn' : 'en')}
                  style={[
                    styles.miniPillBtn,
                    { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
                  ]}
                >
                  <Text style={[styles.miniPillText, { color: colors.textPrimary }]}>
                    {language === 'en' ? 'বাংলা' : 'EN'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    setThemeMode(themeMode === 'light' ? 'dark' : 'light')
                  }
                  style={[
                    styles.miniIconBtn,
                    { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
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
          </View>

          <View style={styles.authBody}>
            <Text style={[styles.welcomeTitle, { color: colors.textPrimary }]}>
              {mode === 'login'
                ? language === 'bn'
                  ? 'স্বাগতম!'
                  : 'Welcome Back!'
                : language === 'bn'
                  ? 'অ্যাকাউন্ট তৈরি করুন'
                  : 'Create Account'}
            </Text>
            <Text style={[styles.welcomeSub, { color: colors.textSecondary }]}>
              {mode === 'login'
                ? language === 'bn'
                  ? 'আপনার শিক্ষার যাত্রা শুরু করতে লগইন করুন'
                  : 'Sign in to continue your journey'
                : language === 'bn'
                  ? 'র‍্যান্ডম বা আপনার নিজস্ব তথ্য দিয়ে নিবন্ধন করুন'
                  : 'Register with your details or random sample data'}
            </Text>

            <View
              style={[
                styles.pillTabsTrack,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: colors.border,
                },
              ]}
            >
              <Pressable
                onPress={() => setMode('login')}
                style={[
                  styles.pillTab,
                  mode === 'login' && { backgroundColor: colors.navy },
                ]}
              >
                <Text
                  style={[
                    styles.pillTabText,
                    {
                      color:
                        mode === 'login' ? '#FFFFFF' : colors.textSecondary,
                    },
                  ]}
                >
                  {t.auth.loginTab}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setMode('register')}
                style={[
                  styles.pillTab,
                  mode === 'register' && { backgroundColor: colors.navy },
                ]}
              >
                <Text
                  style={[
                    styles.pillTabText,
                    {
                      color:
                        mode === 'register' ? '#FFFFFF' : colors.textSecondary,
                    },
                  ]}
                >
                  {t.auth.registerTab}
                </Text>
              </Pressable>
            </View>

            {mode === 'login' ? (
              <View style={styles.formFields}>
                <View
                  style={[
                    styles.inputRow,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="call-outline"
                    size={18}
                    color={colors.textMuted}
                  />
                  <TextInput
                    value={loginId}
                    onChangeText={setLoginId}
                    placeholder={t.auth.mobileLabel}
                    placeholderTextColor={colors.textMuted}
                    style={[styles.inputInner, { color: colors.textPrimary }]}
                  />
                </View>

                <View
                  style={[
                    styles.inputRow,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color={colors.textMuted}
                  />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    placeholder={t.auth.passwordLabel}
                    placeholderTextColor={colors.textMuted}
                    style={[styles.inputInner, { color: colors.textPrimary }]}
                  />
                  <Pressable onPress={() => setShowPassword((v) => !v)}>
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color={colors.textMuted}
                    />
                  </Pressable>
                </View>

                <Pressable
                  onPress={handleLoginSubmit}
                  style={[styles.navySubmitBtn, { backgroundColor: colors.navy }]}
                >
                  <Text style={styles.navySubmitText}>{t.auth.loginTab}</Text>
                </Pressable>

                <View style={styles.dividerRow}>
                  <View
                    style={[styles.divLine, { backgroundColor: colors.border }]}
                  />
                  <Text style={[styles.divLabel, { color: colors.textMuted }]}>
                    {language === 'bn' ? 'অথবা' : 'or continue with'}
                  </Text>
                  <View
                    style={[styles.divLine, { backgroundColor: colors.border }]}
                  />
                </View>

                <View style={styles.socialRow}>
                  <Pressable
                    onPress={loginDemo}
                    style={[
                      styles.socialBtn,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="logo-google"
                      size={18}
                      color="#EA4335"
                    />
                    <Text style={[styles.socialText, { color: colors.textPrimary }]}>
                      Google
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleQuickRandomLogin}
                    style={[
                      styles.socialBtn,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="shuffle"
                      size={18}
                      color={colors.primary}
                    />
                    <Text style={[styles.socialText, { color: colors.textPrimary }]}>
                      {language === 'bn' ? 'র‍্যান্ডম' : 'Random'}
                    </Text>
                  </Pressable>
                </View>

                <Pressable
                  onPress={() => setMode('register')}
                  style={styles.bottomSwitch}
                >
                  <Text style={[styles.bottomSwitchText, { color: colors.textMuted }]}>
                    {language === 'bn' ? 'অ্যাকাউন্ট নেই?' : "Don't have an account?"}{' '}
                    <Text style={{ color: colors.primary, fontWeight: '700' }}>
                      {language === 'bn' ? 'নিবন্ধন করুন' : 'Sign Up'}
                    </Text>
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.formFields}>
                <View style={styles.regTopBar}>
                  <Text style={[styles.regHint, { color: colors.textMuted }]}>
                    {language === 'bn'
                      ? 'যেকোনো তথ্য ব্যবহার করুন'
                      : 'Fill manually or generate sample data'}
                  </Text>
                  <Pressable
                    onPress={fillRandomStudent}
                    style={[
                      styles.randomizeChip,
                      { backgroundColor: colors.primarySoft },
                    ]}
                  >
                    <Ionicons name="sparkles" size={14} color={colors.primary} />
                    <Text
                      style={[styles.randomizeText, { color: colors.primary }]}
                    >
                      {language === 'bn' ? 'র‍্যান্ডম তথ্য' : 'Randomize'}
                    </Text>
                  </Pressable>
                </View>

                <View
                  style={[
                    styles.inputRow,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color={colors.textMuted}
                  />
                  <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder={t.auth.fullNameLabel}
                    placeholderTextColor={colors.textMuted}
                    style={[styles.inputInner, { color: colors.textPrimary }]}
                  />
                </View>

                <View
                  style={[
                    styles.inputRow,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="call-outline"
                    size={18}
                    color={colors.textMuted}
                  />
                  <TextInput
                    value={mobile}
                    onChangeText={setMobile}
                    placeholder={t.auth.mobileLabel}
                    placeholderTextColor={colors.textMuted}
                    style={[styles.inputInner, { color: colors.textPrimary }]}
                  />
                </View>

                <View
                  style={[
                    styles.inputRow,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="school-outline"
                    size={18}
                    color={colors.textMuted}
                  />
                  <TextInput
                    value={institution}
                    onChangeText={setInstitution}
                    placeholder={t.auth.institutionLabel}
                    placeholderTextColor={colors.textMuted}
                    style={[styles.inputInner, { color: colors.textPrimary }]}
                  />
                </View>

                <Text style={[styles.smallLabel, { color: colors.textSecondary }]}>
                  {t.auth.levelLabel} · {division} ({district})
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
                                ? colors.navy
                                : colors.surfaceSecondary,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            {
                              color:
                                level === lvl ? '#FFFFFF' : colors.textPrimary,
                            },
                          ]}
                        >
                          {lvl}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </ScrollView>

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
                                ? colors.navy
                                : colors.surfaceSecondary,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            {
                              color:
                                division === div
                                  ? '#FFFFFF'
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
                            borderWidth: 1,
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
                  <Text
                    style={[styles.consentText, { color: colors.textSecondary }]}
                  >
                    {t.auth.parentConsentCheck}
                  </Text>
                  <Switch
                    value={parentConsent}
                    onValueChange={setParentConsent}
                    trackColor={{
                      false: colors.borderStrong,
                      true: colors.navy,
                    }}
                  />
                </View>

                <Pressable
                  onPress={handleRegisterSubmit}
                  style={[styles.navySubmitBtn, { backgroundColor: colors.navy }]}
                >
                  <Text style={styles.navySubmitText}>
                    {language === 'bn'
                      ? 'নিবন্ধন ও প্রবেশ করুন'
                      : 'Register & Continue'}
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  mobileCol: {
    gap: 16,
  },
  tabletRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 20,
  },
  splashFull: {
    flex: 1,
    position: 'relative',
  },
  splashBgImg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  splashCard: {
    flex: 0.92,
    borderRadius: 28,
    overflow: 'hidden',
    position: 'relative',
    minHeight: 620,
  },
  splashCardImg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  splashOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 36, 99, 0.36)',
    justifyContent: 'space-between',
    padding: 28,
  },
  splashCardOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 36, 99, 0.34)',
    justifyContent: 'space-between',
    padding: 28,
  },
  splashTopBrand: {
    alignItems: 'center',
    marginTop: 24,
    gap: 8,
  },
  capBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  splashTitle: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
  },
  splashTagline: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 15,
    fontWeight: '600',
  },
  splashBottomActions: {
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  goldPillBtn: {
    width: '100%',
    maxWidth: 280,
    minHeight: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goldPillText: {
    fontSize: 16,
    fontWeight: '800',
  },
  splashFooterNote: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  authCard: {
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
  },
  tabletAuthCard: {
    flex: 1.08,
  },
  authHeroWrap: {
    height: 185,
    position: 'relative',
    backgroundColor: '#E8F2FF',
  },
  studentHeroImg: {
    width: '100%',
    height: '100%',
  },
  authFloatingControls: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rightMiniRow: {
    flexDirection: 'row',
    gap: 6,
    marginLeft: 'auto',
  },
  miniPillBtn: {
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: 17,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  miniPillBtnWhite: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  miniPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  miniIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  authBody: {
    padding: 20,
    gap: 12,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  welcomeSub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: -6,
  },
  pillTabsTrack: {
    flexDirection: 'row',
    borderRadius: 24,
    borderWidth: 1,
    padding: 4,
    marginTop: 4,
  },
  pillTab: {
    flex: 1,
    minHeight: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pillTabText: {
    fontSize: 14,
    fontWeight: '700',
  },
  formFields: {
    gap: 10,
    marginTop: 4,
  },
  inputRow: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputInner: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 10,
  },
  navySubmitBtn: {
    minHeight: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  navySubmitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 4,
  },
  divLine: {
    flex: 1,
    height: 1,
  },
  divLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  socialRow: {
    flexDirection: 'row',
    gap: 10,
  },
  socialBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  socialText: {
    fontSize: 14,
    fontWeight: '700',
  },
  bottomSwitch: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  bottomSwitchText: {
    fontSize: 13,
  },
  regTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  regHint: {
    fontSize: 12,
  },
  randomizeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  randomizeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  smallLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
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
  },
  consentText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
});
