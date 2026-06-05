"use client";

import { useEffect, useState } from "react";
import { FlashcardPreview } from "./flashcard-preview";
import { Skeleton } from "@/components/ui/skeleton";
import { listCards } from "@/lib/client-store";
import type { Card as CardType } from "@/types";

interface CardGridProps {
  scenarioId: number;
}

export function CardGrid({ scenarioId }: CardGridProps) {
  const [cards, setCards] = useState<CardType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const data = listCards(scenarioId);
      setCards(data);
    } finally {
      setLoading(false);
    }
  }, [scenarioId]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-4xl mb-3">🃏</div>
        <h3 className="font-medium">该场景下还没有卡片</h3>
        <p className="text-sm text-muted-foreground mt-1">
          导入笔记或手动添加卡片来开始学习
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
      {cards.map((card) => (
        <FlashcardPreview key={card.id} card={card} />
      ))}
    </div>
  );
}
