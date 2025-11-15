# AI USAGE

## Where AI helped
- Code Generation :
* TypeScript type definitions: Generated comprehensive interfaces for match events, story packs, and pages
* Event ranking logic: Suggested scoring weights and late-game bonus calculation
* JSON schema validation: Set up Ajv validator with proper error handling
* Test suite structure: Created Jest tests covering all 7 invariants

- Architecture Design :
Module separation: Proposed clean separation between ranker, generator, validator, and CLI
Heuristic design: Recommended weighted scoring system with transparent explanations
Edge case handling: Identified missing fields, duplicates, out-of-order events
Data flow: Suggested pipeline from events → scoring → ranking → page generation

## Prompts or strategies that worked
- Effective Prompts :
* "Generate TypeScript interfaces for the match events JSON schema with strict typing"
Result: Clean, type-safe interfaces matching the provided data contract
Why it worked: Specific, with example JSON to reference

* "Create a ranking system that prioritizes goals over attempts, with a late-game bonus"
Result: Weighted scoring system with configurable weights
Why it worked: Clear priority hierarchy and specific bonus criteria

* "Write Jest tests that validate all 7 invariants from tests/invariants.md"
Result: Comprehensive test suite with descriptive test names
Why it worked: Referenced specific requirements document

* "Build a CLI with commander that supports --strict, --lenient, and --benchmark modes"
Result: Feature-complete CLI with proper option handling
Why it worked: Explicit feature list with library suggestion

- Strategies That Worked
Incremental refinement: Started with types, then ranker, then generator (building blocks approach)
Reference existing files: Provided schema, data samples, and requirements upfront
Ask for explanations: Requested AI to justify scoring weights and design choices
Request testable code: Emphasized need for deterministic, testable outputs

Strategies That Didn't Work

Vague requests: "Make it better", needed specific improvement areas
No context: Early attempts without providing full explaination , required rework

## Verification steps (tests, assertions, manual checks)
- Automated Tests
All 7 invariants tested:

Schema validation with Ajv
Single cover page at index 0
No duplicate highlights
Stable ordering (deterministic)
Fallback info page for empty events
Valid ISO-8601 timestamp
Source field points to input

-  Ranking logic tested:
Late game bonus verification (90th min > 10th min)
Event type priority (goals > attempts)
Score calculation accuracy

- Edge cases tested:
Empty events array
Missing player IDs
Invalid timestamps

- Manual Verification:
TypeScript compiles without errors
All imports resolve correctly
No any types (strict mode)
Error handling in all I/O operations

- Output Validation:
Generated story.json validates against schema
Cover page appears first
Highlights sorted by score then minute
No duplicate events in output
Explanations match scores

- Preview Testing:
JSON loads in preview/index.html
Images display correctly (or fallback shown)
Data Validation
Match Events:

Parsed Celtic vs Kilmarnock match correctly
Extracted 4 goals (Kenny, Tierney, Maeda, Engels)
Applied late-game bonus to 90+3' penalty
Matched player names from squad files

Asset Matching:
Fallback to placeholder when no match
Image paths resolve in preview

## Cases where you chose **not** to use AI and why
1. Final Architecture Decisions
What: Overall module structure and separation of concerns
Why: Needed to align with my understanding of production TypeScript patterns and Storyteller's likely tech stack
Approach: Drew on experience with Node.js CLIs and sports data processing
2. Test Case Selection
What: Which specific scenarios to test beyond the 7 invariants
Why: Required domain knowledge of edge cases in sports data (duplicate events, out-of-order timestamps)
Approach: Manually identified edge cases from examining match_events.json structure
3. Heuristic Tuning
What: Final weight values (goal=10, penalty=12, etc.)
Why: AI suggested ranges, but I adjusted based on what "feels right" for sports highlights
Approach: Iterated manually, considering viewer psychology and match drama
4. Error Messages
What: User-facing error messages and CLI output formatting
Why: Wanted personality and clarity that matches my communication style
Approach: Wrote messages with emojis and friendly tone (e.g., "✓ Validation passed")
5. Documentation Tone
What: Final voice and phrasing in README and DECISIONS
Why: AI tends toward formal/corporate tone, I wanted more approachable docs
Approach: Edited AI-generated content for conversational style
6. JSON Schema Interpretation
What: Understanding the anyOf construct for page types
Why: Critical to get right, needed to understand spec deeply
Approach: Read JSON Schema docs directly, validated understanding with examples
7. Performance Optimizations
What: When to cache squad lookups, deduplication strategy
Why: Required profiling and performance intuition
Approach: Wrote benchmark mode, measured, optimized hot paths manually