"use client";

import { cn } from "@/lib/utils";
import type { Card } from "@/types";

interface FlashcardViewerProps {
  card: Card;
  isFlipped: boolean;
  onFlip: () => void;
}

export function FlashcardViewer({ card, isFlipped, onFlip }: FlashcardViewerProps) {
  return (
    <div className="flex items-center justify-center py-8">
      <div className="card-flip-container" onClick={onFlip}>
        <div className={cn("card-flip-inner", isFlipped && "is-flipped")}>
          {/* Front: English */}
          <div className="card-flip-front select-none">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-4">
              点击翻转
            </p>
            <h2 className="text-3xl font-bold text-center leading-relaxed px-4">
              {card.english}
            </h2>
            <p className="text-xs text-muted-foreground mt-6">
              难度: {"●".repeat(card.difficulty)}{"○".repeat(5 - card.difficulty)}
            </p>
          </div>

          {/* Back: Chinese + Example */}
          <div className="card-flip-back select-none">
            <h2 className="text-2xl font-bold text-center mb-4">
              {card.chinese}
            </h2>
            {card.example_sentence && (
              <div className="text-center space-y-1">
                <p className="text-sm italic text-foreground/80">
                  &ldquo;{card.example_sentence}&rdquo;
                </p>
                {card.example_translation && (
                  <p className="text-xs text-muted-foreground">
                    {card.example_translation}
                  </p>
                )}
              </div>
            )}
            {card.notes && (
              <p className="text-xs text-muted-foreground mt-4 px-4 text-center border-t border-border/50 pt-3">
                💡 {card.notes}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
