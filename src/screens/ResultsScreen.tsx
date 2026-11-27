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
import { getThemeColors } from '../theme/tokens';
import { DigitalCertificate } from '../types/quizbangla';

export function ResultsScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'Results'>>();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { result } = route.params;

  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const user = useAppStore((s) => s.user);
  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);

  const [showCertModal, setShowCertModal] = useState(false);
  const [showExplanations, setShowExplanations] = useState(true);

  const mins = Math.floor(result.timeConsumedSeconds / 60);
  const secs = result.timeConsumedSeconds % 60;
  const passed = result.accuracyPercent >= 50;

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
    <ScreenContainer edges={['bottom']}>
      <View style={styles.topTitleRow}>
        <View style={styles.titleTextCol}>
          <Text style={[styles.compTitle, { color: colors.textPrimary }]}>
            {language === 'bn'
              ? result.competitionTitleBn
              : result.competitionTitle}
          </Text>
          <Text style={[styles.compId, { color: colors.textMuted }]}>
            ID: {result.id.slice(-8).toUpperCase()} · {result.completedAt}
          </Text>
        </View>
        <View
          style={[
            styles.statusTagBox,
            { backgroundColor: colors.successSoft },
          ]}
        >
          <Text style={[styles.statusTagText, { color: colors.success }]}>
            {language === 'bn' ? 'সম্পন্ন' : 'Completed'}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.passBanner,
          { backgroundColor: passed ? colors.success : colors.gold },
        ]}
      >
        <View style={styles.passIconCircle}>
          <Ionicons
            name={passed ? 'checkmark' : 'ribbon'}
            size={28}
            color="#FFFFFF"
          />
        </View>
        <View style={styles.passTextCol}>
          <Text style={styles.passHeading}>
            {passed
              ? language === 'bn'
                ? 'আপনি উত্তীর্ণ হয়েছেন!'
                : 'You Passed!'
              : language === 'bn'
                ? 'ভালো চেষ্টা!'
                : 'Completed!'}
          </Text>
          <Text style={styles.passSub}>
            {language === 'bn'
              ? `আপনার সঠিকতার হার ${result.accuracyPercent}% · অর্জিত +${result.xpEarned} XP`
              : `${result.accuracyPercent}% accuracy · Earned +${result.xpEarned} XP`}
          </Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
        {language === 'bn' ? 'আমার ফলাফল' : 'My Results'}
      </Text>

      <View style={styles.gridTwoByTwo}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.statTop}>
            <Ionicons name="document-text-outline" size={18} color={colors.primary} />
            <Text style={[styles.statVal, { color: colors.textPrimary }]}>
              {result.correctCount + result.incorrectCount} / {result.totalQuestions}
            </Text>
          </View>
          <Text style={[styles.statLbl, { color: colors.textMuted }]}>
            {language === 'bn' ? 'উত্তর দেওয়া প্রশ্ন' : 'Questions Answered'}
          </Text>
        </View>

        <View
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.statTop}>
            <Ionicons name="time-outline" size={18} color={colors.primary} />
            <Text style={[styles.statVal, { color: colors.textPrimary }]}>
              {mins}:{String(secs).padStart(2, '0')}
            </Text>
          </View>
          <Text style={[styles.statLbl, { color: colors.textMuted }]}>
            {t.results.timeSpent}
          </Text>
        </View>

        <View
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.statTop}>
            <Ionicons name="star" size={18} color={colors.primary} />
            <Text style={[styles.statVal, { color: colors.textPrimary }]}>
              {result.totalScore} / {result.maxScore}
            </Text>
          </View>
          <Text style={[styles.statLbl, { color: colors.textMuted }]}>
            {t.results.score}
          </Text>
        </View>

        <View
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.statTop}>
            <Ionicons name="podium-outline" size={18} color={colors.gold} />
            <Text style={[styles.statVal, { color: colors.textPrimary }]}>
              #{result.rank}
            </Text>
          </View>
          <Text style={[styles.statLbl, { color: colors.textMuted }]}>
            {t.results.rank}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.metaListCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.metaRowText, { color: colors.textSecondary }]}>
          {t.results.correct}: {result.correctCount} · {t.results.incorrect}:{' '}
          {result.incorrectCount} · {t.results.unanswered}:{' '}
          {result.unansweredCount}
        </Text>
        <Text style={[styles.metaRowText, { color: colors.textSecondary }]}>
          {result.totalQuestions} Questions · Max {result.maxScore} Marks · +
          {result.xpEarned} XP
        </Text>
      </View>

      {result.certificateEligible && (
        <Pressable
          onPress={() => setShowCertModal(true)}
          style={[
            styles.certBanner,
            { backgroundColor: colors.goldSoft, borderColor: colors.gold },
          ]}
        >
          <Ionicons name="ribbon-outline" size={22} color={colors.gold} />
          <View style={styles.certBannerText}>
            <Text style={[styles.certTitle, { color: colors.textPrimary }]}>
              {t.results.certificateEligible}
            </Text>
            <Text style={[styles.certSub, { color: colors.gold }]}>
              {t.results.viewCertificate} →
            </Text>
          </View>
        </Pressable>
      )}

      {result.breakdowns.length > 0 && (
        <View style={styles.section}>
          <Pressable
            onPress={() => setShowExplanations((v) => !v)}
            style={[
              styles.viewResultBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.viewResultText, { color: colors.primary }]}>
              {showExplanations
                ? language === 'bn'
                  ? 'ব্যাখ্যা লুকান'
                  : 'Hide Answer Explanations'
                : t.results.explanations}
            </Text>
          </Pressable>

          {showExplanations &&
            result.breakdowns.map((item, idx) => (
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

                <Text style={[styles.answerLine, { color: colors.textSecondary }]}>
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

      <Pressable
        onPress={() => nav.popToTop()}
        style={[styles.homeBtn, { backgroundColor: colors.primary }]}
      >
        <Text style={[styles.homeBtnText, { color: colors.primaryText }]}>
          {language === 'bn' ? 'আরেকটি পরীক্ষা দিন' : 'Try Another Exam'}
        </Text>
      </Pressable>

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
  topTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 14,
  },
  titleTextCol: {
    flex: 1,
    gap: 2,
  },
  compTitle: {
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
  },
  compId: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  statusTagBox: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusTagText: {
    fontSize: 12,
    fontWeight: '700',
  },
  passBanner: {
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  passIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.22)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  passTextCol: {
    flex: 1,
    gap: 2,
  },
  passHeading: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },
  passSub: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 13,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  gridTwoByTwo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  statCard: {
    width: '48.2%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  statTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statVal: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statLbl: {
    fontSize: 12,
  },
  metaListCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
    marginBottom: 14,
  },
  metaRowText: {
    fontSize: 13,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  certBanner: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  certBannerText: {
    flex: 1,
    gap: 2,
  },
  certTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  certSub: {
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    gap: 10,
    marginBottom: 16,
  },
  viewResultBtn: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewResultText: {
    fontSize: 14,
    fontWeight: '700',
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
  homeBtn: {
    minHeight: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  homeBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
