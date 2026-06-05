"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check, ChevronDown, ChevronRight, Loader2 } from "lucide-react";
import type { ImportPreview as ImportPreviewType } from "@/types";

interface ImportPreviewProps {
  data: ImportPreviewType;
  onConfirm: () => Promise<void>;
}

export function ImportPreview({ data, onConfirm }: ImportPreviewProps) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [expandedTopics, setExpandedTopics] = useState<Set<number>>(new Set([0]));
  const [expandedScenarios, setExpandedScenarios] = useState<Set<string>>(new Set());

  const toggleTopic = (idx: number) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleScenario = (key: string) => {
    setExpandedScenarios((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleConfirm = async () => {
    setSaving(true);
    try {
      await onConfirm();
      setSaved(true);
    } catch {
      alert("保存失败，请重试");
    } finally {
      setSaving(false);
    }
  };

  const totalCards = data.topics.reduce(
    (sum, t) =>
      sum + t.scenarios.reduce((s, sc) => s + sc.cards.length, 0),
    0
  );

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="size-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
          <Check className="size-8 text-green-600" />
        </div>
        <h2 className="text-xl font-semibold">导入成功！</h2>
        <p className="text-muted-foreground mt-1">
          已创建 {data.topics.length} 个主题，{totalCards} 张卡片
        </p>
        <Button className="mt-4" onClick={() => { window.location.href = "/browse"; }}>
          去浏览笔记
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-lg">AI 解析结果</h3>
          <p className="text-sm text-muted-foreground">
            {data.topics.length} 个主题 ·{" "}
            {data.topics.reduce((s, t) => s + t.scenarios.length, 0)} 个场景 ·{" "}
            {totalCards} 张卡片
          </p>
        </div>
        <Button onClick={handleConfirm} disabled={saving}>
          {saving && <Loader2 className="size-4 mr-2 animate-spin" />}
          确认保存
        </Button>
      </div>

      <div className="space-y-3">
        {data.topics.map((topic, tIdx) => (
          <Card key={tIdx}>
            <CardContent className="p-4">
              <button
                className="flex items-center gap-2 w-full text-left"
                onClick={() => toggleTopic(tIdx)}
              >
                {expandedTopics.has(tIdx) ? (
                  <ChevronDown className="size-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="size-4 text-muted-foreground" />
                )}
                <span className="font-semibold">{topic.name}</span>
                <Badge variant="secondary" className="text-xs">
                  {topic.scenarios.length} 场景
                </Badge>
              </button>

              {expandedTopics.has(tIdx) && (
                <div className="mt-3 ml-6 space-y-2">
                  {topic.scenarios.map((scenario, sIdx) => {
                    const key = `${tIdx}-${sIdx}`;
                    return (
                      <div key={key}>
                        <button
                          className="flex items-center gap-2 w-full text-left py-1"
                          onClick={() => toggleScenario(key)}
                        >
                          {expandedScenarios.has(key) ? (
                            <ChevronDown className="size-3.5 text-muted-foreground" />
                          ) : (
                            <ChevronRight className="size-3.5 text-muted-foreground" />
                          )}
                          <span className="text-sm font-medium">{scenario.name}</span>
                          <Badge variant="outline" className="text-xs">
                            {scenario.cards.length} 卡
                          </Badge>
                        </button>

                        {expandedScenarios.has(key) && (
                          <div className="ml-5 mt-1 space-y-1">
                            {scenario.cards.map((card, cIdx) => (
                              <div
                                key={cIdx}
                                className="text-sm py-1 px-2 rounded bg-muted/50 flex items-center gap-2"
                              >
                                <span className="font-medium">{card.english}</span>
                                <span className="text-muted-foreground">—</span>
                                <span className="text-muted-foreground">{card.chinese}</span>
                                <Badge variant="secondary" className="text-[10px] ml-auto">
                                  L{card.difficulty}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        )}

                        {sIdx < topic.scenarios.length - 1 && (
                          <Separator className="mt-2" />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-end">
        <Button onClick={handleConfirm} disabled={saving} size="lg">
          {saving && <Loader2 className="size-4 mr-2 animate-spin" />}
          确认保存到知识库
        </Button>
      </div>
    </div>
  );
}
