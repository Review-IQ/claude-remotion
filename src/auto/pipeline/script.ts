import Anthropic from "@anthropic-ai/sdk";
import { optionalEnv, requireEnv } from "./env";
import type { Brief } from "./brief";
import { type Script, type ScriptScene, scriptSchema } from "./types";

/**
 * Phase 3 — turn a Brief into a structured scene list (the "creative director").
 * Uses Claude with a forced tool call so the output is guaranteed JSON, then
 * re-validates with Zod. The static system prompt is prompt-cached.
 */

const SYSTEM = `You are a senior scriptwriter for short, punchy SaaS promotional videos.
Given a product brief, produce a scene-by-scene shooting script as a single tool call.

Rules:
- Open with an "intro" scene (product name + value prop), then a "problem" scene, then one "feature" scene per feature, optionally a "product" scene if screenshots are provided, and always close with a "cta" scene.
- narration: ONE short spoken sentence per scene (about 6-16 words). The sum of all narration should roughly fill the target duration at ~2.5 words/second. Keep every scene under ~8 seconds of speech.
- heading: a 2-5 word on-screen headline. subheading: an optional short supporting line.
- layout: "center" for intro/cta, "left" for feature scenes, "lower-third" for problem/product, "fullbleed" for purely atmospheric beats.
- visual.kind: "video" for most scenes, "image" for product/screenshot scenes (set visual.src to one of the provided screenshot paths), "slide" for the cta (clean typographic end card).
- For video scenes set visual.source:
  - footageMode "ai": source "ai" and write a vivid, CINEMATIC visual.prompt (camera move, subject, lighting, mood) — NO text/logos/UI in the prompt, just b-roll atmosphere relevant to the product's world.
  - footageMode "stock": source "stock" and write a concrete visual.query of 2-4 search keywords.
  - footageMode "hybrid": use "ai" for intro/cta hero beats and "stock" for the rest.
- Do not invent UI; only reference real product UI via the provided screenshot paths.
- Keep it on-brand for the given tone. Return 4-8 scenes total.`;

// JSON Schema for the forced tool call (mirrors src/auto/pipeline/types.ts).
const SCRIPT_TOOL_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["scenes"],
  properties: {
    scenes: {
      type: "array",
      minItems: 1,
      maxItems: 12,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "role", "narration", "layout", "visual"],
        properties: {
          id: { type: "string", description: "short kebab id, unique" },
          role: {
            type: "string",
            enum: ["intro", "problem", "feature", "product", "social-proof", "cta", "outro"],
          },
          narration: { type: "string" },
          heading: { type: "string" },
          subheading: { type: "string" },
          layout: { type: "string", enum: ["center", "lower-third", "left", "fullbleed"] },
          visual: {
            type: "object",
            additionalProperties: false,
            required: ["kind"],
            properties: {
              kind: { type: "string", enum: ["video", "image", "slide"] },
              source: { type: "string", enum: ["ai", "stock"] },
              prompt: { type: "string" },
              query: { type: "string" },
              src: { type: "string" },
            },
          },
        },
      },
    },
  },
} as const;

export async function generateScript(brief: Brief): Promise<Script> {
  const client = new Anthropic({ apiKey: requireEnv("ANTHROPIC_API_KEY") });
  const model = optionalEnv("ANTHROPIC_MODEL") ?? "claude-sonnet-4-6";

  const userText = JSON.stringify(
    {
      product: brief.product,
      valueProp: brief.valueProp,
      features: brief.features,
      audience: brief.audience,
      tone: brief.tone,
      cta: brief.cta,
      website: brief.website,
      targetSeconds: brief.targetSeconds,
      footageMode: brief.footageMode,
      screenshots: brief.brandAssets.screenshots ?? [],
    },
    null,
    2,
  );

  const msg = await client.messages.create({
    model,
    max_tokens: 2048,
    system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
    tools: [
      {
        name: "emit_script",
        description: "Emit the finished promo video script.",
        input_schema: SCRIPT_TOOL_SCHEMA as unknown as Anthropic.Tool.InputSchema,
      },
    ],
    tool_choice: { type: "tool", name: "emit_script" },
    messages: [
      {
        role: "user",
        content: `Write the promo script for this brief:\n\n${userText}`,
      },
    ],
  });

  const toolUse = msg.content.find((c) => c.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    throw new Error("Script generation did not return a tool call");
  }
  return scriptSchema.parse(toolUse.input);
}

/**
 * Offline template used by `--dry-run` (no API key / no spend). Produces a
 * sensible structure straight from the brief so the rest of the pipeline can
 * be exercised end-to-end.
 */
export function templateScript(brief: Brief): Script {
  const scenes: ScriptScene[] = [];
  scenes.push({
    id: "intro",
    role: "intro",
    narration: `Meet ${brief.product}. ${brief.valueProp}`,
    heading: brief.product,
    subheading: brief.valueProp,
    layout: "center",
    visual: { kind: "video", source: "ai", prompt: `cinematic establishing shot evoking ${brief.product}` },
  });
  scenes.push({
    id: "problem",
    role: "problem",
    narration: `Teams waste hours on the things ${brief.product} makes effortless.`,
    heading: "There's a better way",
    layout: "lower-third",
    visual: { kind: "video", source: "stock", query: "busy office work" },
  });
  brief.features.slice(0, 4).forEach((feature, i) => {
    scenes.push({
      id: `feature-${i + 1}`,
      role: "feature",
      narration: `${feature}.`,
      heading: feature,
      layout: "left",
      visual: { kind: "video", source: "ai", prompt: `cinematic b-roll representing "${feature}"` },
    });
  });
  const shot = brief.brandAssets.screenshots?.[0];
  if (shot) {
    scenes.push({
      id: "product",
      role: "product",
      narration: "See it in action.",
      heading: "See it in action",
      layout: "lower-third",
      visual: { kind: "image", src: shot },
    });
  }
  scenes.push({
    id: "cta",
    role: "cta",
    narration: brief.cta,
    heading: brief.cta,
    subheading: brief.website,
    layout: "center",
    visual: { kind: "slide" },
  });
  return scriptSchema.parse({ scenes });
}
