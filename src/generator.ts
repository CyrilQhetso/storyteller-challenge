import * as fs from 'fs';
import * as path from 'path';
import {
  MatchData,
  StoryPack,
  Page,
  SquadData,
  RankingWeights,
} from './types';
import { EventRanker } from './ranker';

export class StoryPackGenerator {
  private ranker: EventRanker;
  private celticSquad?: SquadData;
  private kilmarnockSquad?: SquadData;
  private assetDescriptions?: Record<string, string>;

  constructor(weights?: Partial<RankingWeights>) {
    this.ranker = new EventRanker(weights);
  }

  loadSquads(celticPath: string, kilmarnockPath: string): void {
    try {
      this.celticSquad = JSON.parse(fs.readFileSync(celticPath, 'utf-8'));
      this.kilmarnockSquad = JSON.parse(fs.readFileSync(kilmarnockPath, 'utf-8'));
    } catch (err) {
      console.warn('Could not load squad data:', err);
    }
  }

  loadAssets(assetPath: string): void {
    try {
      const data = JSON.parse(fs.readFileSync(assetPath, 'utf-8'));
      this.assetDescriptions = {};
      for (const asset of data.assets) {
        this.assetDescriptions[asset.filename] = asset.description;
      }
    } catch (err) {
      console.warn('Could not load asset descriptions:', err);
    }
  }

  /**
   * Get player name from ID
   */
  private getPlayerName(playerId: string): string {
    if (!this.celticSquad && !this.kilmarnockSquad) {
      return 'Unknown Player';
    }

    const allPlayers = [
      ...(this.celticSquad?.squad[0]?.person || []),
      ...(this.kilmarnockSquad?.squad[0]?.person || []),
    ];

    const player = allPlayers.find((p) => p.id === playerId);
    return player ? player.matchName : 'Unknown Player';
  }

  /**
   * Match an event to an image asset
   */
  private matchImage(eventType: string, playerName: string, minute: string): string {
    if (!this.assetDescriptions) {
      return '../assets/placeholder.png';
    }

    const normalisedPlayer = playerName.toLowerCase().replace(/\./g, '').trim();
    
    // Extract last name for better matching
    const nameParts = normalisedPlayer.split(' ');
    const lastName = nameParts[nameParts.length - 1];

    for (const [filename, description] of Object.entries(this.assetDescriptions)) {
      const desc = description.toLowerCase();
      
      if (eventType.includes('goal')) {
        if (desc.includes(lastName) || desc.includes(normalisedPlayer)) {
          if (desc.includes('celebrat') || desc.includes('scor')) {
            // Check for correct score mention (1-0, 2-0, 3-0, 4-0)
            const scoreMatch = desc.match(/(\d)-(\d)/);
            if (scoreMatch) {
              const goalNumber = parseInt(scoreMatch[1], 10);
              const eventMinute = parseInt(minute, 10);
              
              // Match based on approximate timing
              if (goalNumber === 1 && eventMinute < 15) return `../assets/${filename}`;
              if (goalNumber === 2 && eventMinute >= 45 && eventMinute < 60) return `../assets/${filename}`;
              if (goalNumber === 3 && eventMinute >= 75 && eventMinute < 90) return `../assets/${filename}`;
              if (goalNumber === 4 && eventMinute >= 90) return `../assets/${filename}`;
            }
          }
        }
      }
      
      if (eventType.includes('yellow') && desc.includes(lastName)) {
        return `../assets/${filename}`;
      }
    }

    for (const [filename, description] of Object.entries(this.assetDescriptions)) {
      const desc = description.toLowerCase();
      if (desc.includes(lastName) || desc.includes(normalisedPlayer)) {
        return `../assets/${filename}`;
      }
    }

    return '../assets/placeholder.png';
  }

  private extractScore(comment: string): string {
    const match = comment.match(/(\d+)[,\s-]+(\d+)/);
    return match ? `${match[1]}–${match[2]}` : '';
  }

  /**
   * Generate story pack from match data
   */
  generate(matchData: MatchData, sourcePath: string, topN: number = 5): StoryPack {
    const { matchInfo, messages } = matchData;
    
    const allEvents = messages[0]?.message || [];
    
    const rankedEvents = this.ranker.rankEvents(allEvents, topN);
    
    // Build pages
    const pages: Page[] = [];
    
    // Cover page
    const homeTeam = matchInfo.contestant.find((c) => c.position === 'home');
    const awayTeam = matchInfo.contestant.find((c) => c.position === 'away');
    const coverImage = this.assetDescriptions 
      ? '../assets/21521990.jpg'
      : 'assets/placeholder.png';
    
    pages.push({
      type: 'cover',
      headline: `${homeTeam?.name || 'Home'} vs ${awayTeam?.name || 'Away'}`,
      subheadline: `${matchInfo.venue.longName} • ${matchInfo.date}`,
      image: coverImage,
    });
    
    // Highlight pages
    if (rankedEvents.length === 0) {
      pages.push({
        type: 'info',
        headline: 'No Highlights',
        body: 'No significant events were recorded for this match.',
      });
    } else {
      for (const ranked of rankedEvents) {
        const { event, explanation } = ranked;
        const playerName = event.playerRef1 
          ? this.getPlayerName(event.playerRef1) 
          : '';
        const score = this.extractScore(event.comment);
        
        let headline = '';
        let caption = event.comment;
        
        // Create headline based on event type
        if (event.type.includes('goal')) {
          headline = `⚽ GOAL — ${playerName}`;
          caption = score || event.comment;
        } else if (event.type.includes('card')) {
          const cardType = event.type.includes('yellow') ? 'Yellow' : 'Red';
          headline = `🟨 ${cardType.toUpperCase()} CARD — ${playerName}`;
        } else if (event.type.includes('penalty won')) {
          headline = `🎯 PENALTY WON — ${playerName}`;
        } else {
          headline = event.type.toUpperCase().replace(/_/g, ' ');
        }
        
        const image = this.matchImage(event.type, playerName, event.minute);
        
        pages.push({
          type: 'highlight',
          minute: parseInt(event.minute, 10),
          headline,
          caption,
          image,
          explanation,
        });
      }
    }
  
    const finalEvent = allEvents.find((e) => e.type === 'end 14' || e.type === 'end 2');
    if (finalEvent) {
      const finalScore = this.extractScore(finalEvent.comment);
      pages.push({
        type: 'info',
        headline: 'Full-time',
        body: finalScore || finalEvent.comment,
      });
    }
    
    const goalEvents = allEvents.filter((e) => e.type.includes('goal'));
    
    // Generate story pack
    const storyPack: StoryPack = {
      pack_id: `${matchInfo.id}_${matchInfo.date.replace(/-/g, '_')}`,
      title: `Top Moments — ${homeTeam?.name || 'Home'} vs ${awayTeam?.name || 'Away'}`,
      pages,
      metrics: {
        goals: goalEvents.length,
        highlights: rankedEvents.length,
      },
      source: sourcePath,
      created_at: new Date().toISOString(),
    };
    
    return storyPack;
  }

  /**
   * Generate and save story pack to file
   */
  generateAndSave(
    inputPath: string,
    outputPath: string,
    options: { topN?: number } = {}
  ): void {
    const matchData = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
    const storyPack = this.generate(matchData, inputPath, options.topN);
    
    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    fs.writeFileSync(outputPath, JSON.stringify(storyPack, null, 2));
    console.log(`Story pack generated: ${outputPath}`);
    console.log(`  ${storyPack.metrics.highlights} highlights from ${storyPack.metrics.goals} goals`);
  }
}