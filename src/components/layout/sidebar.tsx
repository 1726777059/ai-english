"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { getApiKey, setApiKey, clearApiKey } from "@/lib/client-store";
import {
  BookOpen,
  Upload,
  Brain,
  Sparkles,
  Layers,
  Key,
  Settings,
  X,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const navItems = [
  { href: "/browse", label: "浏览", icon: Layers },
  { href: "/import", label: "导入", icon: Upload },
  { href: "/practice", label: "练习", icon: Brain },
  { href: "/generate", label: "生成", icon: Sparkles },
];

export function Sidebar() {
  const pathname = usePathname();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tempApiKey, setTempApiKey] = useState("");
  const [hasApiKey, setHasApiKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setHasApiKey(!!getApiKey());
  }, [settingsOpen]);

  const handleSaveKey = () => {
    if (tempApiKey.trim()) {
      setApiKey(tempApiKey.trim());
      setHasApiKey(true);
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        setSettingsOpen(false);
      }, 1000);
    }
  };

  const handleClearKey = () => {
    clearApiKey();
    setHasApiKey(false);
    setTempApiKey("");
  };

  return (
    <>
      <aside className="w-60 h-full border-r bg-card flex flex-col shrink-0">
        {/* Logo */}
        <div className="p-4 border-b">
          <Link href="/browse" className="flex items-center gap-2">
            <BookOpen className="size-5 text-primary" />
            <span className="font-semibold text-lg">AI English</span>
          </Link>
          <p className="text-xs text-muted-foreground mt-0.5">结构化英语学习</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer with API key status */}
        <div className="p-3 border-t space-y-2">
          <button
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            onClick={() => setSettingsOpen(true)}
          >
            <Key className="size-3.5" />
            <span className="flex-1 text-left">
              {hasApiKey ? "API Key ✓" : "设置 API Key"}
            </span>
            <Settings className="size-3.5" />
          </button>
          <p className="text-[10px] text-muted-foreground px-3">
            v0.2 · 数据存于浏览器
          </p>
        </div>
      </aside>

      {/* API Key Settings Dialog */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="size-5" />
              Claude API Key 设置
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              API Key 仅保存在你的浏览器本地存储中，不会被上传到任何服务器。
              导入和生成功能需要 Claude API Key。
            </p>
            <div className="flex gap-2">
              <Input
                type="password"
                placeholder="sk-ant-..."
                value={tempApiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
                className="font-mono text-sm"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSaveKey} className="flex-1 gap-1" disabled={!tempApiKey.trim()}>
                {saved ? <Check className="size-4" /> : <Key className="size-4" />}
                {saved ? "已保存" : "保存"}
              </Button>
              {hasApiKey && (
                <Button variant="outline" onClick={handleClearKey} className="gap-1">
                  <X className="size-4" />
                  清除
                </Button>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground">
              需要 Claude API Key？前往{" "}
              <a
                href="https://console.anthropic.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                console.anthropic.com
              </a>{" "}
              获取
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
