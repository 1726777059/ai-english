/**
 * Client-side storage using localStorage.
 * Mirrors the server-side repository APIs for seamless migration.
 */

import type {
  Topic,
  Scenario,
  Card,
  CardWithScores,
  CardScore,
  ReviewRecord,
  ReviewResult,
  SM2State,
  SM2Result,
  ImportRecord,
  ImportPreview,
  CreateTopicInput,
  UpdateTopicInput,
  CreateScenarioInput,
  UpdateScenarioInput,
  CreateCardInput,
  UpdateCardInput,
  SearchResults,
  Stats,
} from "@/types";

const KEYS = {
  topics: "ai-english:topics",
  scenarios: "ai-english:scenarios",
  cards: "ai-english:cards",
  cardScores: "ai-english:card-scores",
  reviews: "ai-english:reviews",
  imports: "ai-english:imports",
  apiKey: "ai-english:api-key",
  nextId: "ai-english:next-id",
};

// ===== Helpers =====

function nextId(): number {
  const current = Number(localStorage.getItem(KEYS.nextId) || "1");
  localStorage.setItem(KEYS.nextId, String(current + 1));
  return current;
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function now(): string {
  return new Date().toISOString().replace("T", " ").slice(0, 19);
}

// ===== API Key =====

export function getApiKey(): string | null {
  return localStorage.getItem(KEYS.apiKey);
}

export function setApiKey(key: string): void {
  localStorage.setItem(KEYS.apiKey, key);
}

export function clearApiKey(): void {
  localStorage.removeItem(KEYS.apiKey);
}

// ===== SM-2 Algorithm =====

export function sm2Calculate(current: SM2State, quality: number): SM2Result {
  let { easeFactor, intervalDays, repetitions } = current;

  if (quality >= 3) {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions++;
  } else {
    repetitions = 0;
    intervalDays = 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;

  const nextReviewDate = new Date(
    Date.now() + intervalDays * 24 * 60 * 60 * 1000
  ).toISOString().replace("T", " ").slice(0, 19);

  return { easeFactor, intervalDays, repetitions, nextReviewDate };
}

export function qualityFromResult(result: ReviewResult): number {
  return result === "know" ? 4 : 1;
}

// ===== Topics =====

export function listTopics(): Topic[] {
  const topics = load<Topic[]>(KEYS.topics, []);
  const scenarios = load<Scenario[]>(KEYS.scenarios, []);
  const cards = load<Card[]>(KEYS.cards, []);

  return topics
    .map((t) => {
      const topicScenarios = scenarios.filter((s) => s.topic_id === t.id);
      const topicCards = cards.filter((c) =>
        topicScenarios.some((s) => s.id === c.scenario_id)
      );
      return {
        ...t,
        scenario_count: topicScenarios.length,
        card_count: topicCards.length,
      };
    })
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
}

export function getTopic(id: number): Topic | null {
  return listTopics().find((t) => t.id === id) || null;
}

export function getTopicByName(name: string): Topic | null {
  const topics = load<Topic[]>(KEYS.topics, []);
  return topics.find((t) => t.name === name) || null;
}

export function createTopic(input: CreateTopicInput): Topic {
  const topics = load<Topic[]>(KEYS.topics, []);
  const topic: Topic = {
    id: nextId(),
    name: input.name,
    description: input.description || "",
    color: input.color || "#6366f1",
    sort_order: topics.length,
    created_at: now(),
    updated_at: now(),
    scenario_count: 0,
    card_count: 0,
  };
  topics.push(topic);
  save(KEYS.topics, topics);
  return topic;
}

export function updateTopic(id: number, input: UpdateTopicInput): Topic | null {
  const topics = load<Topic[]>(KEYS.topics, []);
  const idx = topics.findIndex((t) => t.id === id);
  if (idx === -1) return null;

  if (input.name !== undefined) topics[idx].name = input.name;
  if (input.description !== undefined) topics[idx].description = input.description;
  if (input.color !== undefined) topics[idx].color = input.color;
  topics[idx].updated_at = now();

  save(KEYS.topics, topics);
  return getTopic(id);
}

export function deleteTopic(id: number): boolean {
  const topics = load<Topic[]>(KEYS.topics, []);
  const filtered = topics.filter((t) => t.id !== id);
  if (filtered.length === topics.length) return false;
  save(KEYS.topics, filtered);

  // Cascade delete scenarios and cards
  const scenarios = load<Scenario[]>(KEYS.scenarios, []);
  const toDelete = scenarios.filter((s) => s.topic_id === id);
  const scenarioIds = new Set(toDelete.map((s) => s.id));
  save(KEYS.scenarios, scenarios.filter((s) => !scenarioIds.has(s.id)));

  const cards = load<Card[]>(KEYS.cards, []);
  save(KEYS.cards, cards.filter((c) => !scenarioIds.has(c.scenario_id)));

  const scores = load<CardScore[]>(KEYS.cardScores, []);
  save(KEYS.cardScores, scores.filter((cs) => cards.some((c) => c.id === cs.card_id)));

  return true;
}

export function getOrCreateTopic(name: string): Topic {
  const existing = getTopicByName(name);
  if (existing) return existing;
  return createTopic({ name });
}

// ===== Scenarios =====

export function listScenarios(topicId?: number): Scenario[] {
  const scenarios = load<Scenario[]>(KEYS.scenarios, []);
  const cards = load<Card[]>(KEYS.cards, []);

  return (topicId ? scenarios.filter((s) => s.topic_id === topicId) : scenarios)
    .map((s) => ({
      ...s,
      card_count: cards.filter((c) => c.scenario_id === s.id).length,
    }))
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
}

export function getScenario(id: number): Scenario | null {
  return listScenarios().find((s) => s.id === id) || null;
}

export function createScenario(input: CreateScenarioInput): Scenario {
  const scenarios = load<Scenario[]>(KEYS.scenarios, []);
  const scenario: Scenario = {
    id: nextId(),
    topic_id: input.topic_id,
    name: input.name,
    description: input.description || "",
    sort_order: scenarios.filter((s) => s.topic_id === input.topic_id).length,
    created_at: now(),
    updated_at: now(),
    card_count: 0,
  };
  scenarios.push(scenario);
  save(KEYS.scenarios, scenarios);
  return scenario;
}

export function updateScenario(id: number, input: UpdateScenarioInput): Scenario | null {
  const scenarios = load<Scenario[]>(KEYS.scenarios, []);
  const idx = scenarios.findIndex((s) => s.id === id);
  if (idx === -1) return null;

  if (input.name !== undefined) scenarios[idx].name = input.name;
  if (input.description !== undefined) scenarios[idx].description = input.description;
  scenarios[idx].updated_at = now();

  save(KEYS.scenarios, scenarios);
  return getScenario(id);
}

export function deleteScenario(id: number): boolean {
  const scenarios = load<Scenario[]>(KEYS.scenarios, []);
  const filtered = scenarios.filter((s) => s.id !== id);
  if (filtered.length === scenarios.length) return false;
  save(KEYS.scenarios, filtered);

  // Cascade delete cards
  const cards = load<Card[]>(KEYS.cards, []);
  save(KEYS.cards, cards.filter((c) => c.scenario_id !== id));

  return true;
}

export function getOrCreateScenario(topicId: number, name: string): Scenario {
  const scenarios = load<Scenario[]>(KEYS.scenarios, []);
  const existing = scenarios.find((s) => s.topic_id === topicId && s.name === name);
  if (existing) return { ...existing, card_count: 0 };
  return createScenario({ topic_id: topicId, name });
}

// ===== Cards =====

export function listCards(scenarioId?: number): Card[] {
  const cards = load<Card[]>(KEYS.cards, []);
  return (scenarioId ? cards.filter((c) => c.scenario_id === scenarioId) : cards)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getCard(id: number): Card | null {
  return listCards().find((c) => c.id === id) || null;
}

export function getCardWithScores(id: number): CardWithScores | null {
  const card = getCard(id);
  if (!card) return null;

  const scores = load<CardScore[]>(KEYS.cardScores, []);
  const score = scores.find((cs) => cs.card_id === id);
  const reviews = load<ReviewRecord[]>(KEYS.reviews, []);
  const cardReviews = reviews.filter((r) => r.card_id === id);

  return {
    ...card,
    ease_factor: score?.ease_factor ?? 2.5,
    interval_days: score?.interval_days ?? 1,
    repetitions: score?.repetitions ?? 0,
    next_review_date: score?.next_review_date ?? card.created_at,
    last_reviewed_at: score?.last_reviewed_at ?? null,
    total_reviews: cardReviews.length,
    dont_know_count: cardReviews.filter((r) => r.result === "dont_know").length,
  };
}

export function getCardsDueForScenario(scenarioId: number, limit: number = 20): CardWithScores[] {
  const cards = listCards(scenarioId);
  const withScores = cards
    .map((c) => getCardWithScores(c.id)!)
    .filter(Boolean)
    .sort((a, b) => {
      // Sort: dont_know_count DESC, next_review_date ASC
      if (b.dont_know_count !== a.dont_know_count)
        return b.dont_know_count - a.dont_know_count;
      return a.next_review_date.localeCompare(b.next_review_date);
    });

  // Shuffle among equal priority and limit
  return withScores.slice(0, limit);
}

export function createCard(input: CreateCardInput): Card {
  const cards = load<Card[]>(KEYS.cards, []);
  const card: Card = {
    id: nextId(),
    scenario_id: input.scenario_id,
    english: input.english,
    chinese: input.chinese || "",
    example_sentence: input.example_sentence || "",
    example_translation: input.example_translation || "",
    difficulty: input.difficulty || 3,
    notes: input.notes || "",
    created_at: now(),
    updated_at: now(),
  };
  cards.push(card);
  save(KEYS.cards, cards);

  // Create initial card_scores entry
  createCardScore(card.id);

  return card;
}

export function updateCard(id: number, input: UpdateCardInput): Card | null {
  const cards = load<Card[]>(KEYS.cards, []);
  const idx = cards.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  if (input.english !== undefined) cards[idx].english = input.english;
  if (input.chinese !== undefined) cards[idx].chinese = input.chinese;
  if (input.example_sentence !== undefined) cards[idx].example_sentence = input.example_sentence;
  if (input.example_translation !== undefined) cards[idx].example_translation = input.example_translation;
  if (input.difficulty !== undefined) cards[idx].difficulty = input.difficulty;
  if (input.notes !== undefined) cards[idx].notes = input.notes;
  cards[idx].updated_at = now();

  save(KEYS.cards, cards);
  return cards[idx];
}

export function deleteCard(id: number): boolean {
  const cards = load<Card[]>(KEYS.cards, []);
  const filtered = cards.filter((c) => c.id !== id);
  if (filtered.length === cards.length) return false;
  save(KEYS.cards, filtered);

  // Clean up scores and reviews
  const scores = load<CardScore[]>(KEYS.cardScores, []);
  save(KEYS.cardScores, scores.filter((cs) => cs.card_id !== id));

  const reviews = load<ReviewRecord[]>(KEYS.reviews, []);
  save(KEYS.reviews, reviews.filter((r) => r.card_id !== id));

  return true;
}

export function searchCards(query: string): Card[] {
  const cards = load<Card[]>(KEYS.cards, []);
  const q = query.toLowerCase();
  return cards
    .filter(
      (c) =>
        c.english.toLowerCase().includes(q) ||
        c.chinese.includes(q) ||
        c.example_sentence.toLowerCase().includes(q)
    )
    .slice(0, 50);
}

export function bulkCreateCards(inputs: CreateCardInput[]): Card[] {
  return inputs.map((input) => createCard(input));
}

// ===== Card Scores =====

function createCardScore(cardId: number): CardScore {
  const scores = load<CardScore[]>(KEYS.cardScores, []);
  const score: CardScore = {
    id: nextId(),
    card_id: cardId,
    ease_factor: 2.5,
    interval_days: 1,
    repetitions: 0,
    next_review_date: now(),
    last_reviewed_at: null,
  };
  scores.push(score);
  save(KEYS.cardScores, scores);
  return score;
}

export function getCardScore(cardId: number): CardScore | null {
  const scores = load<CardScore[]>(KEYS.cardScores, []);
  return scores.find((s) => s.card_id === cardId) || null;
}

export function updateCardScore(
  cardId: number,
  updated: SM2Result
): CardScore {
  const scores = load<CardScore[]>(KEYS.cardScores, []);
  const idx = scores.findIndex((s) => s.card_id === cardId);

  const score: CardScore = {
    id: idx >= 0 ? scores[idx].id : nextId(),
    card_id: cardId,
    ease_factor: updated.easeFactor,
    interval_days: updated.intervalDays,
    repetitions: updated.repetitions,
    next_review_date: updated.nextReviewDate,
    last_reviewed_at: now(),
  };

  if (idx >= 0) {
    scores[idx] = score;
  } else {
    scores.push(score);
  }

  save(KEYS.cardScores, scores);
  return score;
}

// ===== Reviews =====

export function insertReview(cardId: number, result: ReviewResult): ReviewRecord {
  const reviews = load<ReviewRecord[]>(KEYS.reviews, []);
  const record: ReviewRecord = {
    id: nextId(),
    card_id: cardId,
    result,
    reviewed_at: now(),
  };
  reviews.push(record);
  save(KEYS.reviews, reviews);
  return record;
}

export function recordReview(cardId: number, result: ReviewResult): void {
  // 1. Record in history
  insertReview(cardId, result);

  // 2. Get current SM-2 state
  const score = getCardScore(cardId);
  const currentState: SM2State = score
    ? {
        easeFactor: score.ease_factor,
        intervalDays: score.interval_days,
        repetitions: score.repetitions,
      }
    : { easeFactor: 2.5, intervalDays: 1, repetitions: 0 };

  // 3. Calculate new state
  const quality = qualityFromResult(result);
  const updated = sm2Calculate(currentState, quality);

  // 4. Update card_scores
  updateCardScore(cardId, updated);
}

// ===== Imports =====

export function createImportRecord(
  filename: string,
  contentHash: string,
  rawContent: string
): ImportRecord {
  const imports = load<ImportRecord[]>(KEYS.imports, []);
  const record: ImportRecord = {
    id: nextId(),
    filename,
    content_hash: contentHash,
    raw_content: rawContent,
    parsed_json: null,
    status: "pending",
    topics_created: 0,
    scenarios_created: 0,
    cards_created: 0,
    error_message: null,
    created_at: now(),
  };
  imports.push(record);
  save(KEYS.imports, imports);
  return record;
}

export function findImportByHash(hash: string): ImportRecord | null {
  const imports = load<ImportRecord[]>(KEYS.imports, []);
  return imports.find((i) => i.content_hash === hash) || null;
}

// ===== Search =====

export function searchAll(query: string): SearchResults {
  const q = query.toLowerCase();

  const topics = load<Topic[]>(KEYS.topics, [])
    .filter((t) => t.name.includes(query) || t.description.includes(query))
    .slice(0, 5);

  const scenarios = load<Scenario[]>(KEYS.scenarios, [])
    .filter((s) => s.name.includes(query) || s.description.includes(query))
    .slice(0, 5);

  const cards = searchCards(query);

  return { topics, scenarios, cards };
}

// ===== Stats =====

export function getStats(): Stats {
  const topics = load<Topic[]>(KEYS.topics, []);
  const scenarios = load<Scenario[]>(KEYS.scenarios, []);
  const cards = load<Card[]>(KEYS.cards, []);
  const scores = load<CardScore[]>(KEYS.cardScores, []);
  const reviews = load<ReviewRecord[]>(KEYS.reviews, []);

  const today = new Date().toISOString().slice(0, 10);

  const cardsReviewedToday = reviews.filter(
    (r) => r.reviewed_at.slice(0, 10) === today
  ).length;

  const cardsDueToday = scores.filter(
    (s) => s.next_review_date.slice(0, 10) <= today
  ).length;

  const masteredCount = scores.filter(
    (s) => s.ease_factor >= 2.5 && s.repetitions >= 1
  ).length;

  const masteryPercent = cards.length > 0 ? Math.round((masteredCount / cards.length) * 100) : 0;

  const topicBreakdown = topics.map((t) => {
    const topicScenarios = scenarios.filter((s) => s.topic_id === t.id);
    const topicCards = cards.filter((c) =>
      topicScenarios.some((s) => s.id === c.scenario_id)
    );
    const mastered = topicCards.filter((c) =>
      scores.some((s) => s.card_id === c.id && s.ease_factor >= 2.5 && s.repetitions >= 1)
    ).length;

    return {
      topic_id: t.id,
      topic_name: t.name,
      card_count: topicCards.length,
      mastered_count: mastered,
    };
  });

  return {
    total_cards: cards.length,
    total_topics: topics.length,
    total_scenarios: scenarios.length,
    cards_reviewed_today: cardsReviewedToday,
    cards_due_today: cardsDueToday,
    mastery_percent: masteryPercent,
    topic_breakdown: topicBreakdown,
  };
}
