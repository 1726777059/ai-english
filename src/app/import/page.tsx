"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UploadZone } from "@/components/import/upload-zone";
import { PasteArea } from "@/components/import/paste-area";
import { ImportPreview } from "@/components/import/import-preview";
import { ImportProgress } from "@/components/import/import-progress";
import { parseMarkdownClient } from "@/lib/client-claude";
import {
  getOrCreateTopic,
  getOrCreateScenario,
  bulkCreateCards,
} from "@/lib/client-store";
import type { ImportPreview as ImportPreviewType, CreateCardInput } from "@/types";

type Step = "input" | "parsing" | "preview" | "done";

export default function ImportPage() {
  const [step, setStep] = useState<Step>("input");
  const [preview, setPreview] = useState<ImportPreviewType | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleContent = async (content: string, _filename: string) => {
    setStep("parsing");
    setError(null);

    try {
      const data = await parseMarkdownClient(content);
      setPreview(data);
      setStep("preview");
    } catch (err) {
      setError(err instanceof Error ? err.message : "解析失败，请检查 API Key 是否正确");
      setStep("input");
    }
  };

  const handleConfirm = async () => {
    if (!preview) return;

    let topicsCreated = 0;
    let scenariosCreated = 0;
    let cardsCreated = 0;

    for (const topicPreview of preview.topics) {
      const topic = getOrCreateTopic(topicPreview.name);
      topicsCreated++;

      for (const scenarioPreview of topicPreview.scenarios) {
        const scenario = getOrCreateScenario(topic.id, scenarioPreview.name);
        scenariosCreated++;

        const cardInputs: CreateCardInput[] = scenarioPreview.cards.map((card) => ({
          scenario_id: scenario.id,
          english: card.english,
          chinese: card.chinese || "",
          example_sentence: card.example_sentence || "",
          example_translation: card.example_translation || "",
          difficulty: card.difficulty || 3,
          notes: card.notes || "",
        }));

        if (cardInputs.length > 0) {
          bulkCreateCards(cardInputs);
          cardsCreated += cardInputs.length;
        }
      }
    }

    // Trigger done state
    setStep("done");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">导入笔记</h1>
        <p className="text-muted-foreground mt-1">
          上传或粘贴 Markdown 笔记，AI 将自动整理成结构化卡片
        </p>
      </div>

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
          <p className="text-sm font-medium text-destructive">导入失败</p>
          <p className="text-sm text-destructive/80 mt-1">{error}</p>
        </div>
      )}

      {step === "input" && (
        <Tabs defaultValue="upload" className="w-full">
          <TabsList>
            <TabsTrigger value="upload">上传文件</TabsTrigger>
            <TabsTrigger value="paste">粘贴文本</TabsTrigger>
          </TabsList>
          <TabsContent value="upload" className="mt-4">
            <UploadZone onContent={handleContent} />
          </TabsContent>
          <TabsContent value="paste" className="mt-4">
            <PasteArea onContent={handleContent} />
          </TabsContent>
        </Tabs>
      )}

      {step === "parsing" && <ImportProgress />}

      {step === "preview" && preview && (
        <ImportPreview data={preview} onConfirm={handleConfirm} />
      )}

      {step === "done" && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="text-5xl mb-4">✅</div>
          <h2 className="text-xl font-semibold">导入成功！</h2>
          <p className="text-muted-foreground mt-1">
            已创建 {preview?.topics.length ?? 0} 个主题
          </p>
          <a
            href="/browse"
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90"
          >
            去浏览笔记
          </a>
        </div>
      )}

      {step === "input" && (
        <div className="text-center text-sm text-muted-foreground py-8">
          <p>
            💡 提示：如果你还没有设置 Claude API Key，请点击左下角设置按钮
          </p>
        </div>
      )}
    </div>
  );
}
