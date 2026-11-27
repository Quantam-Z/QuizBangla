import { CompetitionResult } from '../types/quizbangla';

export type MainTabParamList = {
  Home: undefined;
  Competitions: undefined;
  Leaderboard: undefined;
  Rewards: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  CompetitionDetail: { competitionId: string };
  Quiz: { competitionId: string };
  Results: { result: CompetitionResult };
  Achievements: undefined;
  Notifications: undefined;
  Settings: undefined;
  Auth: undefined;
};
