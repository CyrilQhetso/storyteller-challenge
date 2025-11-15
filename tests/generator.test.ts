import { StoryPackGenerator } from '../src/generator';
import { StoryPackValidator } from '../src/validator';
import { EventRanker } from '../src/ranker';
import { MatchData, MatchEvent } from '../src/types';

describe('StoryPackGenerator', () => {
  const mockMatchData: MatchData = {
    matchInfo: {
      id: 'test_match_1',
      date: '2025-11-09',
      time: '16:00:00',
      description: 'Test Match',
      contestant: [
        { id: '1', name: 'Team A', shortName: 'A', position: 'home' },
        { id: '2', name: 'Team B', shortName: 'B', position: 'away' },
      ],
      venue: { longName: 'Test Stadium' },
    },
    messages: [
      {
        language: 'en',
        message: [
          {
            id: '1',
            comment: 'Goal! Team A 1, Team B 0.',
            timestamp: '2025-11-09T16:10:00Z',
            lastModified: '2025-11-09T16:10:00Z',
            minute: '10',
            period: '1',
            second: '0',
            time: "10'",
            type: 'goal',
            playerRef1: 'player_1',
            teamRef1: '1',
          },
          {
            id: '2',
            comment: 'Goal! Team A 2, Team B 0.',
            timestamp: '2025-11-09T16:50:00Z',
            lastModified: '2025-11-09T16:50:00Z',
            minute: '90',
            period: '2',
            second: '0',
            time: "90'",
            type: 'goal',
            playerRef1: 'player_2',
            teamRef1: '1',
          },
          {
            id: '3',
            comment: 'Match ends, Team A 2, Team B 0.',
            timestamp: '2025-11-09T16:52:00Z',
            lastModified: '2025-11-09T16:52:00Z',
            minute: '0',
            period: '14',
            second: '0',
            time: ' ',
            type: 'end 14',
            teamRef1: '1',
            teamRef2: '2',
          },
        ],
      },
    ],
  };

  describe('Invariant 1: Pack validates against schema', () => {
    it('should generate a valid story pack', () => {
      const generator = new StoryPackGenerator();
      const pack = generator.generate(mockMatchData, 'test.json');
      const validator = new StoryPackValidator();
      const result = validator.validate(pack);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('Invariant 2: Contains exactly one cover page at index 0', () => {
    it('should have cover page as first page', () => {
      const generator = new StoryPackGenerator();
      const pack = generator.generate(mockMatchData, 'test.json');

      expect(pack.pages.length).toBeGreaterThan(0);
      expect(pack.pages[0].type).toBe('cover');
    });

    it('should have only one cover page', () => {
      const generator = new StoryPackGenerator();
      const pack = generator.generate(mockMatchData, 'test.json');

      const coverPages = pack.pages.filter((p) => p.type === 'cover');
      expect(coverPages).toHaveLength(1);
    });
  });

  describe('Invariant 3: Unique highlights', () => {
    it('should not contain duplicate highlights', () => {
      const generator = new StoryPackGenerator();
      const pack = generator.generate(mockMatchData, 'test.json');

      const highlights = pack.pages.filter((p) => p.type === 'highlight');
      const keys = highlights.map((h) => {
        if (h.type === 'highlight') {
          return `${h.minute}-${h.headline}`;
        }
        return '';
      });

      const uniqueKeys = new Set(keys);
      expect(keys.length).toBe(uniqueKeys.size);
    });
  });

  describe('Invariant 4: Stable ordering', () => {
    it('should produce same output for same input', () => {
      const generator1 = new StoryPackGenerator();
      const generator2 = new StoryPackGenerator();

      const pack1 = generator1.generate(mockMatchData, 'test.json');
      const pack2 = generator2.generate(mockMatchData, 'test.json');

      // Compare page order (excluding timestamps)
      expect(pack1.pages.length).toBe(pack2.pages.length);
      for (let i = 0; i < pack1.pages.length; i++) {
        expect(pack1.pages[i].type).toBe(pack2.pages[i].type);
        if (pack1.pages[i].type === 'highlight' && pack2.pages[i].type === 'highlight') {
          expect((pack1.pages[i] as any).minute).toBe((pack2.pages[i] as any).minute);
        }
      }
    });
  });

  describe('Invariant 5: Fallback for empty highlights', () => {
    it('should include info page when no highlights', () => {
      const emptyData: MatchData = {
        ...mockMatchData,
        messages: [{ language: 'en', message: [] }],
      };

      const generator = new StoryPackGenerator();
      const pack = generator.generate(emptyData, 'test.json');

      const infoPages = pack.pages.filter((p) => p.type === 'info');
      expect(infoPages.length).toBeGreaterThan(0);
    });
  });

  describe('Invariant 6: created_at is ISO-8601', () => {
    it('should have valid ISO-8601 timestamp', () => {
      const generator = new StoryPackGenerator();
      const pack = generator.generate(mockMatchData, 'test.json');

      expect(() => new Date(pack.created_at).toISOString()).not.toThrow();
      expect(pack.created_at).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });
  });

  describe('Invariant 7: Source field points to input', () => {
    it('should set source to input path', () => {
      const generator = new StoryPackGenerator();
      const pack = generator.generate(mockMatchData, 'data/match_events.json');

      expect(pack.source).toBe('data/match_events.json');
      expect(pack.source.length).toBeGreaterThan(0);
    });
  });
});

describe('EventRanker', () => {
  describe('Late game bonus', () => {
    it('should rank 90th minute goal higher than 10th minute goal', () => {
      const ranker = new EventRanker();

      const earlyGoal: MatchEvent = {
        id: '1',
        comment: 'Early goal',
        timestamp: '2025-11-09T16:10:00Z',
        lastModified: '2025-11-09T16:10:00Z',
        minute: '10',
        period: '1',
        second: '0',
        time: "10'",
        type: 'goal',
      };

      const lateGoal: MatchEvent = {
        id: '2',
        comment: 'Late goal',
        timestamp: '2025-11-09T16:50:00Z',
        lastModified: '2025-11-09T16:50:00Z',
        minute: '90',
        period: '2',
        second: '0',
        time: "90'",
        type: 'goal',
      };

      const earlyScore = ranker.scoreEvent(earlyGoal);
      const lateScore = ranker.scoreEvent(lateGoal);

      expect(lateScore).toBeGreaterThan(earlyScore);
    });
  });

  describe('Event type priority', () => {
    it('should rank goals higher than attempts', () => {
      const ranker = new EventRanker();

      const goal: MatchEvent = {
        id: '1',
        comment: 'Goal',
        timestamp: '2025-11-09T16:10:00Z',
        lastModified: '2025-11-09T16:10:00Z',
        minute: '10',
        period: '1',
        second: '0',
        time: "10'",
        type: 'goal',
      };

      const attempt: MatchEvent = {
        id: '2',
        comment: 'Shot saved',
        timestamp: '2025-11-09T16:10:00Z',
        lastModified: '2025-11-09T16:10:00Z',
        minute: '10',
        period: '1',
        second: '0',
        time: "10'",
        type: 'attempt saved',
      };

      const goalScore = ranker.scoreEvent(goal);
      const attemptScore = ranker.scoreEvent(attempt);

      expect(goalScore).toBeGreaterThan(attemptScore);
    });
  });
});

describe('StoryPackValidator', () => {
  describe('Schema validation', () => {
    it('should reject pack without cover page', () => {
      const validator = new StoryPackValidator();
      const invalidPack: any = {
        story_id: 'test',
        title: 'Test',
        pages: [],
        metrics: { goals: 0, highlights: 0 },
        source: 'test.json',
        created_at: new Date().toISOString(),
      };

      const result = validator.checkInvariants(invalidPack);
      expect(result.valid).toBe(false);
    });
  });
});