import { MatchEvent, RankedEvent, RankingWeights } from './types';

export const DEFAULT_WEIGHTS: RankingWeights = {
  goal: 5,
  penalty_goal: 6,
  penalty_missed: 4,
  shot_on_target: 3,
  card_red: 3,
  card_yellow: 1,
  attempt_saved: 3,
  attempt_blocked: 2,
  late_minute_bonus_after: 75,
  late_minute_bonus: 1,
  max_pages: 7,
};

export class EventRanker {
  private weights: RankingWeights;

  constructor(weights?: Partial<RankingWeights>) {
    this.weights = { ...DEFAULT_WEIGHTS, ...weights };
  }

  /**
   * Calculate score for a match event based on type and timing
   */
  scoreEvent(event: MatchEvent): number {
    const minute = parseInt(event.minute, 10);
    let score = 0;

    switch (event.type) {
      case 'goal':
        score += this.weights.goal;
        break;
      case 'penalty goal':
        score += this.weights.penalty_goal;
        break;
      case 'penalty missed':
      case 'penalty lost':
        score += this.weights.penalty_missed;
        break;
      case 'yellow card':
        score += this.weights.card_yellow;
        break;
      case 'red card':
        score += this.weights.card_red;
        break;
      case 'attempt saved':
        score += this.weights.attempt_saved;
        break;
      case 'attempt blocked':
      case 'post':
        score += this.weights.attempt_blocked;
        break;
      case 'miss':
        score += this.weights.shot_on_target;
        break;
      default:
        score += 0;
    }

    if (minute >= this.weights.late_minute_bonus_after) {
      score += this.weights.late_minute_bonus;
    }

    return score;
  }

  /**
   * Generate readable explanation of score
   */
  explainScore(event: MatchEvent): string {
    const minute = parseInt(event.minute, 10);
    const parts: string[] = [];

    switch (event.type) {
      case 'goal':
        parts.push(`goal=${this.weights.goal}`);
        break;
      case 'penalty goal':
        parts.push(`penalty_goal=${this.weights.penalty_goal}`);
        break;
      case 'penalty missed':
      case 'penalty lost':
        parts.push(`penalty_missed=${this.weights.penalty_missed}`);
        break;
      case 'yellow card':
        parts.push(`card_yellow=${this.weights.card_yellow}`);
        break;
      case 'red card':
        parts.push(`card_red=${this.weights.card_red}`);
        break;
      case 'attempt saved':
        parts.push(`attempt_saved=${this.weights.attempt_saved}`);
        break;
      case 'attempt blocked':
      case 'post':
        parts.push(`attempt_blocked=${this.weights.attempt_blocked}`);
        break;
      case 'miss':
        parts.push(`shot_on_target=${this.weights.shot_on_target}`);
        break;
      default:
        parts.push(`other=0`);
    }

    if (minute >= this.weights.late_minute_bonus_after) {
      parts.push(`late_bonus=${this.weights.late_minute_bonus}`);
    }

    return parts.join(' + ');
  }

  /**
   * Rank all events and return sorted by score
   */
  rankEvents(events: MatchEvent[], topN?: number): RankedEvent[] {
    const maxPages = topN || this.weights.max_pages;
    
    const ranked = events
      .map((event) => ({
        event,
        score: this.scoreEvent(event),
        explanation: this.explainScore(event),
      }))
      .filter((r) => r.score > 0);

    ranked.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return parseInt(a.event.minute, 10) - parseInt(b.event.minute, 10);
    });

    // Remove duplicates (same minute, type, player)
    const unique: RankedEvent[] = [];
    const seen = new Set<string>();

    for (const item of ranked) {
      const key = `${item.event.minute}-${item.event.type}-${item.event.playerRef1 || ''}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(item);
      }
    }

    const topHighlights = unique.slice(0, maxPages);
    
    topHighlights.sort((a, b) => {
      return parseInt(a.event.minute, 10) - parseInt(b.event.minute, 10);
    });

    return topHighlights;
  }
}