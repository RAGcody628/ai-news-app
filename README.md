# AI 뉴스 수집기

해외 AI 뉴스를 RSS로 모아 Claude가 한국어로 번역·요약하고 카테고리별로 분류해 카드로 보여 주는 웹 앱입니다. 마음에 드는 뉴스는 버튼 한 번으로 Notion 데이터베이스에 저장할 수 있습니다.

## 주요 기능

- **뉴스 가져오기**: TechCrunch AI와 The Verge AI의 RSS에서 지난 24시간 기사를 가져옵니다. 이미 저장된 기사(URL 기준)는 건너뛰고, 한 소스가 실패해도 다른 소스는 계속 처리합니다.
- **번역·요약·분류**: 새 기사마다 Claude(`claude-sonnet-5-5`)가 한국어 제목, 3~4문장 요약, 카테고리를 만듭니다. 맞는 카테고리가 없으면 '기타'로 분류합니다.
- **뉴스 대시보드**: 발행일 최신순 카드 목록, 카테고리 필터(`?category=`), 페이지 나누기를 제공합니다.
- **뉴스 저장**: 카드의 '뉴스 저장' 버튼을 누르면 Notion MCP 서버를 통해 Notion 데이터베이스에 페이지를 만들고, 카드에 '✓ 저장됨'을 표시합니다. 같은 기사는 두 번 저장되지 않습니다.
- **로그인**: Clerk로 로그인한 사용자만 쓸 수 있습니다. 모든 사용자가 같은 뉴스와 카테고리를 봅니다.

## 기술 스택

| 영역 | 기술 |
|---|---|
| 프레임워크 | Next.js 16 (App Router, TypeScript), React 19, Tailwind CSS v4 |
| 로그인 | Clerk (`@clerk/nextjs`) |
| 데이터베이스 | Neon (Postgres) + Drizzle ORM |
| 번역·요약·분류 | Claude API (`@anthropic-ai/sdk`), `zod`로 응답 검증 |
| RSS 파싱 | `rss-parser` |
| Notion 저장 | `@modelcontextprotocol/sdk` 클라이언트 → `@notionhq/notion-mcp-server` (stdio) |

## 시작하기

### 1. 준비물

- Node.js 20 이상
- 계정과 키: [Clerk](https://clerk.com), [Neon](https://neon.tech), [Anthropic API](https://console.anthropic.com), [Notion Integration](https://www.notion.so/profile/integrations)

### 2. 설치

```bash
git clone https://github.com/RAGcody628/ai-news-app.git
cd ai-news-app
npm install
```

### 3. 환경 변수

프로젝트 루트에 `.env.local`을 만들고 값을 채웁니다. (`.env*` 파일은 git에 올라가지 않습니다.)

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=   # Clerk 대시보드 → API Keys
CLERK_SECRET_KEY=
DATABASE_URL=                        # Neon 연결 문자열
ANTHROPIC_API_KEY=
NOTION_TOKEN=                        # Notion Integration 토큰 (ntn_...)
NOTION_DATABASE_ID=                  # 뉴스를 저장할 Notion 데이터베이스 id
```

### 4. Notion 데이터베이스 준비

1. Notion에 데이터베이스를 만들고 아래 속성을 추가합니다. 속성 이름이 정확히 같아야 합니다.

   | 속성 | 유형 |
   |---|---|
   | 제목 | 제목(title) |
   | 원제목 | 텍스트 |
   | 출처 | 선택 |
   | 카테고리 | 선택 |
   | 발행일 | 날짜 |
   | 원문 | URL |

   요약은 속성이 아니라 페이지 본문에 저장됩니다. 속성 이름을 바꾸려면 `lib/notion-mcp.ts`의 `PROPS`를 고칩니다.
2. 데이터베이스 페이지 오른쪽 위 `···` → **연결**에서 만든 Integration을 추가합니다.
3. 데이터베이스 URL의 `notion.so/` 뒤, `?` 앞에 있는 32자리 id를 `NOTION_DATABASE_ID`에 넣습니다.

### 5. 데이터베이스 마이그레이션과 시드

```bash
npm run db:migrate   # 테이블 생성
npm run db:seed      # 기본 카테고리와 예제 기사 추가
```

기본 카테고리: 모델·연구, 제품·서비스, 비즈니스·투자, 정책·규제, 하드웨어·인프라, 기타

### 6. 실행

```bash
npm run dev
```

브라우저에서 <http://localhost:3000/dashboard>를 열고 로그인한 뒤 '뉴스 가져오기'를 누릅니다.

## 스크립트

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드 (타입 검사 포함) |
| `npm run start` | 빌드한 앱 실행 |
| `npm run lint` | ESLint 검사 |
| `npm run db:generate` | 스키마 변경으로 마이그레이션 파일 생성 |
| `npm run db:migrate` | 마이그레이션 적용 |
| `npm run db:studio` | Drizzle Studio로 DB 보기 |
| `npm run db:seed` | 기본 카테고리·예제 데이터 추가 |

## 프로젝트 구조

```
app/
  dashboard/page.tsx          뉴스 대시보드 (카드, 카테고리 필터, 페이지 나누기)
  api/fetch-news/route.ts     RSS 수집 → 중복 제거 → Claude 번역·분류 → DB 저장
  api/notion/save/route.ts    기사를 Notion에 저장하고 notionPageId 기록
components/                   헤더, 카테고리 바, 뉴스 카드, 버튼 등 UI
lib/
  rss.ts                      RSS 수집과 URL 정리
  claude.ts                   Claude 번역·요약·분류
  ingest.ts                   뉴스 가져오기 흐름
  dashboard.ts                대시보드 조회 쿼리
  notion-mcp.ts               Notion MCP 클라이언트 (stdio)
db/
  schema.ts, index.ts, seed.ts
drizzle/                      마이그레이션 파일
proxy.ts                      Clerk 인증 (API는 로그인하지 않으면 401)
```

## 참고

- 기능과 데이터 모델은 [`PRD.md`](PRD.md), 화면 규칙은 [`ui.md`](ui.md)를 따릅니다.
- Next.js 16부터 `middleware.ts` 대신 `proxy.ts`를 씁니다.
- Notion 저장은 서버가 Notion MCP 서버를 자식 프로세스로 실행하는 방식이라 로컬(Node.js 런타임)에서만 동작합니다. 서버리스 배포는 이번 버전의 범위 밖입니다.
- 카테고리 관리 화면(추가·수정·삭제)은 아직 구현 전입니다.

## 사용한 플러그인

- Frontend Design: UI 디자인 품질 향상
- commit-commands: 깃 워크플로 자동화
