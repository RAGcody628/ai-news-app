import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { koKR } from "@clerk/localizations";
import { SiteFooter } from "@/components/site-footer";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI 뉴스 수집기",
  description: "해외 AI 뉴스를 한국어로 요약해 모아 보는 서비스",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      // 초기 테마 스크립트가 hydration 전에 class="dark"를 붙이므로 이 경고는 무시한다.
      suppressHydrationWarning
    >
      <head>
        {/* 다크 모드: 첫 화면을 그리기 전에 저장된 테마를 적용한다. (lib/theme.ts) */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ClerkProvider localization={koKR}>
          {/* 각 화면은 flex-1로 남는 높이를 채우고, 푸터는 내용이 짧아도 화면 맨 아래에 붙는다. */}
          {children}
          <SiteFooter />
        </ClerkProvider>
      </body>
    </html>
  );
}
