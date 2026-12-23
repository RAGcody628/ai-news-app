"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { DeleteArticleResponse } from "@/app/api/articles/[id]/route";

// 뉴스 카드 오른쪽 위의 X 버튼. 누르면 기사를 DB에서 지우고 목록을 새로 그린다.
export function DeleteArticleButton({ articleId, title }: { articleId: number; title: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      let res: Response;
      let data: DeleteArticleResponse;
      try {
        res = await fetch(`/api/articles/${articleId}`, { method: "DELETE" });
        data = await res.json();
      } catch {
        setError("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
        return;
      }
      // 이미 지워진 기사(404)도 화면에서 없애면 되므로 새로 고친다.
      if (!data.ok && res.status !== 404) {
        setError(data.error);
        return;
      }
      // 새로 고침이 끝날 때까지 transition이 이어져 버튼이 비활성 상태로 남는다.
      router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-label={`'${title}' 뉴스 삭제`}
        title="삭제"
        className="-my-1.5 -mr-1.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-opacity hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-500/10 dark:hover:text-red-400 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100 pointer-fine:disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? (
          <span
            aria-hidden
            className="size-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600 dark:border-zinc-600 dark:border-t-zinc-300"
          />
        ) : (
          <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className="size-4">
            <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
          </svg>
        )}
      </button>
      {error && (
        <p role="alert" className="basis-full text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </>
  );
}
