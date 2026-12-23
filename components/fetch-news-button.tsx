"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { FetchNewsResponse } from "@/app/api/fetch-news/route";

type Notice = { kind: "success" | "error"; message: string };

function successMessage({
  added,
  failedTranslations,
  failedSources,
}: Extract<FetchNewsResponse, { ok: true }>) {
  const parts = [added > 0 ? `새 기사 ${added}건을 추가했어요.` : "새 기사가 없어요."];
  for (const source of failedSources) parts.push(`${source} 소스를 가져오지 못했어요.`);
  if (failedTranslations > 0) {
    parts.push(`기사 ${failedTranslations}건은 번역하지 못했어요. 다시 가져오면 재시도해요.`);
  }
  return parts.join(" ");
}

// ui.md 4.2 Primary 버튼 + 5. 알림 배너.
// 제목 줄(flex-wrap) 안에 놓이며, 배너는 basis-full로 다음 줄에 표시된다.
export function FetchNewsButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [notice, setNotice] = useState<Notice | null>(null);

  function handleClick() {
    setNotice(null);
    startTransition(async () => {
      let data: FetchNewsResponse;
      try {
        const res = await fetch("/api/fetch-news", { method: "POST" });
        data = await res.json();
      } catch {
        setNotice({ kind: "error", message: "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요." });
        return;
      }

      if (!data.ok) {
        setNotice({ kind: "error", message: data.error });
        return;
      }
      setNotice({ kind: "success", message: successMessage(data) });
      if (data.added > 0 || data.translated > 0) router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending && (
          <span
            aria-hidden
            className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
          />
        )}
        {isPending ? "가져오는 중…" : "뉴스 가져오기"}
      </button>
      {notice &&
        (notice.kind === "success" ? (
          <p
            role="status"
            className="basis-full rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
          >
            {notice.message}
          </p>
        ) : (
          <p
            role="alert"
            className="basis-full rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
          >
            {notice.message}
          </p>
        ))}
    </>
  );
}
