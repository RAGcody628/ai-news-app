import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isApiRoute = createRouteMatcher(["/api(.*)"]);

// 페이지는 로그인 모달로 처리하므로 리다이렉트하지 않고,
// API는 로그인하지 않은 요청을 401로 막는다.
export const proxy = clerkMiddleware(async (auth, req) => {
  if (isApiRoute(req)) {
    const { isAuthenticated } = await auth();
    if (!isAuthenticated) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }
  }
});

export const config = {
  matcher: [
    // Next.js 내부 파일과 정적 파일은 제외
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
