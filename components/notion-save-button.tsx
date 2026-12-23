"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { NotionSaveResponse } from "@/app/api/notion/save/route";

// ui.md 4.5 'Notion 저장' 버튼 상태: 기본 → 저장 중… → ✓ 저장됨 (실패 시 기본으로 돌아가고 오류 문구)
export function NotionSaveButton({
  articleId,
  saved: initialSaved,
}: {
  articleId: number;
  saved: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(initialSaved);
  const [error, setError] = useState<string | null>(null);

  if (saved || initialSaved) {
    return (
      <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
      >
        ✓ 저장됨
      </span>
    );
  }

  function handleClick() {
    setError(null);
    startTransition(async () => {
      let data: NotionSaveResponse;
      try {
        const res = await fetch("/api/notion/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ articleId }),
        });
        data = await res.json();
      } catch {
        setError("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
        return;
      }
      if (!data.ok) {
        setError(data.error);
        return;
      }
      setSaved(true);
      router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "저장 중…" : "뉴스 저장"}
      </button>
      {error && (
        <p role="alert" className="mt-2 basis-full text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </>
  );
}
