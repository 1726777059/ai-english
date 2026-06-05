"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Layers } from "lucide-react";
import type { Topic } from "@/types";

interface TopicCardProps {
  topic: Topic;
}

const TOPIC_COLORS: Record<string, string> = {
  "#6366f1": "bg-indigo-50 border-indigo-200 hover:border-indigo-300",
  "#8b5cf6": "bg-violet-50 border-violet-200 hover:border-violet-300",
  "#06b6d4": "bg-cyan-50 border-cyan-200 hover:border-cyan-300",
  "#10b981": "bg-emerald-50 border-emerald-200 hover:border-emerald-300",
  "#f59e0b": "bg-amber-50 border-amber-200 hover:border-amber-300",
  "#ef4444": "bg-red-50 border-red-200 hover:border-red-300",
};

export function TopicCard({ topic }: TopicCardProps) {
  const colorClass = TOPIC_COLORS[topic.color] || TOPIC_COLORS["#6366f1"];

  return (
    <Link href={`/browse/topic?id=${topic.id}`}>
      <Card className={`cursor-pointer transition-all hover:shadow-md border-2 ${colorClass}`}>
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className="size-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: topic.color + "20" }}
              >
                <BookOpen className="size-5" style={{ color: topic.color }} />
              </div>
              <div>
                <h3 className="font-semibold text-base">{topic.name}</h3>
                {topic.description && (
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                    {topic.description}
                  </p>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4">
            <Badge variant="secondary" className="text-xs gap-1">
              <Layers className="size-3" />
              {topic.scenario_count ?? 0} 场景
            </Badge>
            <Badge variant="outline" className="text-xs">
              {topic.card_count ?? 0} 卡片
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
