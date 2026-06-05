"use client";

import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Brain, FileText } from "lucide-react";
import { listTopics, listScenarios } from "@/lib/client-store";
import type { Topic, Scenario } from "@/types";

interface ScenarioPickerProps {
  onStart: (scenarioId: number) => void;
}

export function ScenarioPicker({ onStart }: ScenarioPickerProps) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<string>("");
  const [loadingTopics, setLoadingTopics] = useState(true);

  useEffect(() => {
    setTopics(listTopics());
    setLoadingTopics(false);
  }, []);

  useEffect(() => {
    if (!selectedTopicId) {
      setScenarios([]);
      return;
    }
    setScenarios(listScenarios(Number(selectedTopicId)));
  }, [selectedTopicId]);

  if (loadingTopics) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (topics.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-5xl mb-4">🃏</div>
        <h2 className="text-lg font-medium">还没有任何内容可以练习</h2>
        <p className="text-sm text-muted-foreground mt-1 max-w-sm">
          先去「导入」页面导入一些 Markdown 笔记，创建学习卡片后再来这里
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium whitespace-nowrap">选择主题：</label>
        <Select value={selectedTopicId} onValueChange={(v) => setSelectedTopicId(v || "")}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="先选一个主题..." />
          </SelectTrigger>
          <SelectContent>
            {topics.map((topic) => (
              <SelectItem key={topic.id} value={String(topic.id)}>
                {topic.name} ({topic.scenario_count} 场景)
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedTopicId && scenarios.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          该主题下还没有场景
        </div>
      )}

      {scenarios.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {scenarios.map((scenario) => (
            <Card
              key={scenario.id}
              className="cursor-pointer transition-all hover:shadow-md hover:border-primary/30"
              onClick={() => onStart(scenario.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <FileText className="size-5 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-medium text-sm">{scenario.name}</h4>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {scenario.card_count ?? 0} 卡
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!selectedTopicId && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Brain className="size-12 text-muted-foreground mb-3" />
          <p className="text-muted-foreground">请先选择一个主题，然后选择场景开始练习</p>
        </div>
      )}
    </div>
  );
}
