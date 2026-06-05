"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Card as CardType } from "@/types";

interface FlashcardPreviewProps {
  card: CardType;
}

const DIFFICULTY_LABELS: Record<number, string> = {
  1: "入门",
  2: "基础",
  3: "中等",
  4: "进阶",
  5: "高级",
};

const DIFFICULTY_COLORS: Record<number, string> = {
  1: "bg-green-100 text-green-700",
  2: "bg-emerald-100 text-emerald-700",
  3: "bg-yellow-100 text-yellow-700",
  4: "bg-orange-100 text-orange-700",
  5: "bg-red-100 text-red-700",
};

export function FlashcardPreview({ card }: FlashcardPreviewProps) {
  return (
    <Card className="group cursor-pointer transition-all hover:shadow-md hover:border-primary/30">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold text-base truncate">{card.english}</p>
            {card.chinese && (
              <p className="text-sm text-muted-foreground mt-0.5">{card.chinese}</p>
            )}
          </div>
          <Badge
            variant="secondary"
            className={`text-xs shrink-0 ${DIFFICULTY_COLORS[card.difficulty] || DIFFICULTY_COLORS[3]}`}
          >
            {DIFFICULTY_LABELS[card.difficulty] || "中等"}
          </Badge>
        </div>
        {card.example_sentence && (
          <p className="text-xs text-muted-foreground mt-3 italic line-clamp-2 border-l-2 border-muted pl-2">
            {card.example_sentence}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
