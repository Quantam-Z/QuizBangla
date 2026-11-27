import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import {
  useCompetitionByIdQuery,
  useQuizQuestionsQuery,
} from '../hooks/useQuizBanglaData';
import { useTranslations } from '../i18n/translations';
import { RootStackParamList } from '../navigation/types';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors } from '../theme/tokens';
import {
  CompetitionResult,
  QuestionResultBreakdown,
  QuizQuestion,
  UserAnswerValue,
} from '../types/quizbangla';

const PRISM_DIAGRAM = require('../assets/images/prism_refraction_diagram_1795801753330.jpg');

function isQuestionAnswered(
  question: QuizQuestion,
  val: UserAnswerValue | undefined
): boolean {
  if (val === undefined) return false;
  if (typeof val === 'string') return val.trim().length > 0;
  if (Array.isArray(val)) return val.length > 0;
  if (typeof val === 'object') {
    const needed = question.matchingPairs?.length ?? 0;
    return Object.keys(val).length >= needed && needed > 0;
  }
  return false;
}

export function QuizScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'Quiz'>>();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { competitionId } = route.params;

  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const lowDataMode = useAppStore((s) => s.lowDataMode);
  const recordQuizResult = useAppStore((s) => s.recordQuizResult);

  const colors = getThemeColors(themeMode);
  const t = useTranslations(language);

  const { data: comp } = useCompetitionByIdQuery(competitionId);
  const { data: questions = [] } = useQuizQuestionsQuery(
    comp?.quizId ?? 'quiz_flagship_showcase'
  );

  const totalSeconds = (comp?.durationMinutes ?? 10) * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, UserAnswerValue>>({});
  const [markedIds, setMarkedIds] = useState<string[]>([]);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [loadedLowDataImages, setLoadedLowDataImages] = useState<
    Record<string, boolean>
  >({});
  const [showNavModal, setShowNavModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const hasSubmittedRef = useRef(false);
  const startTimestampRef = useRef(Date.now());

  useEffect(() => {
    setSecondsLeft((comp?.durationMinutes ?? 10) * 60);
  }, [comp?.durationMinutes]);

  const currentQuestion = questions[currentIndex];

  const shuffledRightPairs = useMemo(() => {
    if (!currentQuestion?.matchingPairs) return [];
    const pairs = [...currentQuestion.matchingPairs];
    return pairs.reverse();
  }, [currentQuestion]);

  const finalizeAndSubmit = useCallback(
    (timedOut = false) => {
      if (hasSubmittedRef.current || !comp || questions.length === 0) return;
      hasSubmittedRef.current = true;
      setShowConfirmModal(false);

      let correctCount = 0;
      let incorrectCount = 0;
      let unansweredCount = 0;
      let totalScore = 0;
      let maxScore = 0;

      const breakdowns: QuestionResultBreakdown[] = questions.map((q) => {
        const qMarks = comp.marksPerQuestion || q.marks;
        maxScore += qMarks;
        const ans = answers[q.id];
        const answered = isQuestionAnswered(q, ans);

        const promptText = language === 'bn' ? q.promptBn : q.prompt;
        const expText = language === 'bn' ? q.explanationBn : q.explanation;

        if (!answered) {
          unansweredCount += 1;
          return {
            questionId: q.id,
            prompt: q.prompt,
            promptBn: q.promptBn,
            type: q.type,
            isCorrect: false,
            isUnanswered: true,
            userAnswerDisplay: t.results.noAnswerGiven,
            correctAnswerDisplay: formatCorrectAnswer(q, language),
            explanation: expText,
            explanationBn: q.explanationBn,
            marksAwarded: 0,
          };
        }

        let isCorrect = false;
        let userDisplay = '';

        if (
          q.type === 'single_mcq' ||
          q.type === 'multi_mcq' ||
          q.type === 'true_false' ||
          q.type === 'image_based' ||
          q.type === 'math' ||
          q.type === 'passage'
        ) {
          const picked = Array.isArray(ans) ? [...ans].sort() : [];
          const expected = [...(q.correctOptionIds ?? [])].sort();
          isCorrect =
            picked.length === expected.length &&
            picked.every((v, idx) => v === expected[idx]);

          userDisplay = (q.options ?? [])
            .filter((o) => picked.includes(o.id))
            .map((o) => (language === 'bn' ? o.labelBn : o.label))
            .join(', ');
        } else if (q.type === 'fill_blank') {
          const textAns = typeof ans === 'string' ? ans.trim().toLowerCase() : '';
          isCorrect = (q.acceptableTextAnswers ?? []).some(
            (ok) => ok.toLowerCase() === textAns
          );
          userDisplay = typeof ans === 'string' ? ans.trim() : '';
        } else if (q.type === 'matching') {
          const mapVal =
            typeof ans === 'object' && !Array.isArray(ans) ? ans : {};
          const pairs = q.matchingPairs ?? [];
          isCorrect =
            pairs.length > 0 && pairs.every((p) => mapVal[p.id] === p.id);
          userDisplay = pairs
            .map((p) => {
              const matchedRight = pairs.find((r) => r.id === mapVal[p.id]);
              const leftLbl = language === 'bn' ? p.leftBn : p.left;
              const rightLbl = matchedRight
                ? language === 'bn'
                  ? matchedRight.rightBn
                  : matchedRight.right
                : '—';
              return `${leftLbl} -> ${rightLbl}`;
            })
            .join(' | ');
        }

        let marksAwarded = 0;
        if (isCorrect) {
          correctCount += 1;
          marksAwarded = qMarks;
          totalScore += qMarks;
        } else {
          incorrectCount += 1;
          marksAwarded = comp.negativeMarking > 0 ? -comp.negativeMarking : 0;
          totalScore = Math.max(0, totalScore + marksAwarded);
        }

        return {
          questionId: q.id,
          prompt: promptText,
          promptBn: q.promptBn,
          type: q.type,
          isCorrect,
          isUnanswered: false,
          userAnswerDisplay: userDisplay || t.results.noAnswerGiven,
          correctAnswerDisplay: formatCorrectAnswer(q, language),
          explanation: expText,
          explanationBn: q.explanationBn,
          marksAwarded,
        };
      });

      const elapsedSeconds = timedOut
        ? totalSeconds
        : Math.max(
            5,
            Math.min(
              totalSeconds,
              Math.round((Date.now() - startTimestampRef.current) / 1000)
            )
          );

      const accuracyPercent = Math.round(
        (correctCount / Math.max(1, questions.length)) * 100
      );
      const xpEarned = Math.round(
        comp.xpReward * Math.max(0.25, accuracyPercent / 100)
      );
      const simulatedRank =
        accuracyPercent >= 85
          ? 2
          : accuracyPercent >= 65
            ? 9
            : accuracyPercent >= 40
              ? 42
              : 185;

      const result: CompetitionResult = {
        id: `res_${Date.now()}`,
        competitionId: comp.id,
        competitionTitle: comp.title,
        competitionTitleBn: comp.titleBn,
        category: comp.category,
        subject: comp.subject,
        completedAt: new Date().toISOString().slice(0, 10),
        totalQuestions: questions.length,
        correctCount,
        incorrectCount,
        unansweredCount,
        totalScore: Number(totalScore.toFixed(1)),
        maxScore,
        accuracyPercent,
        timeConsumedSeconds: elapsedSeconds,
        rank: simulatedRank,
        totalParticipants: comp.participantsCount,
        xpEarned,
        certificateEligible: accuracyPercent >= 60,
        explanationsReleased: true,
        breakdowns,
      };

      recordQuizResult(result);
      nav.replace('Results', { result });
    },
    [
      answers,
      comp,
      language,
      nav,
      questions,
      recordQuizResult,
      t.results.noAnswerGiven,
      totalSeconds,
    ]
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finalizeAndSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [finalizeAndSubmit]);

  if (!comp || !currentQuestion) return null;

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const timerLow = secondsLeft <= 60;

  const isMarked = markedIds.includes(currentQuestion.id);
  const currentAnswer = answers[currentQuestion.id];

  const answeredCount = questions.filter((q) =>
    isQuestionAnswered(q, answers[q.id])
  ).length;

  const toggleMarkReview = () => {
    setMarkedIds((prev) =>
      prev.includes(currentQuestion.id)
        ? prev.filter((id) => id !== currentQuestion.id)
        : [...prev, currentQuestion.id]
    );
  };

  const selectOption = (optionId: string) => {
    if (currentQuestion.type === 'multi_mcq') {
      const existing = Array.isArray(currentAnswer) ? currentAnswer : [];
      const next = existing.includes(optionId)
        ? existing.filter((id) => id !== optionId)
        : [...existing, optionId];
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: next }));
    } else {
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: [optionId] }));
    }
  };

  const handleMatchRight = (rightId: string) => {
    if (!selectedLeftId) return;
    const existing =
      typeof currentAnswer === 'object' && !Array.isArray(currentAnswer)
        ? currentAnswer
        : {};
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...existing,
        [selectedLeftId]: rightId,
      },
    }));
    setSelectedLeftId(null);
  };

  const promptText =
    language === 'bn' ? currentQuestion.promptBn : currentQuestion.prompt;

  return (
    <ScreenContainer scrollable={false} edges={['top', 'bottom']}>
      <Text
        numberOfLines={1}
        style={[styles.examTitleBar, { color: colors.textPrimary }]}
      >
        {language === 'bn' ? comp.titleBn : comp.title}
      </Text>

      <View
        style={[styles.cobaltHeader, { backgroundColor: colors.primaryDark }]}
      >
        <View style={styles.cobaltTopRow}>
          <View>
            <Text style={styles.cobaltSub}>
              {language === 'bn' ? 'প্রশ্ন' : 'Questions'}
            </Text>
            <Text style={styles.cobaltCount}>
              {currentIndex + 1} {t.quiz.of} {questions.length}
            </Text>
          </View>

          <View style={styles.cobaltRight}>
            <Pressable
              onPress={() => setShowConfirmModal(true)}
              style={styles.finishPill}
            >
              <Text style={[styles.finishPillText, { color: colors.primaryDark }]}>
                {language === 'bn' ? 'পরীক্ষা শেষ' : 'Finish Exam'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShowNavModal(true)}
              accessibilityLabel="Exam Progress Grid"
              style={styles.gridIconBtn}
            >
              <Ionicons name="grid" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        <View style={styles.segmentedBar}>
          {questions.map((q, idx) => {
            const answered = isQuestionAnswered(q, answers[q.id]);
            const isCur = idx === currentIndex;
            return (
              <Pressable
                key={q.id}
                onPress={() => {
                  setSelectedLeftId(null);
                  setCurrentIndex(idx);
                }}
                style={[
                  styles.segTick,
                  {
                    backgroundColor: isCur
                      ? '#EF4444'
                      : answered
                        ? '#93C5FD'
                        : 'rgba(255,255,255,0.28)',
                  },
                ]}
              />
            );
          })}
        </View>
      </View>

      <View style={styles.timerStrip}>
        <View>
          <Text style={[styles.timerLabel, { color: colors.textMuted }]}>
            {language === 'bn' ? 'অবশিষ্ট সময়' : 'Time remaining'}
          </Text>
          <Text
            style={[
              styles.timerValue,
              { color: timerLow ? colors.danger : colors.textPrimary },
            ]}
          >
            {minutes}:{secs} secs{' '}
            <Text style={[styles.timerTotal, { color: colors.textMuted }]}>
              / {comp.durationMinutes} min
            </Text>
          </Text>
        </View>

        <Pressable
          onPress={toggleMarkReview}
          style={[
            styles.markPill,
            {
              backgroundColor: isMarked ? colors.goldSoft : colors.surface,
              borderColor: isMarked ? colors.gold : colors.border,
            },
          ]}
        >
          <Ionicons
            name={isMarked ? 'bookmark' : 'bookmark-outline'}
            size={15}
            color={isMarked ? colors.gold : colors.textSecondary}
          />
          <Text
            style={[
              styles.markPillText,
              { color: isMarked ? colors.gold : colors.textPrimary },
            ]}
          >
            {language === 'bn' ? 'নম্বর' : 'Mark'}{' '}
            {comp.marksPerQuestion || currentQuestion.marks}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.questionScroll}
        contentContainerStyle={styles.questionScrollContent}
      >
        <View
          style={[
            styles.questionCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {currentQuestion.type === 'passage' && currentQuestion.passage && (
            <View
              style={[
                styles.passageCard,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.passageLabel, { color: colors.primary }]}>
                {t.quiz.readPassage}
              </Text>
              <Text style={[styles.passageBody, { color: colors.textPrimary }]}>
                {language === 'bn'
                  ? currentQuestion.passageBn
                  : currentQuestion.passage}
              </Text>
            </View>
          )}

          <View style={styles.promptHeader}>
            <Text style={[styles.qIdxNum, { color: colors.textMuted }]}>
              {currentIndex + 1}
            </Text>
            <Text style={[styles.questionPrompt, { color: colors.textPrimary }]}>
              {promptText}
            </Text>
          </View>

          {currentQuestion.type === 'math' && currentQuestion.mathExpression && (
            <View
              style={[
                styles.mathBox,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.mathText, { color: colors.textPrimary }]}>
                {currentQuestion.mathExpression}
              </Text>
            </View>
          )}

          {currentQuestion.type === 'image_based' && (
            <View
              style={[
                styles.imageCard,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
            >
              {lowDataMode && !loadedLowDataImages[currentQuestion.id] ? (
                <View style={styles.lowDataBox}>
                  <Ionicons
                    name="cellular-outline"
                    size={24}
                    color={colors.textMuted}
                  />
                  <Text
                    style={[styles.lowDataText, { color: colors.textSecondary }]}
                  >
                    {t.quiz.lowDataImageNotice}
                  </Text>
                  <Pressable
                    onPress={() =>
                      setLoadedLowDataImages((prev) => ({
                        ...prev,
                        [currentQuestion.id]: true,
                      }))
                    }
                    style={[styles.loadImgBtn, { backgroundColor: colors.primary }]}
                  >
                    <Text
                      style={[styles.loadImgText, { color: colors.primaryText }]}
                    >
                      {t.quiz.loadImageAnyway}
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <>
                  <Image
                    source={PRISM_DIAGRAM}
                    resizeMode="contain"
                    style={styles.diagramImg}
                  />
                  <Text style={[styles.imgCaption, { color: colors.textMuted }]}>
                    {language === 'bn'
                      ? currentQuestion.imageCaptionBn
                      : currentQuestion.imageCaption}
                  </Text>
                </>
              )}
            </View>
          )}

          {currentQuestion.type === 'multi_mcq' && (
            <Text style={[styles.helperHint, { color: colors.primary }]}>
              {t.quiz.selectMultipleHint}
            </Text>
          )}

          {currentQuestion.options && (
            <View style={styles.optionsWrap}>
              {currentQuestion.options.map((opt) => {
                const selectedArr = Array.isArray(currentAnswer)
                  ? currentAnswer
                  : [];
                const selected = selectedArr.includes(opt.id);
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => selectOption(opt.id)}
                    style={({ pressed }) => [
                      styles.optionRow,
                      {
                        backgroundColor: selected
                          ? colors.primarySoft
                          : 'transparent',
                        borderColor: selected ? colors.primary : colors.border,
                        opacity: pressed ? 0.88 : 1,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.radioCircle,
                        {
                          borderColor: selected
                            ? colors.primary
                            : colors.borderStrong,
                          backgroundColor: selected
                            ? colors.primary
                            : 'transparent',
                        },
                      ]}
                    >
                      {selected && (
                        <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                      )}
                    </View>
                    <Text
                      style={[styles.optionLabel, { color: colors.textPrimary }]}
                    >
                      {language === 'bn' ? opt.labelBn : opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {currentQuestion.type === 'fill_blank' && (
            <TextInput
              value={typeof currentAnswer === 'string' ? currentAnswer : ''}
              onChangeText={(txt) =>
                setAnswers((prev) => ({ ...prev, [currentQuestion.id]: txt }))
              }
              placeholder={t.quiz.fillPlaceholder}
              placeholderTextColor={colors.textMuted}
              style={[
                styles.fillInput,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.borderStrong,
                  color: colors.textPrimary,
                },
              ]}
            />
          )}

          {currentQuestion.type === 'matching' &&
            currentQuestion.matchingPairs && (
              <View style={styles.matchingWrap}>
                <Text style={[styles.helperHint, { color: colors.primary }]}>
                  {t.quiz.matchingHint}
                </Text>
                <View style={styles.matchingColumns}>
                  <View style={styles.matchCol}>
                    {currentQuestion.matchingPairs.map((pair, idx) => {
                      const isActive = selectedLeftId === pair.id;
                      const mapVal =
                        typeof currentAnswer === 'object' &&
                        !Array.isArray(currentAnswer)
                          ? currentAnswer
                          : {};
                      const isLinked = Boolean(mapVal[pair.id]);
                      return (
                        <Pressable
                          key={pair.id}
                          onPress={() => setSelectedLeftId(pair.id)}
                          style={[
                            styles.matchItem,
                            {
                              backgroundColor: isActive
                                ? colors.primarySoft
                                : colors.background,
                              borderColor: isActive
                                ? colors.primary
                                : isLinked
                                  ? colors.success
                                  : colors.border,
                            },
                          ]}
                        >
                          <Text
                            style={[styles.matchIdx, { color: colors.textMuted }]}
                          >
                            {idx + 1}.
                          </Text>
                          <Text
                            style={[
                              styles.matchText,
                              { color: colors.textPrimary },
                            ]}
                          >
                            {language === 'bn' ? pair.leftBn : pair.left}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <View style={styles.matchCol}>
                    {shuffledRightPairs.map((pair) => {
                      const mapVal =
                        typeof currentAnswer === 'object' &&
                        !Array.isArray(currentAnswer)
                          ? currentAnswer
                          : {};
                      const linkedLeftIdx =
                        currentQuestion.matchingPairs!.findIndex(
                          (l) => mapVal[l.id] === pair.id
                        );
                      return (
                        <Pressable
                          key={pair.id}
                          onPress={() => handleMatchRight(pair.id)}
                          style={[
                            styles.matchItem,
                            {
                              backgroundColor:
                                linkedLeftIdx >= 0
                                  ? colors.primarySoft
                                  : colors.background,
                              borderColor:
                                linkedLeftIdx >= 0
                                  ? colors.primary
                                  : colors.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.matchText,
                              { color: colors.textPrimary },
                            ]}
                          >
                            {language === 'bn' ? pair.rightBn : pair.right}
                          </Text>
                          {linkedLeftIdx >= 0 && (
                            <Text
                              style={[styles.linkedTag, { color: colors.primary }]}
                            >
                              #{linkedLeftIdx + 1}
                            </Text>
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </View>
            )}
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Pressable
          disabled={currentIndex === 0}
          onPress={() => {
            setSelectedLeftId(null);
            setCurrentIndex((i) => Math.max(0, i - 1));
          }}
          style={[
            styles.backBtn,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
              opacity: currentIndex === 0 ? 0.45 : 1,
            },
          ]}
        >
          <Text style={[styles.backBtnText, { color: colors.textPrimary }]}>
            {language === 'bn' ? 'পিছনে' : 'Back'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            setSelectedLeftId(null);
            if (currentIndex < questions.length - 1) {
              setCurrentIndex((i) => i + 1);
            } else {
              setShowConfirmModal(true);
            }
          }}
          style={[styles.skipBtn, { backgroundColor: colors.primarySoft }]}
        >
          <Text style={[styles.skipBtnText, { color: colors.primary }]}>
            {language === 'bn' ? 'স্কিপ' : 'Skip'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            setSelectedLeftId(null);
            if (currentIndex < questions.length - 1) {
              setCurrentIndex((i) => i + 1);
            } else {
              setShowConfirmModal(true);
            }
          }}
          style={[styles.saveNextBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.saveNextText, { color: colors.primaryText }]}>
            {currentIndex < questions.length - 1
              ? language === 'bn'
                ? 'সেভ ও পরবর্তী'
                : 'Save & Next'
              : t.quiz.submit}
          </Text>
        </Pressable>
      </View>

      <Modal
        visible={showNavModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNavModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.progressSheet,
              { backgroundColor: colors.background, borderColor: colors.border },
            ]}
          >
            <View style={styles.progressHeader}>
              <Pressable
                onPress={() => setShowNavModal(false)}
                style={styles.progressBackBtn}
              >
                <Ionicons
                  name="chevron-back"
                  size={20}
                  color={colors.textPrimary}
                />
                <Text
                  style={[styles.progressTitle, { color: colors.textPrimary }]}
                >
                  {language === 'bn' ? 'পরীক্ষার অগ্রগতি' : 'Exam Progress'}
                </Text>
              </Pressable>
            </View>

            <View
              style={[
                styles.paletteSurface,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.paletteGrid}>
                {questions.map((q, idx) => {
                  const answered = isQuestionAnswered(q, answers[q.id]);
                  const marked = markedIds.includes(q.id);
                  const isCurrent = idx === currentIndex;
                  return (
                    <Pressable
                      key={q.id}
                      onPress={() => {
                        setCurrentIndex(idx);
                        setSelectedLeftId(null);
                        setShowNavModal(false);
                      }}
                      style={[
                        styles.paletteSquare,
                        {
                          backgroundColor: isCurrent
                            ? colors.primary
                            : answered
                              ? '#8FA8E8'
                              : colors.surface,
                          borderColor: marked
                            ? colors.gold
                            : isCurrent || answered
                              ? 'transparent'
                              : colors.borderStrong,
                          borderWidth: marked ? 2 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.paletteNum,
                          {
                            color:
                              isCurrent || answered
                                ? '#FFFFFF'
                                : colors.textPrimary,
                          },
                        ]}
                      >
                        {idx + 1}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View
              style={[
                styles.legendBox,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.legendPair}>
                <View
                  style={[styles.legendSwatch, { backgroundColor: '#8FA8E8' }]}
                />
                <Text style={[styles.legendLabel, { color: colors.textPrimary }]}>
                  {t.quiz.answered} ({answeredCount})
                </Text>
              </View>
              <View style={styles.legendPair}>
                <View
                  style={[
                    styles.legendSwatch,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.borderStrong,
                      borderWidth: 1,
                    },
                  ]}
                />
                <Text style={[styles.legendLabel, { color: colors.textPrimary }]}>
                  {t.quiz.unanswered} ({questions.length - answeredCount})
                </Text>
              </View>
              <View style={styles.legendPair}>
                <View
                  style={[
                    styles.legendSwatch,
                    { backgroundColor: colors.primary },
                  ]}
                />
                <Text style={[styles.legendLabel, { color: colors.textPrimary }]}>
                  Current Question
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => {
                setShowNavModal(false);
                setShowConfirmModal(true);
              }}
              style={[styles.modalSubmitBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.saveNextText, { color: colors.primaryText }]}>
                {language === 'bn' ? 'পরীক্ষা জমা দিন' : 'Finish Exam'} (
                {answeredCount}/{questions.length})
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showConfirmModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              {t.quiz.confirmTitle}
            </Text>
            <Text style={[styles.modalBody, { color: colors.textSecondary }]}>
              {t.quiz.confirmBody}
            </Text>
            <Text style={[styles.confirmSummary, { color: colors.textPrimary }]}>
              {t.quiz.answered}: {answeredCount} / {questions.length} ·{' '}
              {t.quiz.review}: {markedIds.length}
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setShowConfirmModal(false)}
                style={[
                  styles.modalBtn,
                  { backgroundColor: colors.surfaceSecondary },
                ]}
              >
                <Text style={[styles.backBtnText, { color: colors.textPrimary }]}>
                  {t.quiz.cancel}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => finalizeAndSubmit(false)}
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.saveNextText, { color: colors.primaryText }]}>
                  {t.quiz.confirmSubmit}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

function formatCorrectAnswer(q: QuizQuestion, lang: 'en' | 'bn'): string {
  if (q.type === 'fill_blank') {
    return q.acceptableTextAnswers?.[0] ?? '';
  }
  if (q.type === 'matching' && q.matchingPairs) {
    return q.matchingPairs
      .map(
        (p) =>
          `${lang === 'bn' ? p.leftBn : p.left} -> ${lang === 'bn' ? p.rightBn : p.right}`
      )
      .join(' | ');
  }
  return (q.options ?? [])
    .filter((o) => (q.correctOptionIds ?? []).includes(o.id))
    .map((o) => (lang === 'bn' ? o.labelBn : o.label))
    .join(', ');
}

const styles = StyleSheet.create({
  examTitleBar: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },
  cobaltHeader: {
    borderRadius: 16,
    padding: 16,
    gap: 14,
    marginBottom: 14,
  },
  cobaltTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cobaltSub: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 12,
    fontWeight: '600',
  },
  cobaltCount: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  cobaltRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  finishPill: {
    backgroundColor: '#FFFFFF',
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    justifyContent: 'center',
  },
  finishPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  gridIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentedBar: {
    flexDirection: 'row',
    gap: 5,
  },
  segTick: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  timerStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  timerLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  timerValue: {
    fontSize: 16,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  timerTotal: {
    fontSize: 12,
    fontWeight: '500',
  },
  markPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  markPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  questionScroll: {
    flex: 1,
  },
  questionScrollContent: {
    paddingBottom: 20,
  },
  questionCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  passageCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  passageLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  passageBody: {
    fontSize: 13,
    lineHeight: 20,
  },
  promptHeader: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  qIdxNum: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  questionPrompt: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 23,
  },
  mathBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
  },
  mathText: {
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  imageCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
    gap: 8,
  },
  diagramImg: {
    width: '100%',
    height: 190,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  imgCaption: {
    fontSize: 12,
    textAlign: 'center',
  },
  lowDataBox: {
    padding: 18,
    alignItems: 'center',
    gap: 10,
  },
  lowDataText: {
    fontSize: 13,
    textAlign: 'center',
  },
  loadImgBtn: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
  },
  loadImgText: {
    fontSize: 13,
    fontWeight: '600',
  },
  helperHint: {
    fontSize: 12,
    fontWeight: '600',
  },
  optionsWrap: {
    gap: 10,
  },
  optionRow: {
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionLabel: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '500',
  },
  fillInput: {
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  matchingWrap: {
    gap: 10,
  },
  matchingColumns: {
    flexDirection: 'row',
    gap: 10,
  },
  matchCol: {
    flex: 1,
    gap: 8,
  },
  matchItem: {
    minHeight: 52,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  matchIdx: {
    fontSize: 12,
    fontWeight: '700',
  },
  matchText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  linkedTag: {
    fontSize: 12,
    fontWeight: '800',
  },
  bottomBar: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 12,
    paddingBottom: 8,
    borderTopWidth: 1,
  },
  backBtn: {
    flex: 0.9,
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  skipBtn: {
    flex: 0.9,
    minHeight: 46,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  saveNextBtn: {
    flex: 1.5,
    minHeight: 46,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveNextText: {
    fontSize: 14,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  progressSheet: {
    width: '100%',
    maxWidth: 440,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
  },
  progressTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  paletteSurface: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  paletteGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  paletteSquare: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  paletteNum: {
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  legendBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  legendPair: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendSwatch: {
    width: 14,
    height: 14,
    borderRadius: 4,
  },
  legendLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalSubmitBtn: {
    minHeight: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  modalBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  confirmSummary: {
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  modalBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
