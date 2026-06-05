"use client";

import { useEffect, useState } from "react";
import { TopicCard } from "./topic-card";
import { Skeleton } from "@/components/ui/skeleton";
import { listTopics } from "@/lib/client-store";
import type { Topic } from "@/types";

export function TopicList() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const data = listTopics();
      setTopics(data);
    } finally {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
    );
  }

  if (topics.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-5xl mb-4">📚</div>
        <h2 className="text-lg font-medium">还没有任何主题</h2>
        <p className="text-muted-foreground mt-1 max-w-sm">
          去「导入」页面导入你的 Markdown 笔记，AI 会自动帮你整理成主题和卡片
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {topics.map((topic) => (
        <TopicCard key={topic.id} topic={topic} />
      ))}
    </div>
  );
}
