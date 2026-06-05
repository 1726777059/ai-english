/**
 * Client-side Claude API calls.
 * Uses the user's API key stored in localStorage.
 */

import { getApiKey } from "./client-store";
import { PARSE_MARKDOWN_SYSTEM_PROMPT, GENERATE_CARDS_SYSTEM_PROMPT } from "./prompts";
import type { ImportPreview, CardPreview } from "@/types";

const CLAUDE_API_URL = "https://api.anthropic.com/v1/messages";

function getKey(): string {
  const key = getApiKey();
  if (!key) throw new Error("请先在侧边栏设置 Claude API Key");
  return key;
}

/**
 * Parse markdown content into structured topics/scenarios/cards.
 * Calls the Claude API directly from the browser.
 */
export async function parseMarkdownClient(content: string): Promise<ImportPreview> {
  const apiKey = getKey();

  const response = await fetch(CLAUDE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 8000,
      system: PARSE_MARKDOWN_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Please parse the following English learning notes into structured Topic → Scenario → Flashcard hierarchy:\n\n${content}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error: ${response.status}`);
  }

  const data = await response.json();
  const text = data.content?.[0]?.text || "";

  // Extract JSON from response (may be wrapped in markdown code fences)
  let jsonText = text.trim();
  if (jsonText.startsWith("```json")) jsonText = jsonText.slice(7);
  else if (jsonText.startsWith("```")) jsonText = jsonText.slice(3);
  if (jsonText.endsWith("```")) jsonText = jsonText.slice(0, -3);
  jsonText = jsonText.trim();

  const parsed = JSON.parse(jsonText);
  if (!parsed.topics || !Array.isArray(parsed.topics)) {
    throw new Error("Invalid response structure: missing topics array");
  }
  return parsed as ImportPreview;
}

/**
 * Generate new cards for a given topic.
 * Calls the Claude API directly from the browser.
 */
export async function generateCardsClient(
  topicName: string,
  existingWords: string[],
  count: number = 10
): Promise<CardPreview[]> {
  const apiKey = getKey();

  const existingList = existingWords.length > 0
    ? `\n\nExisting cards (DO NOT duplicate):\n${existingWords.join(", ")}`
    : "";

  const response = await fetch(CLAUDE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4000,
      system: GENERATE_CARDS_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Topic: ${topicName}\nGenerate ${count} new English learning cards for this topic.${existingList}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error: ${response.status}`);
  }

  const data = await response.json();
  const text = data.content?.[0]?.text || "";

  let jsonText = text.trim();
  if (jsonText.startsWith("```json")) jsonText = jsonText.slice(7);
  else if (jsonText.startsWith("```")) jsonText = jsonText.slice(3);
  if (jsonText.endsWith("```")) jsonText = jsonText.slice(0, -3);
  jsonText = jsonText.trim();

  const parsed = JSON.parse(jsonText);
  if (!parsed.cards || !Array.isArray(parsed.cards)) {
    throw new Error("Invalid response structure: missing cards array");
  }
  return parsed.cards as CardPreview[];
}
