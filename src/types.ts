export interface MatchEvent {
  id: string;
  comment: string;
  timestamp: string;
  lastModified: string;
  minute: string;
  period: string;
  second: string;
  time: string;
  type: string;
  playerRef1?: string;
  playerRef2?: string;
  teamRef1?: string;
  teamRef2?: string;
}

export interface MatchInfo {
  id: string;
  date: string;
  time: string;
  description: string;
  contestant: Array<{
    id: string;
    name: string;
    shortName: string;
    position: 'home' | 'away';
  }>;
  venue: {
    longName: string;
  };
}

export interface MatchData {
  matchInfo: MatchInfo;
  messages: Array<{
    language: string;
    message: MatchEvent[];
  }>;
}

export interface Player {
  id: string;
  firstName: string;
  lastName: string;
  matchName: string;
  shirtNumber: number;
}

export interface SquadData {
  squad: Array<{
    contestantId: string;
    person: Player[];
  }>;
}

export type PageType = 'cover' | 'highlight' | 'info';

export interface CoverPage {
  type: 'cover';
  headline: string;
  subheadline?: string;
  image: string;
}

export interface HighlightPage {
  type: 'highlight';
  minute: number;
  headline: string;
  caption: string;
  image?: string;
  explanation?: string;
}

export interface InfoPage {
  type: 'info';
  headline: string;
  body: string;
}

export type Page = CoverPage | HighlightPage | InfoPage;

export interface StoryPack {
  pack_id: string;
  title: string;
  pages: Page[];
  metrics: {
    goals: number;
    highlights: number;
    [key: string]: number;
  };
  source: string;
  created_at: string;
}

export interface RankedEvent {
  event: MatchEvent;
  score: number;
  explanation: string;
}

export interface RankingWeights {
  goal: number;
  penalty_goal: number;
  penalty_missed: number;
  shot_on_target: number;
  card_red: number;
  card_yellow: number;
  attempt_saved: number;
  attempt_blocked: number;
  late_minute_bonus_after: number;
  late_minute_bonus: number;
  max_pages: number;
}