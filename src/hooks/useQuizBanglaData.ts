import { useQuery } from '@tanstack/react-query';
import {
  MOCK_COMPETITIONS,
  MOCK_LEADERBOARD,
  MOCK_REWARDS,
  QUIZ_BANKS,
} from '../data/mockData';
import { useAppStore } from '../store/useAppStore';
import {
  DivisionName,
  LeaderboardScope,
  LeaderboardTimeframe,
} from '../types/quizbangla';

export function useCompetitionsQuery() {
  return useQuery({
    queryKey: ['competitions'],
    queryFn: async () => MOCK_COMPETITIONS,
    staleTime: 60_000,
  });
}

export function useCompetitionByIdQuery(id: string) {
  return useQuery({
    queryKey: ['competition', id],
    queryFn: async () =>
      MOCK_COMPETITIONS.find((c) => c.id === id) ?? MOCK_COMPETITIONS[0],
  });
}

export function useQuizQuestionsQuery(quizId: string) {
  return useQuery({
    queryKey: ['quizQuestions', quizId],
    queryFn: async () =>
      QUIZ_BANKS[quizId] ?? QUIZ_BANKS.quiz_flagship_showcase,
  });
}

export function useLeaderboardQuery(
  scope: LeaderboardScope,
  timeframe: LeaderboardTimeframe,
  divisionFilter?: DivisionName
) {
  const user = useAppStore((s) => s.user);
  return useQuery({
    queryKey: ['leaderboard', scope, timeframe, divisionFilter, user.xp],
    queryFn: async () => {
      const multiplier =
        timeframe === 'weekly' ? 0.35 : timeframe === 'monthly' ? 0.72 : 1;

      const list = MOCK_LEADERBOARD.map((entry) => {
        if (entry.isCurrentUser) {
          return {
            ...entry,
            name: `${user.fullName} (You)`,
            nameBn: `${user.fullNameBn} (আপনি)`,
            institution: user.institution,
            division: user.division,
            district: user.district,
            xp: user.xp,
            level: user.level,
          };
        }
        return entry;
      })
        .filter((entry) => {
          if (scope === 'division' && divisionFilter) {
            return entry.division === divisionFilter || entry.isCurrentUser;
          }
          if (scope === 'district') {
            return entry.district === user.district || entry.isCurrentUser;
          }
          if (scope === 'institution') {
            return (
              entry.institution === user.institution ||
              entry.division === user.division
            );
          }
          if (scope === 'subject') {
            return entry.subjectFocus.includes('Physics') || entry.isCurrentUser;
          }
          return true;
        })
        .map((entry) => ({
          ...entry,
          xp: Math.round(entry.xp * multiplier),
        }))
        .sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score;
          if (b.correctAnswers !== a.correctAnswers) {
            return b.correctAnswers - a.correctAnswers;
          }
          return a.timeSeconds - b.timeSeconds;
        })
        .map((entry, idx) => ({
          ...entry,
          rank: idx + 1,
        }));

      return list;
    },
  });
}

export function useRewardsQuery() {
  return useQuery({
    queryKey: ['rewards'],
    queryFn: async () => MOCK_REWARDS,
  });
}
