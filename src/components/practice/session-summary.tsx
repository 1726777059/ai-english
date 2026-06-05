"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, RotateCcw, ArrowRight } from "lucide-react";
import type { Card as CardType, ReviewResult } from "@/types";

interface SessionSummaryProps {
  cards: CardType[];
  results: ReviewResult[];
  onRetryMissed: () => void;
  onDone: () => void;
}

export function SessionSummary({
  cards,
  results,
  onRetryMissed,
  onDone,
}: SessionSummaryProps) {
  const knowCount = results.filter((r) => r === "know").length;
  const dontKnowCount = results.filter((r) => r === "dont_know").length;
  const accuracy = cards.length > 0 ? Math.round((knowCount / cards.length) * 100) : 0;

  const missedCards = cards.filter((_, i) => results[i] === "dont_know");

  const getAccuracyEmoji = () => {
    if (accuracy >= 90) return "🎉";
    if (accuracy >= 70) return "👍";
    if (accuracy >= 50) return "💪";
    return "📚";
  };

  return (
    <div className="max-w-md mx-auto space-y-6 py-8">
      {/* Score card */}
      <div className="text-center space-y-3">
        <div className="text-6xl">{getAccuracyEmoji()}</div>
        <h2 className="text-2xl font-bold">练习完成！</h2>
        <div className="flex items-center justify-center gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{knowCount}</div>
            <div className="text-xs text-muted-foreground">认识</div>
          </div>
          <div className="text-2xl text-muted-foreground">/</div>
          <div className="text-center">
            <div className="text-3xl font-bold">{cards.length}</div>
            <div className="text-xs text-muted-foreground">总计</div>
          </div>
        </div>
        <div className="flex items-center justify-center gap-2">
          <Trophy className="size-5 text-yellow-500" />
          <span className="text-lg font-semibold">{accuracy}% 正确率</span>
        </div>
      </div>

      {/* Missed cards */}
      {missedCards.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">
            需要复习的卡片 ({missedCards.length})
          </h3>
          <div className="space-y-1.5">
            {missedCards.map((card) => (
              <Card key={card.id}>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{card.english}</p>
                      <p className="text-xs text-muted-foreground">{card.chinese}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      L{card.difficulty}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        {missedCards.length > 0 && (
          <Button
            variant="outline"
            className="flex-1 gap-2"
            onClick={onRetryMissed}
          >
            <RotateCcw className="size-4" />
            复习不认识
          </Button>
        )}
        <Button className="flex-1 gap-2" onClick={onDone}>
          <ArrowRight className="size-4" />
          完成
        </Button>
      </div>
    </div>
  );
}
