import { create } from 'zustand';
import {
  DEFAULT_USER_PROFILE,
  INITIAL_CERTIFICATES,
  INITIAL_CLAIMS,
  MOCK_BADGES,
  MOCK_NOTIFICATIONS,
} from '../data/mockData';
import {
  AchievementBadge,
  AppNotification,
  CompetitionResult,
  DigitalCertificate,
  Language,
  NotificationPreferences,
  PrivacySettings,
  RewardClaim,
  RewardItem,
  ThemeMode,
  UserProfile,
} from '../types/quizbangla';

interface AppState {
  isAuthenticated: boolean;
  language: Language;
  themeMode: ThemeMode;
  lowDataMode: boolean;
  user: UserProfile;
  registeredCompetitionIds: string[];
  resultsHistory: CompetitionResult[];
  claims: RewardClaim[];
  badges: AchievementBadge[];
  certificates: DigitalCertificate[];
  notifications: AppNotification[];

  setLanguage: (lang: Language) => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleLowDataMode: () => void;
  loginDemo: () => void;
  loginWithInput: (identifier: string, displayName?: string) => void;
  registerStudent: (payload: Partial<UserProfile>) => void;
  logout: () => void;
  deleteAccount: () => void;
  registerForCompetition: (competitionId: string) => void;
  recordQuizResult: (result: CompetitionResult) => void;
  claimReward: (reward: RewardItem) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updatePrivacy: (patch: Partial<PrivacySettings>) => void;
  updateNotificationPrefs: (patch: Partial<NotificationPreferences>) => void;
}

export const useAppStore = create<AppState>((set) => ({
  isAuthenticated: false,
  language: 'en',
  themeMode: 'light',
  lowDataMode: false,
  user: DEFAULT_USER_PROFILE,
  registeredCompetitionIds: ['comp_daily_01', 'comp_national_physics'],
  resultsHistory: [
    {
      id: 'res_seed_01',
      competitionId: 'comp_inst_battle',
      competitionTitle: 'Dhaka Inter-College Physics Preliminary',
      competitionTitleBn: 'ঢাকা আন্তঃকলেজ পদার্থবিজ্ঞান প্রিলিমিনারি',
      category: 'Academic',
      subject: 'Physics',
      completedAt: '2026-11-15',
      totalQuestions: 10,
      correctCount: 9,
      incorrectCount: 1,
      unansweredCount: 0,
      totalScore: 36,
      maxScore: 40,
      accuracyPercent: 90,
      timeConsumedSeconds: 342,
      rank: 4,
      totalParticipants: 1850,
      xpEarned: 280,
      certificateEligible: true,
      explanationsReleased: true,
      breakdowns: [],
    },
  ],
  claims: INITIAL_CLAIMS,
  badges: MOCK_BADGES,
  certificates: INITIAL_CERTIFICATES,
  notifications: MOCK_NOTIFICATIONS,

  setLanguage: (language) =>
    set((state) => ({
      language,
      user: { ...state.user, preferredLanguage: language },
    })),

  setThemeMode: (themeMode) => set({ themeMode }),

  toggleLowDataMode: () => set((state) => ({ lowDataMode: !state.lowDataMode })),

  loginDemo: () =>
    set({
      isAuthenticated: true,
      user: DEFAULT_USER_PROFILE,
    }),

  loginWithInput: (identifier, displayName) =>
    set((state) => {
      const cleanId = identifier.trim();
      const inferredName =
        displayName?.trim() ||
        (cleanId.includes('@')
          ? cleanId.split('@')[0].replace(/[._]/g, ' ')
          : cleanId && !cleanId.startsWith('+') && !/^\d+$/.test(cleanId)
            ? cleanId
            : state.user.fullName);
      return {
        isAuthenticated: true,
        user: {
          ...state.user,
          fullName: inferredName || state.user.fullName,
          fullNameBn: inferredName || state.user.fullNameBn,
          mobileNumber:
            cleanId && /\d/.test(cleanId) ? cleanId : state.user.mobileNumber,
          email: cleanId.includes('@') ? cleanId : state.user.email,
        },
      };
    }),

  registerStudent: (payload) =>
    set((state) => ({
      isAuthenticated: true,
      language: payload.preferredLanguage ?? state.language,
      user: {
        ...state.user,
        ...payload,
        fullName: payload.fullName || state.user.fullName,
        fullNameBn: payload.fullName || state.user.fullNameBn,
        xp: payload.xp ?? 450,
        level: payload.level ?? 3,
        streakDays: 1,
        totalCompetitions: 0,
        totalWins: 0,
        averageAccuracy: 0,
      },
    })),

  logout: () => set({ isAuthenticated: false }),

  deleteAccount: () =>
    set({
      isAuthenticated: false,
      registeredCompetitionIds: [],
      resultsHistory: [],
      claims: [],
    }),

  registerForCompetition: (competitionId) =>
    set((state) => {
      if (state.registeredCompetitionIds.includes(competitionId)) {
        return state;
      }
      return {
        registeredCompetitionIds: [...state.registeredCompetitionIds, competitionId],
      };
    }),

  recordQuizResult: (result) =>
    set((state) => {
      const existing = state.resultsHistory.some((r) => r.id === result.id);
      if (existing) return state;

      const updatedXp = state.user.xp + result.xpEarned;
      const updatedLevel = Math.max(1, Math.floor(updatedXp / 200) + 1);
      const totalComps = state.user.totalCompetitions + 1;
      const avgAcc = Math.round(
        (state.user.averageAccuracy * state.user.totalCompetitions +
          result.accuracyPercent) /
          totalComps
      );

      const newCertificates = [...state.certificates];
      if (result.certificateEligible) {
        newCertificates.unshift({
          id: `cert_${Date.now()}`,
          title: 'Certificate of Merit',
          titleBn: 'মেধা ও কৃতিত্ব সনদপত্র',
          competitionTitle: result.competitionTitle,
          competitionTitleBn: result.competitionTitleBn,
          issuedDate: result.completedAt,
          rankText: `Rank #${result.rank}`,
          scoreText: `${result.totalScore} / ${result.maxScore} (${result.accuracyPercent}%)`,
          verificationCode: `QB-2026-${Math.floor(100000 + Math.random() * 900000)}`,
        });
      }

      return {
        resultsHistory: [result, ...state.resultsHistory],
        certificates: newCertificates,
        user: {
          ...state.user,
          xp: updatedXp,
          level: updatedLevel,
          totalCompetitions: totalComps,
          totalWins: result.rank <= 3 ? state.user.totalWins + 1 : state.user.totalWins,
          averageAccuracy: avgAcc,
        },
      };
    }),

  claimReward: (reward) =>
    set((state) => {
      const already = state.claims.some((c) => c.rewardId === reward.id);
      if (already) return state;
      const newClaim: RewardClaim = {
        id: `clm_${Date.now()}`,
        rewardId: reward.id,
        rewardTitle: reward.title,
        rewardTitleBn: reward.titleBn,
        claimedAt: new Date().toISOString().slice(0, 10),
        verificationStatus: reward.kind === 'digital' ? 'verified' : 'pending_review',
        deliveryStatus: reward.kind === 'digital' ? 'delivered' : 'processing',
        referenceCode: `QB-REW-${Math.floor(1000 + Math.random() * 9000)}`,
      };
      return {
        claims: [newClaim, ...state.claims],
      };
    }),

  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  markAllNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),

  updatePrivacy: (patch) =>
    set((state) => ({
      user: {
        ...state.user,
        privacy: { ...state.user.privacy, ...patch },
      },
    })),

  updateNotificationPrefs: (patch) =>
    set((state) => ({
      user: {
        ...state.user,
        notificationPrefs: { ...state.user.notificationPrefs, ...patch },
      },
    })),
}));
