"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-5xl mb-4">😵</div>
      <h2 className="text-xl font-semibold">出了点问题</h2>
      <p className="text-muted-foreground mt-2 max-w-sm">
        {error.message || "发生了一个意外错误"}
      </p>
      <Button className="mt-4" onClick={reset}>
        重试
      </Button>
    </div>
  );
}
