import { Suspense } from "react";
import { Show, UserButton } from "@clerk/nextjs";
import { SignInPrompt } from "@/components/sign-in-prompt";

export default function Home() {
  return (
    // 로그인 상태는 요청마다 달라지므로 Suspense 안에서 읽는다.
    <Suspense fallback={null}>
      <Show when="signed-out">
        <SignInPrompt />
      </Show>
      <Show when="signed-in">
        <header className="flex items-center justify-between border-b border-black/10 px-6 py-4 dark:border-white/15">
          <h1 className="text-lg font-semibold">AI 뉴스 콜렉터</h1>
          <UserButton />
        </header>
        <main className="flex flex-1 items-center justify-center px-6 text-zinc-600 dark:text-zinc-400">
          뉴스 목록이 여기에 표시됩니다.
        </main>
      </Show>
    </Suspense>
  );
}
