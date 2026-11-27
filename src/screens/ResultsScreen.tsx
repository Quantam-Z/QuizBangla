import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CertificateModal } from '../components/CertificateModal';
import { ScreenContainer } from '../components/ScreenContainer';
import { useTranslations } from '../i18n/translations';
import { RootStackParamList } from '../navigation/types';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors, useResponsiveLayout } from '../theme/tokens';
import { DigitalCertificate } from '../types/quizbangla';

export function ResultsScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'Results'>>();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { result } = route.params;
  const { contentMaxWidth, horizontalPadding } = useResponsiveLayout();

  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const user = useAppStore((s) => s.user);
  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);

  const [showCertModal, setShowCertModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const mins = Math.floor(result.timeConsumedSeconds / 60);
  const secs = result.timeConsumedSeconds % 60;
  const excellent = result.accuracyPercent >= 60;

  const previewCert: DigitalCertificate = {
    id: `cert_${result.id}`,
    title: 'Certificate of Achievement',
    titleBn: 'কৃতিত্ব সনদপত্র',
    competitionTitle: result.competitionTitle,
    competitionTitleBn: result.competitionTitleBn,
    issuedDate: result.completedAt,
    rankText: `Rank #${result.rank}`,
    scoreText: `${result.totalScore} / ${result.maxScore} (${result.accuracyPercent}%)`,
    verificationCode: `QB-2026-${result.id.slice(-4).toUpperCase()}`,
  };

  return (
    <ScreenContainer noPadding edges={['top', 'bottom']} topBgColor={colors.navy}>
      <View style={[styles.navyHero, { backgroundColor: colors.navy }]}>
        <View
          style={[
            styles.heroInner,
            { maxWidth: contentMaxWidth, paddingHorizontal: horizontalPadding },
          ]}
        >
          <Pressable
            onPress={() => nav.popToTop()}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </Pressable>

          <View style={styles.trophyCenter}>
            <View style={styles.trophyHalo}>
              <Ionicons name="trophy" size={56} color={colors.goldCta} />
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
        <View
          style={[
            styles.scoreCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text
            style={[
              styles.excellentText,
              { color: excellent ? '#D9383A' : colors.primary },
            ]}
          >
            {excellent
              ? language === 'bn'
                ? 'অসাধারণ!'
                : 'Excellent!'
              : language === 'bn'
                ? 'ভালো চেষ্টা!'
                : 'Good Effort!'}
          </Text>

          <Text style={[styles.youScored, { color: colors.textSecondary }]}>
            {language === 'bn' ? 'আপনার স্কোর' : 'You scored'}
          </Text>

          <Text style={[styles.bigScore, { color: colors.textPrimary }]}>
            {result.totalScore} / {result.maxScore}
          </Text>

          <Text style={[styles.accuracyLine, { color: colors.textSecondary }]}>
            {result.accuracyPercent}% {t.results.accuracy} | {mins} min {secs} sec
          </Text>

          <View style={styles.twoBoxesRow}>
            <View
              style={[
                styles.miniStatBox,
                {
                  backgroundColor: colors.goldSoft,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.miniStatLbl, { color: colors.textSecondary }]}>
                {language === 'bn' ? 'র‍্যাংক' : 'Rank'}
              </Text>
              <Text style={[styles.miniStatVal, { color: colors.textPrimary }]}>
                #{result.rank}
              </Text>
            </View>

            <View
              style={[
                styles.miniStatBox,
                {
                  backgroundColor: colors.goldSoft,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.miniStatLbl, { color: colors.textSecondary }]}>
                {t.results.xpEarned}
              </Text>
              <View style={styles.xpValRow}>
                <Ionicons name="star" size={18} color={colors.goldCta} />
                <Text style={[styles.miniStatVal, { color: colors.textPrimary }]}>
                  +{result.xpEarned}
                </Text>
              </View>
            </View>
          </View>

          {result.certificateEligible && (
            <Pressable
              onPress={() => setShowCertModal(true)}
              style={[
                styles.certLinkBtn,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons name="ribbon" size={18} color={colors.primary} />
              <Text style={[styles.certLinkText, { color: colors.primary }]}>
                {t.results.viewCertificate}
              </Text>
            </Pressable>
          )}

          {result.breakdowns.length > 0 && (
            <Pressable
              onPress={() => setShowDetails((v) => !v)}
              style={[
                styles.viewDetailsBtn,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.borderStrong,
                },
              ]}
            >
              <Text
                style={[styles.viewDetailsText, { color: colors.textPrimary }]}
              >
                {showDetails
                  ? language === 'bn'
                    ? 'বিস্তারিত লুকান'
                    : 'Hide Details'
                  : language === 'bn'
                    ? 'বিস্তারিত দেখুন'
                    : 'View Details'}
              </Text>
            </Pressable>
          )}

          <Pressable
            onPress={() => nav.popToTop()}
            style={[styles.goldHomeBtn, { backgroundColor: colors.goldCta }]}
          >
            <Text style={[styles.goldHomeText, { color: colors.goldCtaText }]}>
              {t.results.backHome}
            </Text>
          </Pressable>
        </View>

        {showDetails && result.breakdowns.length > 0 && (
          <View style={styles.explanationsWrap}>
            <Text style={[styles.expHeading, { color: colors.textPrimary }]}>
              {t.results.explanations}
            </Text>

            {result.breakdowns.map((item, idx) => (
              <View
                key={item.questionId}
                style={[
                  styles.breakdownCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.breakdownTop}>
                  <Text style={[styles.qNum, { color: colors.textMuted }]}>
                    Q{idx + 1}
                  </Text>
                  <Text
                    style={[
                      styles.statusTag,
                      {
                        color: item.isCorrect
                          ? colors.success
                          : item.isUnanswered
                            ? colors.textMuted
                            : colors.danger,
                      },
                    ]}
                  >
                    {item.isCorrect
                      ? `${t.results.correct} (+${item.marksAwarded})`
                      : item.isUnanswered
                        ? t.results.unanswered
                        : `${t.results.incorrect} (${item.marksAwarded})`}
                  </Text>
                </View>

                <Text style={[styles.prompt, { color: colors.textPrimary }]}>
                  {language === 'bn' ? item.promptBn : item.prompt}
                </Text>

                <Text
                  style={[styles.answerLine, { color: colors.textSecondary }]}
                >
                  {t.results.yourAnswer}: {item.userAnswerDisplay}
                </Text>
                {!item.isCorrect && (
                  <Text style={[styles.answerLine, { color: colors.success }]}>
                    {t.results.correctAnswer}: {item.correctAnswerDisplay}
                  </Text>
                )}

                <Text style={[styles.explanation, { color: colors.textMuted }]}>
                  {language === 'bn' ? item.explanationBn : item.explanation}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <CertificateModal
        visible={showCertModal}
        certificate={previewCert}
        studentName={language === 'bn' ? user.fullNameBn : user.fullName}
        institution={user.institution}
        onClose={() => setShowCertModal(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  navyHero: {
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingTop: 12,
    paddingBottom: 34,
  },
  heroInner: {
    width: '100%',
    alignSelf: 'center',
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  trophyCenter: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  trophyHalo: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: 'rgba(255,255,255,0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bodyWrap: {
    width: '100%',
    alignSelf: 'center',
    marginTop: -20,
    gap: 16,
  },
  scoreCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    gap: 10,
  },
  excellentText: {
    fontSize: 28,
    fontWeight: '800',
  },
  youScored: {
    fontSize: 14,
    fontWeight: '600',
  },
  bigScore: {
    fontSize: 38,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  accuracyLine: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  twoBoxesRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginTop: 8,
  },
  miniStatBox: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  miniStatLbl: {
    fontSize: 12,
    fontWeight: '600',
  },
  miniStatVal: {
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  xpValRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  certLinkBtn: {
    width: '100%',
    minHeight: 44,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  certLinkText: {
    fontSize: 14,
    fontWeight: '700',
  },
  viewDetailsBtn: {
    width: '100%',
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  viewDetailsText: {
    fontSize: 14,
    fontWeight: '700',
  },
  goldHomeBtn: {
    width: '100%',
    minHeight: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  goldHomeText: {
    fontSize: 15,
    fontWeight: '800',
  },
  explanationsWrap: {
    gap: 10,
  },
  expHeading: {
    fontSize: 17,
    fontWeight: '800',
  },
  breakdownCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  breakdownTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qNum: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusTag: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  prompt: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },
  answerLine: {
    fontSize: 13,
    fontWeight: '600',
  },
  explanation: {
    fontSize: 13,
    lineHeight: 19,
  },
});
