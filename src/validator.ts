import Ajv2020 from "ajv/dist/2020";
import addFormats from "ajv-formats";
import * as fs from "fs";
import * as path from "path";
import { StoryPack } from "./types";

export class StoryPackValidator {
  private ajv: Ajv2020;
  private schema: any;

  constructor() {
    this.ajv = new Ajv2020({
      strict: false,
      allErrors: true
    });

    addFormats(this.ajv);

    this.schema = this.loadSchema();
  }

  private loadSchema(): any {
    const schemaPath = path.join(__dirname, "../schema/story.schema.json");
    const raw = fs.readFileSync(schemaPath, "utf-8");
    return JSON.parse(raw);
  }

  /**
   * Validate story pack against JSON schema
   */
  validate(storyPack: StoryPack): { valid: boolean; errors: string[] } {
    const validateFn = this.ajv.compile(this.schema);
    const valid = validateFn(storyPack);

    if (!valid && validateFn.errors) {
      const errors = validateFn.errors.map(
        (err) => `${err.instancePath} ${err.message}`
      );
      return { valid: false, errors };
    }

    return { valid: true, errors: [] };
  }

  /**
   * Check invariants beyond schema
   */
  checkInvariants(storyPack: StoryPack): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // 1. At least one page
    if (storyPack.pages.length === 0) {
      errors.push("Story pack must have at least one page");
    }

    // 2. First page must be a cover
    if (storyPack.pages[0]?.type !== "cover") {
      errors.push('First page must be of type "cover"');
    }

    // 3. Exactly 1 cover page
    const coverCount = storyPack.pages.filter((p) => p.type === "cover").length;
    if (coverCount !== 1) {
      errors.push(`Must have exactly one cover page, found ${coverCount}`);
    }

    // 4. No duplicate highlights
    const highlightPages = storyPack.pages.filter((p) => p.type === "highlight");
    const seen = new Set<string>();
    const duplicates: string[] = [];

    for (const page of highlightPages) {
      const key = `${page.minute}-${page.headline}`;
      if (seen.has(key)) duplicates.push(key);
      seen.add(key);
    }

    if (duplicates.length > 0) {
      errors.push(`Duplicate highlights found: ${duplicates.join(", ")}`);
    }

    // 5. created_at is ISO-8601
    try {
      new Date(storyPack.created_at).toISOString();
    } catch {
      errors.push("created_at must be valid ISO-8601 date");
    }

    // 6. source must be non-empty
    if (!storyPack.source || storyPack.source.trim().length === 0) {
      errors.push("source field must be non-empty");
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  validateFull(storyPack: StoryPack): { valid: boolean; errors: string[] } {
    const schemaCheck = this.validate(storyPack);
    const invariantCheck = this.checkInvariants(storyPack);

    return {
      valid: schemaCheck.valid && invariantCheck.valid,
      errors: [...schemaCheck.errors, ...invariantCheck.errors],
    };
  }
}
