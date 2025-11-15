# Storyteller Challenge - Story Pack Generator

A TypeScript CLI tool that converts match events into Story Packs (JSON bundles of Pages) with ranked highlights.

## Start by 
- Install dependencies
npm install

- Generate story pack
npm run build
node dist/cli.js generate

- Run tests
npm test

- View in preview
- Open preview/index.html in browser and load out/story.json

## Features

**Core Requirements**
- CLI tool that converts `data/match_events.json` → `out/story.json`
- Heuristic-based ranking (goals=5, penalty goals=6, cards, attempts)
- Cover Page + N top highlights + final info Page
- Stable ordering, no duplicates
- Fallback Page for empty events
- 3+ tests guarding key invariants
- Follows `schema/story.schema.json`

**Stretch Goals**
- Tunable ranking with custom `weights.json`
- Per-Page explanations showing score breakdown
- Image matching from `assets/asset_descriptions.json`
- Player name lookups from squad data
- `--strict` and `--lenient` validation modes
- `--benchmark` mode for performance testing

## Usage

### Basic Generation
node dist/cli.js generate


### With Options
node dist/cli.js generate \
  --input data/match_events.json \
  --output out/story.json \
  --top 5 \
  --strict


### Custom Weights

Create `weights.json`:
json
{
  "goal": 15,
  "penalty_goal": 20,
  "late_game_bonus": 3
}

Then run:

node dist/cli.js generate --weights weights.json

### Validation

node dist/cli.js validate out/story.json


### Benchmark

node dist/cli.js benchmark --runs 100

## Architecture

src/
├── types.ts       # TypeScript interfaces
├── ranker.ts      # Event scoring and ranking
├── generator.ts   # Story pack generation
├── validator.ts   # Schema + invariant validation
└── cli.ts         # Command line interface

tests/
└── generator.test.ts  # Jest tests for invariants

schema/
└── story.schema.json  # JSON schema validation

## Ranking Heuristic

Events are scored based on type and timing (following `weights.json` format):

| Event Type | Base Score | Late Game Bonus (75+ min) |
|------------|------------|---------------------------|
|Penalty Goal|    6       | +1 |
| Goal       |    5       | +1 |
|Penalty Missed|  4       | +1 |
|Attempt Saved |  3       | +1 |
|Shot on Target|  3       | +1 |
| Red Card   |    3       | +1 |
|Attempt Blocked| 2       | +1 |
|Yellow Card |    1       | +1 |

**Selection**: Events are scored and top N are selected by highest score.

**Presentation**: Selected highlights are then sorted chronologically (minute ascending) so the story flows naturally from kickoff to full-time.

**Deduplication**: Events with identical minute + type + player are deduplicated.

**Max Pages**: Default 7 highlights (configurable via `weights.json`).

## Tests

Run the test suite:

npm test


Tests cover all 7 invariants from `tests/invariants.md`:

1. Pack validates against JSON schema
2. Exactly one cover page at index 0
3. No duplicate highlights
4. Stable, deterministic ordering
5. Fallback "no highlights" page
6. Valid ISO-8601 timestamp
7. Source field points to input

Plus additional tests for:
- Late game bonus ranking
- Event type priority
- Player name resolution
- Image matching

## Preview

Open `preview/index.html` in your browser and use the file picker to load `out/story.json`.

The preview includes:
- Cover Page with match details
- Highlight Pages with minute markers
- Score explanations (if available)
- Progress dots showing position
- Keyboard navigation (arrow keys)
- Final info Page

## Data Flow

match_events.json
    ↓
[Extract Events]
    ↓
[Score & Rank] → Top N highlights
    ↓
[Build Pages] → Cover + Highlights + Info
    ↓
[Validate] → Schema + Invariants
    ↓
story.json

## Edge Cases Handled

1. **Empty events** → Info page with "No highlights"
2. **Missing player IDs** → "Unknown Player" fallback
3. **Missing images** → `../assets/placeholder.png`
4. **Duplicate events** → Deduplicated by minute+type+player
5. **Out-of-order events** → Sorted by score then minute
6. **Invalid dates** → Current timestamp as fallback

## Scripts

- `npm run build` - Compile TypeScript
- `npm start` - Build and generate story pack
- `npm test` - Run test suite
- `npm run test:coverage` - Generate coverage report
- `npm run validate` - Validate output
- `npm run benchmark` - Performance test

## Dependencies

**Runtime:**
- `ajv` + `ajv-formats` - JSON schema validation
- `commander` - CLI framework

**Development:**
- `typescript` - Type checking
- `jest` + `ts-jest` - Testing
- `@types/*` - TypeScript definitions

## Requirements

- Node.js 18+
- TypeScript 5+

## Project Structure

.
├── src/              # TypeScript source
├── tests/            # Jest tests
├── data/             # Input data
├── out/              # Generated output
├── assets/           # Match images
├── preview/          # HTML preview
├── schema/           # JSON schema
├── package.json
├── tsconfig.json
├── jest.config.js
├── README.md         
├── DECISIONS.md      # Design decisions
└── AI_USAGE.md       # AI assistance notes
