import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { articles, categories, type NewArticle } from "./schema";
import * as schema from "./schema";

// tsx로 Next.js 밖에서 실행되므로 .env.local을 직접 읽는다.
// db/index.ts는 import 시점에 DATABASE_URL을 검사하므로(import는 호이스팅됨) 여기서 클라이언트를 따로 만든다.
config({ path: ".env.local" });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL이 .env.local에 설정되어 있지 않습니다.");
}

const db = drizzle(neon(process.env.DATABASE_URL), { schema });

// PRD §8 기본 카테고리. 설명은 Claude가 분류할 때 참고한다.
const seedCategories = [
  { name: "모델·연구", description: "새 AI 모델 공개, 벤치마크, 논문, 연구 성과" },
  { name: "제품·서비스", description: "AI 기능이 들어간 앱·서비스 출시와 업데이트" },
  { name: "비즈니스·투자", description: "투자 유치, 인수합병, 실적, 기업 전략" },
  { name: "정책·규제", description: "정부 규제, 법안, 소송, 저작권·안전 정책" },
  { name: "하드웨어·인프라", description: "AI 칩, 데이터센터, 클라우드 인프라" },
  { name: "기타", description: "위 카테고리에 맞지 않는 뉴스" },
];

// 개발용 예제 기사. 회사·사건은 모두 가상이며 URL은 존재하지 않는다.
const seedArticles: (Omit<NewArticle, "categoryId"> & { category: string })[] = [
  {
    source: "TechCrunch",
    url: "https://techcrunch.com/2026/12/03/lumora-ai-raises-120m-series-b-for-enterprise-agents/",
    originalTitle:
      "Lumora AI raises $120M Series B to build AI agents for enterprise back offices",
    titleKo: "루모라 AI, 기업 백오피스용 AI 에이전트 개발 위해 1억 2천만 달러 시리즈 B 유치",
    summaryKo:
      "샌프란시스코 스타트업 루모라 AI가 1억 2천만 달러 규모의 시리즈 B 투자를 유치했다. 이 회사는 회계·구매·인사 업무를 자동으로 처리하는 AI 에이전트를 기업에 공급한다. 이번 투자로 기업 가치는 약 9억 달러로 평가됐다. 회사는 자금을 유럽 시장 진출과 보안 인증 확보에 쓸 계획이다.",
    category: "비즈니스·투자",
    publishedAt: new Date("2026-12-03T14:20:00Z"),
  },
  {
    source: "The Verge",
    url: "https://www.theverge.com/2026/12/3/notewave-adds-live-ai-meeting-translation",
    originalTitle: "Notewave's new update translates your meetings live in 30 languages",
    titleKo: "노트웨이브, 30개 언어 실시간 회의 통역 기능 추가",
    summaryKo:
      "메모 앱 노트웨이브가 화상회의 내용을 실시간으로 번역해 자막으로 보여 주는 기능을 공개했다. 한국어를 포함한 30개 언어를 지원하며, 회의가 끝나면 언어별 요약본도 자동으로 만든다. 이 기능은 유료 요금제 사용자에게 먼저 제공된다. 회사는 음성 데이터를 기기에서 처리해 개인정보 노출을 줄였다고 설명했다.",
    category: "제품·서비스",
    publishedAt: new Date("2026-12-03T09:05:00Z"),
  },
  {
    source: "TechCrunch",
    url: "https://techcrunch.com/2026/12/02/corevolt-unveils-low-power-inference-chip/",
    originalTitle:
      "Corevolt unveils an inference chip it says cuts data center power use by 40%",
    titleKo: "코어볼트, 데이터센터 전력 40% 줄이는 AI 추론 칩 공개",
    summaryKo:
      "반도체 스타트업 코어볼트가 대규모 언어 모델 추론에 특화된 새 칩을 발표했다. 회사는 기존 GPU 대비 같은 작업에서 전력 소비를 약 40% 줄일 수 있다고 주장한다. 첫 물량은 내년 2분기부터 클라우드 업체 두 곳에 공급될 예정이다. 다만 독립적인 성능 검증 결과는 아직 공개되지 않았다.",
    category: "하드웨어·인프라",
    publishedAt: new Date("2026-12-02T17:40:00Z"),
  },
  {
    source: "The Verge",
    url: "https://www.theverge.com/2026/12/2/eu-ai-training-data-disclosure-rules",
    originalTitle:
      "EU lawmakers agree on new rules requiring AI companies to disclose training data sources",
    titleKo: "EU 의원들, AI 기업에 학습 데이터 출처 공개 의무화 합의",
    summaryKo:
      "유럽연합 의회와 이사회가 범용 AI 모델 개발사에 학습 데이터 출처 요약을 공개하도록 하는 세부 규칙에 합의했다. 저작권자는 공개된 목록을 보고 자신의 콘텐츠가 쓰였는지 확인할 수 있게 된다. 규칙을 어기면 전 세계 매출의 최대 3%에 해당하는 과징금이 부과될 수 있다. 업계는 영업 비밀 침해 우려를 제기하고 있다.",
    category: "정책·규제",
    publishedAt: new Date("2026-12-02T11:30:00Z"),
  },
  {
    source: "TechCrunch",
    url: "https://techcrunch.com/2026/12/01/open-research-lab-releases-small-reasoning-model/",
    originalTitle:
      "Nonprofit lab Halcyon releases a small open reasoning model that runs on a laptop",
    titleKo: "비영리 연구소 할시온, 노트북에서 돌아가는 소형 오픈 추론 모델 공개",
    summaryKo:
      "비영리 AI 연구소 할시온이 매개변수 80억 개 규모의 오픈 추론 모델을 공개했다. 이 모델은 일반 노트북에서도 실행되며, 수학·코딩 벤치마크에서 훨씬 큰 모델과 비슷한 점수를 냈다고 연구소는 밝혔다. 모델 가중치와 학습 방법은 연구 목적으로 무료로 공개된다. 연구소는 소형 모델로도 단계적 추론 능력을 키울 수 있음을 보여 줬다고 설명했다.",
    category: "모델·연구",
    publishedAt: new Date("2026-12-01T16:00:00Z"),
  },
];

async function main() {
  // name/url이 unique라서 다시 실행해도 중복이 생기지 않는다.
  const insertedCategories = await db
    .insert(categories)
    .values(seedCategories)
    .onConflictDoNothing({ target: categories.name })
    .returning({ id: categories.id });

  const allCategories = await db.select().from(categories);
  const idByName = new Map(allCategories.map((c) => [c.name, c.id]));

  const insertedArticles = await db
    .insert(articles)
    .values(
      seedArticles.map(({ category, ...article }) => ({
        ...article,
        categoryId: idByName.get(category) ?? null,
      })),
    )
    .onConflictDoNothing({ target: articles.url })
    .returning({ id: articles.id });

  console.log(
    `카테고리 ${insertedCategories.length}개, 기사 ${insertedArticles.length}개를 추가했습니다.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
