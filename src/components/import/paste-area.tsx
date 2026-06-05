"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface PasteAreaProps {
  onContent: (content: string, filename: string) => void;
}

export function PasteArea({ onContent }: PasteAreaProps) {
  const [text, setText] = useState("");

  const handleSubmit = () => {
    if (text.trim()) {
      onContent(text.trim(), "pasted-content.md");
    }
  };

  return (
    <div className="space-y-3">
      <Textarea
        placeholder="在此粘贴你的 Markdown 笔记内容..."
        className="min-h-[300px] font-mono text-sm"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <Button onClick={handleSubmit} disabled={!text.trim()}>
        开始解析
      </Button>
    </div>
  );
}
