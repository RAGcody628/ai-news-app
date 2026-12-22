import { redirect } from "next/navigation";

// 메인 화면은 뉴스 대시보드다. 루트로 들어오면 /dashboard로 보낸다.
export default function Home() {
  redirect("/dashboard");
}
