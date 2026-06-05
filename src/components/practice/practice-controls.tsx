"use client";

import { Button } from "@/components/ui/button";
import { ThumbsUp, ThumbsDown } from "lucide-react";

interface PracticeControlsProps {
  onKnow: () => void;
  onDontKnow: () => void;
  disabled: boolean;
}

export function PracticeControls({
  onKnow,
  onDontKnow,
  disabled,
}: PracticeControlsProps) {
  return (
    <div className="flex items-center justify-center gap-4 py-4">
      <Button
        variant="outline"
        size="lg"
        className="gap-2 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 h-14 px-8"
        onClick={onDontKnow}
        disabled={disabled}
      >
        <ThumbsDown className="size-5" />
        不认识
      </Button>
      <Button
        size="lg"
        className="gap-2 bg-green-600 hover:bg-green-700 text-white h-14 px-8"
        onClick={onKnow}
        disabled={disabled}
      >
        <ThumbsUp className="size-5" />
        认识了
      </Button>
    </div>
  );
}
