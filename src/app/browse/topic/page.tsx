"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { getTopic } from "@/lib/client-store";
import { ScenarioList } from "@/components/browse/scenario-list";
import type { Topic } from "@/types";

function TopicContent() {
  const searchParams = useSearchParams();
  const topicId = Number(searchParams.get("id"));
  const [topic, setTopic] = useState<Topic | null>(null);

  useEffect(() => {
    if (topicId) setTopic(getTopic(topicId));
  }, [topicId]);

  if (!topic) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="text-5xl mb-4">🔍</div>
        <h2 className="text-lg font-medium">主题未找到</h2>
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
        <span className="text-foreground font-medium">{topic.name}</span>
      </nav>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">{topic.name}</h1>
        {topic.description && (
          <p className="text-muted-foreground mt-1">{topic.description}</p>
        )}
      </div>

      <ScenarioList topicId={topicId} />
    </div>
  );
}

export default function TopicPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-muted-foreground">加载中...</div>}>
      <TopicContent />
    </Suspense>
  );
}
