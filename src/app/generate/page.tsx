"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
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
import { Sparkles, Loader2, Save } from "lucide-react";
import { listTopics, listScenarios, createScenario, bulkCreateCards, listCards } from "@/lib/client-store";
import { generateCardsClient } from "@/lib/client-claude";
import type { Topic, CardPreview, CreateCardInput } from "@/types";

export default function GeneratePage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loadingTopics, setLoadingTopics] = useState(true);
  const [selectedTopicId, setSelectedTopicId] = useState<string>("");
  const [count, setCount] = useState(10);
  const [generating, setGenerating] = useState(false);
  const [cards, setCards] = useState<CardPreview[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTopics(listTopics());
    setLoadingTopics(false);
  }, []);

  const selectedTopic = topics.find((t) => String(t.id) === selectedTopicId);

  const handleGenerate = async () => {
    if (!selectedTopic) return;
    setGenerating(true);
    setError(null);
    setCards([]);
    setSaved(false);

    try {
      // Get existing words for this topic
      const existingCards = listCards().filter((c) => {
        const scenarios = listScenarios(selectedTopic.id);
        return scenarios.some((s) => s.id === c.scenario_id);
      });
      const existingWords = existingCards.map((c) => c.english);

      const generated = await generateCardsClient(
        selectedTopic.name,
        existingWords,
        count
      );
      setCards(generated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败");
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!selectedTopic) return;
    setSaving(true);

    try {
      // Find existing scenario or create a new one
      const scenarios = listScenarios(selectedTopic.id);
      let scenarioId: number;

      if (scenarios.length > 0) {
        scenarioId = scenarios[0].id;
      } else {
        const newScenario = createScenario({
          topic_id: selectedTopic.id,
          name: `AI 生成 - ${new Date().toLocaleDateString("zh-CN")}`,
        });
        scenarioId = newScenario.id;
      }

      const cardInputs: CreateCardInput[] = cards.map((card) => ({
        scenario_id: scenarioId,
        ...card,
      }));

      bulkCreateCards(cardInputs);
      setSaved(true);
    } catch {
      alert("保存失败，请重试");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI 生成卡片</h1>
        <p className="text-muted-foreground mt-1">
          选择一个主题，让 AI 帮你生成更多相关的英语词汇卡片
        </p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-end gap-4 flex-wrap">
            <div className="space-y-2">
              <label className="text-sm font-medium">选择主题</label>
              {loadingTopics ? (
                <Skeleton className="h-10 w-64" />
              ) : (
                <Select
                  value={selectedTopicId}
                  onValueChange={(v) => setSelectedTopicId(v || "")}
                >
                  <SelectTrigger className="w-64">
                    <SelectValue placeholder="选择主题..." />
                  </SelectTrigger>
                  <SelectContent>
                    {topics.map((topic) => (
                      <SelectItem key={topic.id} value={String(topic.id)}>
                        {topic.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">生成数量</label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={5}
                  max={20}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-32"
                />
                <span className="text-sm font-medium w-8">{count}</span>
              </div>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={!selectedTopicId || generating}
              className="gap-2"
            >
              {generating ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              {generating ? "生成中..." : "生成卡片"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {cards.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">生成的卡片 ({cards.length})</h2>
            <Button onClick={handleSave} disabled={saving || saved} className="gap-2">
              <Save className="size-4" />
              {saved ? "已保存" : saving ? "保存中..." : "全部保存"}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {cards.map((card, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold">{card.english}</p>
                      <p className="text-sm text-muted-foreground">{card.chinese}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs shrink-0">
                      L{card.difficulty}
                    </Badge>
                  </div>
                  {card.example_sentence && (
                    <p className="text-xs text-muted-foreground mt-2 italic border-l-2 border-muted pl-2">
                      {card.example_sentence}
                    </p>
                  )}
                  {card.notes && (
                    <p className="text-xs text-muted-foreground mt-1">
                      💡 {card.notes}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {!generating && cards.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
          <Sparkles className="size-12 mb-3" />
          <p>选择一个主题并点击生成，AI 将为你的学习库增加新的卡片</p>
        </div>
      )}
    </div>
  );
}
