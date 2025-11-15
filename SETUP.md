# Quick Setup Guide

## Prerequisites
- Node.js 18+ (check with `node --version`)
- npm or yarn

## Step-by-Step Setup

### 1. Create Project Structure
mkdir storyteller-challenge
cd storyteller-challenge

# Create directories
mkdir -p src tests data assets out schema preview

### 2. Copy Files

Copy all the artifact code I provided into these locations:

storyteller-challenge/
├── src/
│   ├── types.ts          # TypeScript interfaces
│   ├── ranker.ts         # Event scoring logic
│   ├── generator.ts      # Story pack generator
│   ├── validator.ts      # Schema validation
│   └── cli.ts            # CLI entry point
├── tests/
│   └── generator.test.ts # Test suite
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript config
├── jest.config.js        # Jest config
├── .gitignore           # Git ignore rules
├── weights.json         # Custom weights
├── README.md            # Main documentation
├── DECISIONS.md         # Design decisions
└── AI_USAGE.md          # AI assistance notes


### 3. Copy Data Files

From the challenge scaffold, copy these into your project:

```bash
# Copy from scaffold to your project
cp path/to/scaffold/data/match_events.json data/
cp path/to/scaffold/data/celtic-squad.json data/
cp path/to/scaffold/data/kilmarnock-squad.json data/
cp path/to/scaffold/assets/* assets/
cp path/to/scaffold/schema/story.schema.json schema/
cp -r path/to/scaffold/preview/ preview/
```

### 4. Install Dependencies

```bash
npm install
```

This installs:
- `typescript` - Type checking
- `ajv` + `ajv-formats` - Schema validation
- `commander` - CLI framework
- `jest` + `ts-jest` - Testing
- `@types/*` - TypeScript definitions

### 5. Build and Run

```bash
# Build TypeScript
npm run build

# Generate story pack
node dist/cli.js generate

# Run tests
npm test

# View output
open preview/index.html  # macOS
# or
start preview/index.html  # Windows
# Then load out/story.json in the file picker
```

## Verification Checklist

After setup, verify everything works:

- [ ] `npm run build` completes without errors
- [ ] `npm test` shows all tests passing
- [ ] `out/story.json` is created
- [ ] `node dist/cli.js validate out/story.json` passes
- [ ] Preview loads and shows story pack correctly

## Troubleshooting

### "Cannot find module 'ajv'"
```bash
npm install ajv ajv-formats
```

### "TSError: Unable to compile TypeScript"
```bash
npm install --save-dev typescript ts-jest @types/node @types/jest
```

### "Schema validation failed"
Check that `schema/story.schema.json` exists and is valid JSON.

### "No such file or directory: data/match_events.json"
Make sure you copied the data files from the scaffold.

## Next Steps

1. **Customize weights**: Edit `weights.json` to adjust ranking
2. **Run tests**: `npm test` to verify everything works
3. **Generate pack**: `node dist/cli.js generate`
4. **View in browser**: Open `preview/index.html`
5. **Experiment**: Try different weight values, add more tests

## Development Workflow

```bash
# Watch mode for tests
npm run test:watch

# Run benchmark
npm run benchmark

# Strict validation
node dist/cli.js generate --strict

# Custom weights
node dist/cli.js generate --weights custom-weights.json
```

## File Descriptions

- **src/types.ts**: All TypeScript interfaces (MatchEvent, StoryPack, Page types)
- **src/ranker.ts**: Event scoring and ranking logic with configurable weights
- **src/generator.ts**: Main story pack generation with image matching
- **src/validator.ts**: JSON schema validation + invariant checks
- **src/cli.ts**: Command-line interface with generate/validate/benchmark commands
- **tests/generator.test.ts**: Full test suite for all 7 invariants
- **weights.json**: Configurable ranking weights

## Common Commands

```bash
npm run build           # Compile TypeScript
npm start              # Build + generate
npm test               # Run test suite
npm run test:coverage  # Coverage report
npm run validate       # Validate output
npm run benchmark      # Performance test
```

## Help

If you get stuck, check:
1. README.md for usage examples
2. DECISIONS.md for design rationale
3. Tests for expected behavior
4. Run with `--help` flag: `node dist/cli.js generate --help`