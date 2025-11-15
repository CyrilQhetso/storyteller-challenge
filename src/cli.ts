import { Command } from 'commander';
import * as fs from 'fs';
import { StoryPackGenerator } from './generator';
import { StoryPackValidator } from './validator';
import { RankingWeights } from './types';

const program = new Command();

program
  .name('story-generator')
  .description('Generate story packs from match events')
  .version('1.0.0');

program
  .command('generate')
  .description('Generate a story pack from match events')
  .option('-i, --input <path>', 'Input match events JSON', 'data/match_events.json')
  .option('-o, --output <path>', 'Output story pack JSON', 'out/story.json')
  .option('-n, --top <number>', 'Number of top highlights', '5')
  .option('-w, --weights <path>', 'Custom weights JSON file')
  .option('--strict', 'Enable strict validation')
  .option('--lenient', 'Enable lenient mode (skip validation)')
  .action((options) => {
    try {
      console.log('Generating story pack...\n');

      let weights: Partial<RankingWeights> | undefined;
      if (options.weights) {
        weights = JSON.parse(fs.readFileSync(options.weights, 'utf-8'));
        console.log(`✓ Loaded custom weights from ${options.weights}`);
      }

      const generator = new StoryPackGenerator(weights);

      if (fs.existsSync('data/celtic-squad.json')) {
        generator.loadSquads('data/celtic-squad.json', 'data/kilmarnock-squad.json');
        console.log('✓ Loaded squad data');
      }

      if (fs.existsSync('assets/asset_descriptions.json')) {
        generator.loadAssets('assets/asset_descriptions.json');
        console.log('✓ Loaded asset descriptions');
      }

      const topN = parseInt(options.top, 10);
      generator.generateAndSave(options.input, options.output, { topN });

      // Validate unless lenient mode
      if (!options.lenient) {
        console.log('\n🔍 Validating story pack...');
        const validator = new StoryPackValidator();
        const storyPack = JSON.parse(fs.readFileSync(options.output, 'utf-8'));
        const result = validator.validateFull(storyPack);

        if (result.valid) {
          console.log('✓ Validation passed');
        } else {
          console.error('✗ Validation failed:');
          result.errors.forEach((err) => console.error(`  - ${err}`));
          if (options.strict) {
            process.exit(1);
          }
        }
      }

      console.log('\n✨ Done! Open preview/index.html to view your story pack.');
    } catch (err) {
      console.error('Error:', err);
      process.exit(1);
    }
  });

program
  .command('validate')
  .description('Validate an existing story pack')
  .argument('<file>', 'Story pack JSON file to validate')
  .action((file) => {
    try {
      console.log(`🔍 Validating ${file}...\n`);
      const validator = new StoryPackValidator();
      const storyPack = JSON.parse(fs.readFileSync(file, 'utf-8'));
      const result = validator.validateFull(storyPack);

      if (result.valid) {
        console.log('✓ Validation passed');
        console.log(`  Pages: ${storyPack.pages.length}`);
        console.log(`  Highlights: ${storyPack.metrics.highlights}`);
      } else {
        console.error('✗ Validation failed:');
        result.errors.forEach((err) => console.error(`  - ${err}`));
        process.exit(1);
      }
    } catch (err) {
      console.error('Error:', err);
      process.exit(1);
    }
  });

program
  .command('benchmark')
  .description('Benchmark story generation')
  .option('-i, --input <path>', 'Input match events JSON', 'data/match_events.json')
  .option('-r, --runs <number>', 'Number of runs', '100')
  .action((options) => {
    try {
      const runs = parseInt(options.runs, 10);
      const generator = new StoryPackGenerator();
      const matchData = JSON.parse(fs.readFileSync(options.input, 'utf-8'));

      console.log(`🏃 Running benchmark with ${runs} iterations...\n`);

      const start = Date.now();
      for (let i = 0; i < runs; i++) {
        generator.generate(matchData, options.input);
      }
      const end = Date.now();

      const totalTime = end - start;
      const avgTime = totalTime / runs;

      console.log(`✓ Completed ${runs} runs`);
      console.log(`  Total time: ${totalTime}ms`);
      console.log(`  Average time: ${avgTime.toFixed(2)}ms`);
      console.log(`  Throughput: ${(1000 / avgTime).toFixed(2)} packs/sec`);
    } catch (err) {
      console.error('Error:', err);
      process.exit(1);
    }
  });

program.parse();