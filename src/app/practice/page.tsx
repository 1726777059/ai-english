"use client";

import { Suspense, useState, useCallback, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ScenarioPicker } from "@/components/practice/scenario-picker";
import { FlashcardViewer } from "@/components/practice/flashcard-viewer";
import { PracticeControls } from "@/components/practice/practice-controls";
import { SessionProgress } from "@/components/practice/progress-bar";
import { SessionSummary } from "@/components/practice/session-summary";
import {
  getScenario,
  getCardsDueForScenario,
  recordReview,
} from "@/lib/client-store";
import type { Card as CardType, ReviewResult, Scenario } from "@/types";

type Phase = "pick" | "practice" | "summary";

function PracticeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const preselectedScenarioId = searchParams.get("scenarioId");

  const [phase, setPhase] = useState<Phase>("pick");
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [cards, setCards] = useState<CardType[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [results, setResults] = useState<ReviewResult[]>([]);
  const [loading, setLoading] = useState(false);

  // Auto-start if scenarioId provided in URL
  useEffect(() => {
    if (preselectedScenarioId) {
      startSession(Number(preselectedScenarioId));
    }
  }, [preselectedScenarioId]);

  const startSession = async (scenarioId: number) => {
    setLoading(true);
    try {
      const sc = getScenario(scenarioId);
      if (!sc) throw new Error("Scenario not found");

      const dueCards = getCardsDueForScenario(scenarioId, 20);
      if (dueCards.length === 0) {
        // No cards with scores yet, just get all cards
        const { listCards } = await import("@/lib/client-store");
        const allCards = listCards(scenarioId);
        setCards(allCards);
      } else {
        setCards(dueCards);
      }

      setScenario(sc);
      setCurrentIndex(0);
      setIsFlipped(false);
      setResults([]);
      setPhase("practice");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to start session");
    } finally {
      setLoading(false);
    }
  };

  const handleFlip = useCallback(() => {
    if (!isFlipped) {
      setIsFlipped(true);
    }
  }, [isFlipped]);

  const handleResult = useCallback(
    (result: ReviewResult) => {
      const card = cards[currentIndex];
      if (!card) return;

      // Record result locally and update SM-2
      recordReview(card.id, result);

      const newResults = [...results, result];
      setResults(newResults);

      if (currentIndex + 1 >= cards.length) {
        setPhase("summary");
      } else {
        setCurrentIndex(currentIndex + 1);
        setIsFlipped(false);
      }
    },
    [cards, currentIndex, results]
  );

  const handleRetryMissed = useCallback(() => {
    const missedCards = cards.filter((_, i) => results[i] === "dont_know");
    setCards(missedCards.length > 0 ? missedCards : cards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setResults([]);
    setPhase("practice");
  }, [cards, results]);

  const handleDone = useCallback(() => {
    setPhase("pick");
    setScenario(null);
    setCards([]);
    setCurrentIndex(0);
    setResults([]);
    router.push("/practice");
  }, [router]);

  // Keyboard shortcuts
  useEffect(() => {
    if (phase !== "practice") return;

    const handler = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!isFlipped) handleFlip();
      } else if (e.key === "ArrowLeft" && isFlipped) {
        e.preventDefault();
        handleResult("dont_know");
      } else if (e.key === "ArrowRight" && isFlipped) {
        e.preventDefault();
        handleResult("know");
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [phase, isFlipped, handleFlip, handleResult]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">闪卡练习</h1>
        <p className="text-muted-foreground mt-1">
          {phase === "pick" && "选择一个场景开始练习"}
          {phase === "practice" && scenario && `正在练习：${scenario.name}`}
          {phase === "summary" && "练习总结"}
        </p>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">加载中...</p>
        </div>
      )}

      {!loading && phase === "pick" && (
        <ScenarioPicker onStart={startSession} />
      )}

      {!loading && phase === "practice" && cards.length > 0 && (
        <div className="max-w-2xl mx-auto space-y-6">
          <SessionProgress current={currentIndex + 1} total={cards.length} />

          <FlashcardViewer
            card={cards[currentIndex]}
            isFlipped={isFlipped}
            onFlip={handleFlip}
          />

          <PracticeControls
            onKnow={() => handleResult("know")}
            onDontKnow={() => handleResult("dont_know")}
            disabled={!isFlipped}
          />

          <div className="text-center text-xs text-muted-foreground space-x-4">
            <span>💡 点击卡片翻转</span>
            <span>
              <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px]">←</kbd> 不认识
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px]">→</kbd> 认识了
            </span>
          </div>
        </div>
      )}

      {!loading && phase === "practice" && cards.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-5xl mb-4">📭</div>
          <h2 className="text-lg font-medium">该场景还没有卡片</h2>
          <p className="text-sm text-muted-foreground mt-1">
            先去导入内容或手动添加卡片
          </p>
        </div>
      )}

      {phase === "summary" && (
        <SessionSummary
          cards={cards}
          results={results}
          onRetryMissed={handleRetryMissed}
          onDone={handleDone}
        />
      )}
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-muted-foreground">加载中...</div>}>
      <PracticeContent />
    </Suspense>
  );
}
