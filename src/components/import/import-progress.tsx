"use client";

import { Loader2 } from "lucide-react";

export function ImportProgress() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <Loader2 className="size-12 animate-spin text-primary mb-4" />
      <h2 className="text-lg font-semibold">AI 正在分析你的笔记...</h2>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm">
        正在识别主题、场景和词汇卡片，这可能需要 10-30 秒
      </p>
    </div>
  );
}
