"use client";

import { useEffect, useState } from "react";
import { ScenarioCard } from "./scenario-card";
import { Skeleton } from "@/components/ui/skeleton";
import { listScenarios } from "@/lib/client-store";
import type { Scenario } from "@/types";

interface ScenarioListProps {
  topicId: number;
}

export function ScenarioList({ topicId }: ScenarioListProps) {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const data = listScenarios(topicId);
      setScenarios(data);
    } finally {
      setLoading(false);
    }
  }, [topicId]);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }

  if (scenarios.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-4xl mb-3">📂</div>
        <h3 className="font-medium">该主题下还没有场景</h3>
        <p className="text-sm text-muted-foreground mt-1">
          导入笔记或手动创建场景来添加内容
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {scenarios.map((scenario) => (
        <ScenarioCard key={scenario.id} scenario={scenario} topicId={topicId} />
      ))}
    </div>
  );
}
