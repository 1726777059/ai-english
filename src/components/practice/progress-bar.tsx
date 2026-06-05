"use client";

import { Progress } from "@/components/ui/progress";

interface SessionProgressProps {
  current: number;
  total: number;
}

export function SessionProgress({ current, total }: SessionProgressProps) {
  const percent = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">练习进度</span>
        <span className="font-medium tabular-nums">
          {current} / {total}
        </span>
      </div>
      <Progress value={percent} className="h-2" />
    </div>
  );
}
