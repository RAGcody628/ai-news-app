"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, use, useTransition, type ComponentProps, type FormEvent } from "react";

// 대시보드 안의 이동(카테고리 칩, 페이지, 검색)을 하나의 transition으로 묶어,
// 새 목록이 오는 동안 기존 카드 목록에 로딩 상태를 보여 준다.
type DashboardTransition = {
  isPending: boolean;
  navigate: (href: string) => void;
};

const DashboardTransitionContext = createContext<DashboardTransition | null>(null);

function useDashboardTransition() {
  const value = use(DashboardTransitionContext);
  if (!value) throw new Error("DashboardTransitionProvider 안에서만 쓸 수 있어요.");
  return value;
}

export function DashboardTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const navigate = (href: string) => startTransition(() => router.push(href));

  return (
    <DashboardTransitionContext value={{ isPending, navigate }}>
      {children}
    </DashboardTransitionContext>
  );
}

// 대시보드 안에서 쓰는 Link. 새 탭 열기(Ctrl/⌘+클릭) 등은 평소처럼 동작하고,
// 같은 탭 이동만 transition으로 처리한다.
export function DashboardLink({ href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const { navigate } = useDashboardTransition();
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(e) => {
        e.preventDefault();
        navigate(href);
      }}
    />
  );
}

// GET 검색 폼. JS가 없으면 일반 폼 제출로 동작한다.
export function DashboardSearchForm({ action, ...props }: ComponentProps<"form"> & { action: string }) {
  const { navigate } = useDashboardTransition();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(e.currentTarget)) {
      if (typeof value === "string") params.append(key, value);
    }
    const query = params.toString();
    navigate(query ? `${action}?${query}` : action);
  }

  return <form {...props} action={action} method="get" onSubmit={handleSubmit} />;
}

// 뉴스 카드 목록 영역. 이동 중에는 목록을 흐리게 하고 '불러오는 중' 표시를 띄운다.
export function NewsListPending({ children }: { children: React.ReactNode }) {
  const { isPending } = useDashboardTransition();

  return (
    <div aria-busy={isPending} className="relative">
      <div
        className={
          isPending
            ? "pointer-events-none space-y-6 opacity-50 transition-opacity delay-150"
            : "space-y-6 transition-opacity"
        }
      >
        {children}
      </div>
      <div role="status" className="pointer-events-none absolute inset-x-0 top-6 flex justify-center">
        {isPending && (
          <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
            <span
              aria-hidden
              className="size-4 animate-spin rounded-full border-2 border-zinc-200 border-t-blue-600 dark:border-zinc-700 dark:border-t-blue-400"
            />
            뉴스를 불러오는 중…
          </span>
        )}
      </div>
    </div>
  );
}
