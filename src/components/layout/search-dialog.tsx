"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Layers, FileText, BookOpen } from "lucide-react";
import { searchAll } from "@/lib/client-store";
import type { SearchResults } from "@/types";

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (query.trim().length >= 2) {
      setResults(searchAll(query));
    } else {
      setResults(null);
    }
  }, [query]);

  // Reset on close
  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults(null);
    }
  }, [open]);

  const hasResults =
    results &&
    (results.topics.length > 0 ||
      results.scenarios.length > 0 ||
      results.cards.length > 0);

  const totalResults = results
    ? results.topics.length + results.scenarios.length + results.cards.length
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="sr-only">搜索</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            className="pl-9 h-11"
            placeholder="搜索单词、短语、主题..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>

        <div className="min-h-[100px] max-h-[400px] overflow-y-auto">
          {query.length < 2 && (
            <p className="text-sm text-muted-foreground text-center py-8">
              输入至少 2 个字符开始搜索
            </p>
          )}

          {query.length >= 2 && !hasResults && (
            <p className="text-sm text-muted-foreground text-center py-8">
              没有找到匹配的结果
            </p>
          )}

          {hasResults && (
            <div className="space-y-4 mt-2">
              {results!.topics.length > 0 && (
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground uppercase mb-2 flex items-center gap-1.5">
                    <BookOpen className="size-3" /> 主题
                  </h4>
                  {results!.topics.map((topic) => (
                    <button
                      key={topic.id}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-muted text-sm font-medium flex items-center gap-2"
                      onClick={() => {
                        router.push(`/browse/topic?id=${topic.id}`);
                        onOpenChange(false);
                      }}
                    >
                      {topic.name}
                      <Badge variant="secondary" className="text-[10px]">主题</Badge>
                    </button>
                  ))}
                </div>
              )}

              {results!.scenarios.length > 0 && (
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground uppercase mb-2 flex items-center gap-1.5">
                    <Layers className="size-3" /> 场景
                  </h4>
                  {results!.scenarios.map((scenario) => (
                    <button
                      key={scenario.id}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-muted text-sm font-medium flex items-center gap-2"
                      onClick={() => {
                        router.push(`/browse/scenario?topicId=${scenario.topic_id}&scenarioId=${scenario.id}`);
                        onOpenChange(false);
                      }}
                    >
                      {scenario.name}
                      <Badge variant="secondary" className="text-[10px]">场景</Badge>
                    </button>
                  ))}
                </div>
              )}

              {results!.cards.length > 0 && (
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground uppercase mb-2 flex items-center gap-1.5">
                    <FileText className="size-3" /> 卡片
                  </h4>
                  {results!.cards.map((card) => (
                    <div
                      key={card.id}
                      className="px-3 py-2 rounded-lg hover:bg-muted text-sm"
                    >
                      <span className="font-medium">{card.english}</span>
                      {card.chinese && (
                        <span className="text-muted-foreground ml-2">
                          — {card.chinese}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <p className="text-xs text-muted-foreground text-center pt-1">
                共 {totalResults} 个结果
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
