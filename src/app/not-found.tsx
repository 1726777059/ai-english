import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-5xl mb-4">🔍</div>
      <h2 className="text-xl font-semibold">页面未找到</h2>
      <p className="text-muted-foreground mt-2">
        你要找的页面不存在
      </p>
      <Link
        href="/browse"
        className="mt-4 inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90"
      >
        返回首页
      </Link>
    </div>
  );
}
