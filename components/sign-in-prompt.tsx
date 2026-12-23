"use client";

import { SignInButton, useAuth, useClerk } from "@clerk/nextjs";
import { useEffect } from "react";
import { SiteHeader } from "@/components/site-header";

// 로그인하지 않은 사용자에게 보여주는 화면. 접속하면 로그인 모달을 바로 띄운다.
export function SignInPrompt() {
  const { isLoaded, isSignedIn } = useAuth();
  const clerk = useClerk();

  useEffect(() => {
    if (isLoaded && !isSignedIn) clerk.openSignIn();
  }, [isLoaded, isSignedIn, clerk]);

  // 로그인 전에도 헤더(다크 모드 전환 버튼 포함)를 보여 준다.
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">AI 뉴스 콜렉터</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          해외 AI 뉴스를 한국어로 요약해 모아 봅니다. 로그인 후 이용할 수 있습니다.
        </p>
        <SignInButton mode="modal">
          <button className="rounded-full bg-foreground px-6 py-3 font-medium text-background transition-opacity hover:opacity-80">
            로그인
          </button>
        </SignInButton>
      </main>
    </>
  );
}
