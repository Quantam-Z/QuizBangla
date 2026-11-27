export type Language = 'en' | 'bn';
export type ThemeMode = 'light' | 'dark';

export type EducationalLevel =
  | 'Class 1-5'
  | 'Class 6-8'
  | 'SSC (Class 9-10)'
  | 'HSC (College)'
  | 'University'
  | 'Admission'
  | 'Job Prep'
  | 'General';

export type DivisionName =
  | 'Dhaka'
  | 'Chattogram'
  | 'Rajshahi'
  | 'Khulna'
  | 'Barishal'
  | 'Sylhet'
  | 'Rangpur'
  | 'Mymensingh';

export interface PrivacySettings {
  showInstitution: boolean;
  showDistrict: boolean;
  showHistory: boolean;
  showAchievements: boolean;
}

export interface NotificationPreferences {
  newCompetitions: boolean;
  startingReminders: boolean;
  resultsAndRankings: boolean;
  rewardsAndCertificates: boolean;
  platformAnnouncements: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  fullNameBn: string;
  mobileNumber: string;
  email?: string;
  dateOfBirth: string;
  isMinor: boolean;
  parentalConsentVerified: boolean;
  educationalLevel: EducationalLevel;
  institution: string;
  division: DivisionName;
  district: string;
  preferredLanguage: Language;
  xp: number;
  level: number;
  streakDays: number;
  totalCompetitions: number;
  totalWins: number;
  averageAccuracy: number;
  nationalRank: number;
  districtRank: number;
  institutionRank: number;
  privacy: PrivacySettings;
  notificationPrefs: NotificationPreferences;
}

export type CompetitionCategory =
  | 'Academic'
  | 'General Knowledge'
  | 'Career Preparation';

export type CompetitionFormat =
  | 'Daily Quiz'
  | 'Weekly Challenge'
  | 'Monthly Championship'
  | 'Live Quiz Battle'
  | '1v1 Battle'
  | 'Institution vs Institution'
  | 'District Championship'
  | 'National Championship'
  | 'Team Competition'
  | 'Mock Examination';

export type CompetitionStatus =
  | 'live'
  | 'registration_open'
  | 'upcoming'
  | 'completed';

export interface Competition {
  id: string;
  title: string;
  titleBn: string;
  description: string;
  descriptionBn: string;
  category: CompetitionCategory;
  subject: string;
  subjectBn: string;
  format: CompetitionFormat;
  eligibility: string;
  eligibilityBn: string;
  startTimeLabel: string;
  endTimeLabel: string;
  registrationPeriod: string;
  questionCount: number;
  durationMinutes: number;
  marksPerQuestion: number;
  negativeMarking: number;
  xpReward: number;
  prizeSummary: string;
  prizeSummaryBn: string;
  status: CompetitionStatus;
  participantsCount: number;
  isFeatured?: boolean;
  isDaily?: boolean;
  quizId: string;
}

export type QuestionType =
  | 'single_mcq'
  | 'multi_mcq'
  | 'true_false'
  | 'image_based'
  | 'math'
  | 'fill_blank'
  | 'matching'
  | 'passage';

export interface MatchingPair {
  id: string;
  left: string;
  leftBn: string;
  right: string;
  rightBn: string;
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  promptBn: string;
  passage?: string;
  passageBn?: string;
  mathExpression?: string;
  imageAssetKey?: 'prism_refraction';
  imageCaption?: string;
  imageCaptionBn?: string;
  options?: {
    id: string;
    label: string;
    labelBn: string;
  }[];
  correctOptionIds?: string[];
  acceptableTextAnswers?: string[];
  matchingPairs?: MatchingPair[];
  explanation: string;
  explanationBn: string;
  marks: number;
}

export type UserAnswerValue =
  | string[]
  | string
  | Record<string, string>;

export interface QuestionResultBreakdown {
  questionId: string;
  prompt: string;
  promptBn: string;
  type: QuestionType;
  isCorrect: boolean;
  isUnanswered: boolean;
  userAnswerDisplay: string;
  correctAnswerDisplay: string;
  explanation: string;
  explanationBn: string;
  marksAwarded: number;
}

export interface CompetitionResult {
  id: string;
  competitionId: string;
  competitionTitle: string;
  competitionTitleBn: string;
  category: CompetitionCategory;
  subject: string;
  completedAt: string;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  totalScore: number;
  maxScore: number;
  accuracyPercent: number;
  timeConsumedSeconds: number;
  rank: number;
  totalParticipants: number;
  xpEarned: number;
  certificateEligible: boolean;
  explanationsReleased: boolean;
  breakdowns: QuestionResultBreakdown[];
}

export type LeaderboardScope =
  | 'national'
  | 'division'
  | 'district'
  | 'institution'
  | 'subject';

export type LeaderboardTimeframe = 'weekly' | 'monthly' | 'all_time';

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  nameBn: string;
  institution: string;
  division: DivisionName;
  district: string;
  subjectFocus: string;
  xp: number;
  score: number;
  correctAnswers: number;
  timeSeconds: number;
  level: number;
  isCurrentUser?: boolean;
}

export type RewardKind = 'digital' | 'physical';
export type ClaimVerificationStatus = 'verified' | 'pending_review' | 'eligible';
export type DeliveryStatus = 'delivered' | 'processing' | 'not_claimed';

export interface RewardItem {
  id: string;
  kind: RewardKind;
  title: string;
  titleBn: string;
  description: string;
  descriptionBn: string;
  eligibilityCriteria: string;
  eligibilityCriteriaBn: string;
  competitionTitle: string;
  requiredXp: number;
  winnerCount: number;
  claimDeadline: string;
  iconName: string;
  isEligible: boolean;
}

export interface RewardClaim {
  id: string;
  rewardId: string;
  rewardTitle: string;
  rewardTitleBn: string;
  claimedAt: string;
  verificationStatus: ClaimVerificationStatus;
  deliveryStatus: DeliveryStatus;
  referenceCode: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  titleBn: string;
  description: string;
  descriptionBn: string;
  category: string;
  iconName: string;
  unlocked: boolean;
  unlockedAt?: string;
  progressText: string;
}

export interface DigitalCertificate {
  id: string;
  title: string;
  titleBn: string;
  competitionTitle: string;
  competitionTitleBn: string;
  issuedDate: string;
  rankText: string;
  scoreText: string;
  verificationCode: string;
}

export interface AppNotification {
  id: string;
  type: 'competition' | 'reminder' | 'result' | 'leaderboard' | 'reward' | 'announcement';
  title: string;
  titleBn: string;
  body: string;
  bodyBn: string;
  timestamp: string;
  read: boolean;
  competitionId?: string;
}
