"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { getTopic, getScenario } from "@/lib/client-store";
import { CardGrid } from "@/components/browse/card-grid";
import type { Topic, Scenario } from "@/types";

function ScenarioContent() {
  const searchParams = useSearchParams();
  const topicId = Number(searchParams.get("topicId"));
  const scenarioId = Number(searchParams.get("scenarioId"));
  const [topic, setTopic] = useState<Topic | null>(null);
  const [scenario, setScenario] = useState<Scenario | null>(null);

  useEffect(() => {
    if (topicId) setTopic(getTopic(topicId));
    if (scenarioId) setScenario(getScenario(scenarioId));
  }, [topicId, scenarioId]);

  if (!topic || !scenario) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="text-5xl mb-4">🔍</div>
        <h2 className="text-lg font-medium">页面未找到</h2>
        <Link href="/browse" className="text-primary mt-2 hover:underline">
          返回浏览
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/browse" className="hover:text-foreground transition-colors">
          浏览
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href={`/browse/topic?id=${topicId}`} className="hover:text-foreground transition-colors">
          {topic.name}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground font-medium">{scenario.name}</span>
      </nav>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{scenario.name}</h1>
          {scenario.description && (
            <p className="text-muted-foreground mt-1">{scenario.description}</p>
          )}
        </div>
        <Link
          href={`/practice?scenarioId=${scenarioId}`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          开始练习
        </Link>
      </div>

      <CardGrid scenarioId={scenarioId} />
    </div>
  );
}

export default function ScenarioPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-muted-foreground">加载中...</div>}>
      <ScenarioContent />
    </Suspense>
  );
}
