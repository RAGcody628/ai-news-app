import type { Metadata } from "next";
import { Suspense } from "react";
import { UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { CategoryBar } from "@/components/category-bar";
import { FetchNewsButton } from "@/components/fetch-news-button";
import { KeywordSearch } from "@/components/keyword-search";
import { NewsCard, NewsCardSkeleton } from "@/components/news-card";
import { Pagination } from "@/components/pagination";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { SiteHeader } from "@/components/site-header";
import {
  getArticlesPage,
  getCategories,
  hasUncategorizedArticles,
  parseCategoryFilter,
  parseKeyword,
  parsePage,
  type ArticleFilter,
} from "@/lib/dashboard";

export const metadata: Metadata = {
  title: "뉴스 대시보드 | AI 뉴스 수집기",
};

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    // 로그인 상태, 검색 파라미터, DB 데이터는 요청마다 달라지므로 Suspense 안에서 읽는다.
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({ searchParams }: Pick<PageProps<"/dashboard">, "searchParams">) {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) return <SignInPrompt />;

  const params = await searchParams;
  const filter: ArticleFilter = {
    category: parseCategoryFilter(params.category),
    keyword: parseKeyword(params.q),
  };
  const [categories, { articles, page, totalPages, total }, showUncategorized] = await Promise.all([
    getCategories(),
    getArticlesPage(filter, parsePage(params.page)),
    hasUncategorizedArticles(),
  ]);

  return (
    <DashboardShell header={<UserButton />} action={<FetchNewsButton />}>
      {/* 카테고리 칩은 왼쪽, 검색 창은 같은 줄 오른쪽 끝. 좁은 화면에서는 검색 창이 다음 줄로 내려간다. */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <CategoryBar
            categories={categories}
            selected={filter.category}
            showUncategorized={showUncategorized}
            keyword={filter.keyword}
          />
        </div>
        <KeywordSearch category={filter.category} keyword={filter.keyword} />
      </div>
      {filter.keyword !== null && (
        <p role="status" className="text-sm text-zinc-600">
          &lsquo;<span className="font-medium text-zinc-900">{filter.keyword}</span>&rsquo; 검색
          결과 {total}건
        </p>
      )}
      {articles.length === 0 ? (
        <EmptyState filter={filter} />
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <li key={article.id}>
                <NewsCard article={article} />
              </li>
            ))}
          </ul>
          <Pagination filter={filter} page={page} totalPages={totalPages} />
        </>
      )}
    </DashboardShell>
  );
}

function DashboardShell({
  header,
  action,
  children,
}: {
  header?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex-1 bg-zinc-50 text-zinc-900">
      <SiteHeader>{header}</SiteHeader>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight">뉴스 대시보드</h1>
          {action}
        </div>
        {children}
      </main>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <DashboardShell>
      <div className="flex flex-wrap items-center justify-between gap-3" aria-hidden>
        <div className="flex flex-wrap gap-2">
          {["w-12", "w-20", "w-20", "w-24"].map((w, i) => (
            <div key={i} className={`h-9 ${w} animate-pulse rounded-full bg-zinc-200/70`} />
          ))}
        </div>
        <div className="h-9 w-full animate-pulse rounded-lg bg-zinc-200/70 sm:w-72" />
      </div>
      <div
        role="status"
        aria-label="뉴스를 불러오는 중"
        className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: 6 }, (_, i) => (
          <NewsCardSkeleton key={i} />
        ))}
      </div>
    </DashboardShell>
  );
}

function EmptyState({ filter }: { filter: ArticleFilter }) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
      {filter.keyword !== null ? (
        <>
          <p className="break-keep text-base font-medium text-zinc-900">
            &lsquo;{filter.keyword}&rsquo;에 맞는 뉴스가 없어요.
          </p>
          <p className="mt-1 text-sm text-zinc-500">다른 키워드로 검색해 보세요.</p>
        </>
      ) : filter.category !== null ? (
        <p className="text-base font-medium text-zinc-900">이 카테고리에는 아직 뉴스가 없어요.</p>
      ) : (
        <>
          <p className="text-base font-medium text-zinc-900">아직 뉴스가 없어요</p>
          <p className="mt-1 text-sm text-zinc-500">
            &apos;뉴스 가져오기&apos;를 눌러 최신 AI 뉴스를 모아 보세요.
          </p>
        </>
      )}
    </div>
  );
}
