"use client";

import { useCallback, useState } from "react";
import { Upload } from "lucide-react";

interface UploadZoneProps {
  onContent: (content: string, filename: string) => void;
}

export function UploadZone({ onContent }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (!file) return;

      if (!file.name.endsWith(".md") && !file.name.endsWith(".txt")) {
        alert("请上传 .md 或 .txt 格式的文件");
        return;
      }

      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        onContent(text, file.name);
      };
      reader.readAsText(file);
    },
    [onContent]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        onContent(text, file.name);
      };
      reader.readAsText(file);
    },
    [onContent]
  );

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer
        ${isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
      onClick={() => document.getElementById("file-upload")?.click()}
    >
      <input
        id="file-upload"
        type="file"
        accept=".md,.txt"
        className="hidden"
        onChange={handleFileChange}
      />
      <Upload className="size-10 mx-auto mb-3 text-muted-foreground" />
      <p className="font-medium">拖拽 Markdown 文件到此处</p>
      <p className="text-sm text-muted-foreground mt-1">
        或点击选择文件 (.md, .txt)
      </p>
    </div>
  );
}
