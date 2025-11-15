# DECISIONS

## Heuristic and ranking
- I implemented a weighted scoring system that assigns points based on event importance (following the weights.example.json pattern):
* High Value Events (5-6 points):
Penalty goals: 6 (most dramatic, often decide matches)
Regular goals: 5 (core highlight material)
* Medium Value Events (3-4 points):
Penalty misses: 4 (high tension moments)
Attempts saved: 3 (goalkeeper highlights)
Shots on target: 3 (near-miss moments)
Red cards: 3 (game-changing)
* Low Value Events (1-2 points):
Attempts blocked: 2 (defensive highlights)
Yellow cards: 1 (minor disciplinary events)
* Late Game Bonus (+1 point): Events at or after the 75th minute receive a bonus because:
Higher tension/stakes
Often decisive moments
More memorable for viewers
* Max Pages: Default 7 highlights (configurable in weights.json)

* Ranking Logic is a score based selection it Calculate scores for all events, select top N by score
Chronological presentation: After selecting top highlights, sort by minute (ascending)
Deduplication: Same minute + type + player = duplicate

This ensures most important events are selected (goals, cards, etc.)
Story flows naturally from kickoff to full-time
Predictable output for same input
## Data handling (duplicates, missing fields, out‑of‑order minutes)
- Duplicates
Detection: Key = ${minute}-${type}-${playerRef1}
Resolution: First occurrence wins, subsequent ones filtered out
Rationale: Avoids repetitive slides, preserves chronological first mention

- Missing Fields
Player IDs:
Attempt lookup in squad files
Fallback to "Unknown Player" if not found
Never crash on missing data

Images:
Try to match event to asset descriptions
Fallback to ../assets/placeholder.png
Prevents broken preview experience

Timestamps:
Use current time if invalid
Always generate valid ISO-8601
Maintains schema compliance

Scores in comments:
Regex extraction: /(\d+)[,\s-]+(\d+)/
Display as "X–Y" format
Fallback to full comment if no match

- Out-of-Order minutes
Parse all events first
Score and rank independently of input order
Sort by score, then minute (for deterministic)
Output is always chronologically sensible


## Pack structure and invariants
- Page Types:
* Cover (required, index 0):
Match headline with team names
Hero image (team walking)

* Highlight (1 to N, max 7 by default):
Minute marker for timeline context
Event type + player name headline
Score or description caption
Matched image when available from assets/
Score explanation for transparency

* Info
Full-time score summary
Fallback if no highlights found

Invariants Enforced

Schema compliance: Ajv validation with JSON Schema Draft 2020-12
Single cover: Exactly one at pages[0]
Unique highlights: No exact duplicates
Stable ordering: Deterministic sort (score desc, minute asc)
No-highlights fallback: Info page when events empty
Valid ISO-8601: Created timestamp always parseable
Source tracking: Input file path recorded
## What I would do with 2 more hours
- AI-Assisted Captions 
Integrate AI API to generate natural language captions
Input: event type, players, minute, score
Output: "Kenny breaks through Kilmarnock's defense to put Celtic ahead in the 10th minute"

- Enhanced Preview UI
Add progress bar showing position in story
Display metadata panel (match stats, venue, attendance)
Touch gestures for mobile
Thumbnail strip for quick navigation

- Advanced Ranking Features
Combo events (goal + assist = higher score)
Context awareness (equalizer > opener, winner > insurance goal)
Player streaks (hat-trick bonus)
Rivalry/derby multiplier from match metadata

- Data Resilience
--strict mode: fail on any validation error
--lenient mode: continue with warnings, substitute defaults
Partial event recovery
Detailed error reporting with line numbers