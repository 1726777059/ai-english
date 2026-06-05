// ===== Core Entities =====

export interface Topic {
  id: number;
  name: string;
  description: string;
  color: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
  // computed
  scenario_count?: number;
  card_count?: number;
}

export interface Scenario {
  id: number;
  topic_id: number;
  name: string;
  description: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
  // computed
  card_count?: number;
}

export interface Card {
  id: number;
  scenario_id: number;
  english: string;
  chinese: string;
  example_sentence: string;
  example_translation: string;
  difficulty: number; // 1-5
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface CardWithScores extends Card {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review_date: string;
  last_reviewed_at: string | null;
  total_reviews: number;
  dont_know_count: number;
}

// ===== Spaced Repetition =====

export interface CardScore {
  id: number;
  card_id: number;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review_date: string;
  last_reviewed_at: string | null;
}

export interface SM2State {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
}

export interface SM2Result extends SM2State {
  nextReviewDate: string;
}

export type ReviewResult = "know" | "dont_know";

export interface ReviewRecord {
  id: number;
  card_id: number;
  result: ReviewResult;
  reviewed_at: string;
}

// ===== Import =====

export type ImportStatus = "pending" | "parsed" | "confirmed" | "error";

export interface ImportRecord {
  id: number;
  filename: string;
  content_hash: string;
  raw_content: string;
  parsed_json: string | null;
  status: ImportStatus;
  topics_created: number;
  scenarios_created: number;
  cards_created: number;
  error_message: string | null;
  created_at: string;
}

// ===== Import Preview (AI response) =====

export interface CardPreview {
  english: string;
  chinese: string;
  example_sentence: string;
  example_translation: string;
  difficulty: number;
  notes: string;
}

export interface ScenarioPreview {
  name: string;
  description?: string;
  cards: CardPreview[];
}

export interface TopicPreview {
  name: string;
  description?: string;
  color?: string;
  scenarios: ScenarioPreview[];
}

export interface ImportPreview {
  importId?: string;
  topics: TopicPreview[];
}

// ===== API Request/Response =====

export interface CreateTopicInput {
  name: string;
  description?: string;
  color?: string;
}

export interface UpdateTopicInput {
  name?: string;
  description?: string;
  color?: string;
}

export interface CreateScenarioInput {
  topic_id: number;
  name: string;
  description?: string;
}

export interface UpdateScenarioInput {
  name?: string;
  description?: string;
}

export interface CreateCardInput {
  scenario_id: number;
  english: string;
  chinese?: string;
  example_sentence?: string;
  example_translation?: string;
  difficulty?: number;
  notes?: string;
}

export interface UpdateCardInput {
  english?: string;
  chinese?: string;
  example_sentence?: string;
  example_translation?: string;
  difficulty?: number;
  notes?: string;
}

export interface GenerateCardsInput {
  topic_id: number;
  topic_name: string;
  count?: number;
}

export interface ReviewInput {
  card_id: number;
  result: ReviewResult;
}

export interface ImportParseInput {
  content: string;
  filename?: string;
}

export interface ImportConfirmInput {
  import_id?: string;
  data: ImportPreview;
}

// ===== Stats =====

export interface Stats {
  total_cards: number;
  total_topics: number;
  total_scenarios: number;
  cards_reviewed_today: number;
  cards_due_today: number;
  mastery_percent: number;
  topic_breakdown: {
    topic_id: number;
    topic_name: string;
    card_count: number;
    mastered_count: number;
  }[];
}

// ===== Search =====

export interface SearchResults {
  topics: Topic[];
  scenarios: Scenario[];
  cards: Card[];
}
