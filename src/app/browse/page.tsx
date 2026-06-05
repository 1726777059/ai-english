import { TopicList } from "@/components/browse/topic-list";

export default function BrowsePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">浏览笔记</h1>
        <p className="text-muted-foreground mt-1">
          按主题和场景浏览你的结构化英语笔记
        </p>
      </div>
      <TopicList />
    </div>
  );
}
