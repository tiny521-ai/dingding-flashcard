import { Suspense } from "react";

export default function UploadLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="p-8 text-center text-gray-400">加载中...</div>}>{children}</Suspense>;
}
