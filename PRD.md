# PRD: AI 뉴스 수집기 (AI News Collector)

## 1. 개요
해외 AI 뉴스를 RSS로 수집해 Claude AI가 한국어로 번역·요약하고, 카테고리별로 자동 분류해 카드 형태로 보여주는 웹 앱이다. 사용자는 원하는 뉴스를 버튼 한 번으로 Notion에 저장할 수 있다.

### 목표
- 해외 AI 뉴스를 한국어 요약으로 빠르게 훑어보기
- 카테고리별로 골라 보기
- 중요한 뉴스를 Notion에 모아 두기

### 확정된 결정
| 항목 | 결정 |
|---|---|
| 데이터 범위 | 전체 공유: 로그인한 모든 사용자가 같은 뉴스와 카테고리를 본다. 로그인은 접근 제한 용도로만 쓴다. |
| 실행 환경 | 로컬 개발 우선 (`npm run dev`) |
| 뉴스 수집 시점 | 사용자가 '뉴스 가져오기' 버튼을 누를 때만 (수동) |
| Notion 연동 | 공식 Notion MCP 서버(`@notionhq/notion-mcp-server`)를 Next.js 서버가 MCP 클라이언트(stdio)로 실행. Notion Integration 토큰을 쓴다. |

## 2. 사용자 흐름
1. 앱 접속 → 로그인하지 않았으면 Clerk 로그인 화면으로 이동
2. 로그인 후 메인 화면에서 저장된 뉴스 카드 목록을 본다.
3. '뉴스 가져오기' 클릭 → RSS 수집 → 새 기사만 Claude가 번역·요약·분류 → 카드 목록 갱신
4. 카테고리 필터로 원하는 카테고리의 뉴스만 본다.
5. 카드의 'Notion 저장' 버튼으로 해당 뉴스를 Notion에 저장한다.
6. 카테고리 관리 화면에서 카테고리를 추가·수정·삭제한다.

## 3. 기능 요구사항

### F1. 로그인
- Clerk로 인증하고, 미들웨어로 모든 페이지와 API를 보호한다.
- 로그인하지 않은 사용자는 로그인 화면으로 보낸다.

### F2. 뉴스 가져오기
- RSS 소스:
  - TechCrunch AI: https://techcrunch.com/category/artificial-intelligence/feed/
  - The Verge AI: https://www.theverge.com/rss/ai-artificial-intelligence/index.xml
- 이미 DB에 있는 기사(URL 기준)는 건너뛴다.
- 진행 중에는 로딩 상태를 보여 주고, 끝나면 새로 추가된 기사 수를 알려 준다.
- 한 소스가 실패해도 다른 소스는 계속 처리한다.

### F3. 번역·요약·분류 (Claude API)
- 새 기사마다 Claude API를 한 번 호출해 다음을 받는다.
  - 한국어 제목
  - 한국어 요약 (3~4문장)
  - 카테고리: 현재 DB의 카테고리 목록 중 하나를 고른다. 맞는 것이 없으면 '기타'로 둔다.
- 응답은 JSON 구조화 출력으로 받는다.
- 모델: `claude-sonnet-5-5`

### F4. 뉴스 카드 목록
- 카드에 표시할 항목: 한국어 제목, 요약, 카테고리 배지, 출처, 발행일, 원문 링크, 'Notion 저장' 버튼
- 발행일 최신순으로 정렬한다.

### F5. 카테고리 필터
- '전체' 또는 특정 카테고리를 골라 해당 뉴스만 본다.

### F6. 카테고리 관리
- 카테고리를 추가하고, 이름과 설명을 수정하고, 삭제할 수 있다.
- 카테고리를 삭제하면 그 카테고리의 뉴스는 '미분류'(categoryId = null)가 된다.
- 카테고리 설명은 Claude가 분류할 때 참고 자료로 쓴다.

### F7. Notion 저장
- 'Notion 저장'을 누르면 Notion MCP 서버를 통해 지정한 Notion 데이터베이스에 페이지를 만든다.
- 저장하는 속성: 제목(한국어), 요약, 카테고리, 출처, 원문 URL, 발행일
- 저장에 성공하면 `notionPageId`를 기록하고, 카드에 '저장됨'을 표시해 중복 저장을 막는다.
- 실패하면 오류 메시지를 보여 준다.

## 4. 기술 스택
| 영역 | 기술 |
|---|---|
| 프레임워크 | Next.js (App Router, TypeScript), Tailwind CSS |
| 로그인 | Clerk (`@clerk/nextjs`) |
| 데이터베이스 | Neon (Postgres) + Drizzle ORM |
| 번역·요약·분류 | Claude API (`@anthropic-ai/sdk`) |
| RSS 파싱 | `rss-parser` |
| Notion 저장 | `@modelcontextprotocol/sdk` 클라이언트 → `@notionhq/notion-mcp-server` (stdio) |

## 5. 데이터 모델 (Drizzle)

### categories
| 컬럼 | 타입 | 비고 |
|---|---|---|
| id | serial | PK |
| name | text | unique |
| description | text | 분류 힌트, nullable |
| createdAt | timestamp | |

### articles
| 컬럼 | 타입 | 비고 |
|---|---|---|
| id | serial | PK |
| source | text | 'TechCrunch' / 'The Verge' |
| url | text | unique, 중복 판정 기준 |
| originalTitle | text | |
| titleKo | text | |
| summaryKo | text | |
| categoryId | integer | FK → categories.id, nullable (삭제 시 set null) |
| publishedAt | timestamp | |
| notionPageId | text | nullable |
| createdAt | timestamp | |

## 6. 화면 및 API 구조 (예정)
```
app/
  sign-in/[[...sign-in]]/page.tsx   Clerk 로그인
  page.tsx                          뉴스 카드, 필터, '뉴스 가져오기'
  categories/page.tsx               카테고리 관리
  api/fetch-news/route.ts           RSS → 중복 제거 → Claude → DB
  api/categories/route.ts           카테고리 목록 조회, 추가
  api/categories/[id]/route.ts      카테고리 수정, 삭제
  api/notion/save/route.ts          Notion 저장
middleware.ts                       Clerk 보호
lib/rss.ts                          RSS 수집
lib/claude.ts                       번역·요약·분류
lib/notion-mcp.ts                   Notion MCP 클라이언트
db/schema.ts, db/index.ts, db/seed.ts
```

## 7. 환경 변수
```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
DATABASE_URL=            # Neon 연결 문자열
ANTHROPIC_API_KEY=
NOTION_TOKEN=            # Notion Integration 토큰
NOTION_DATABASE_ID=      # 뉴스를 저장할 Notion 데이터베이스
```

## 8. 기본 카테고리 (시드 데이터, 나중에 수정 가능)
- 모델·연구
- 제품·서비스
- 비즈니스·투자
- 정책·규제
- 하드웨어·인프라
- 기타

## 9. 구현 단계
1. Next.js 프로젝트 초기화 + Clerk 로그인
2. Neon + Drizzle 스키마, 마이그레이션, 기본 카테고리 시드
3. RSS 수집 + Claude 번역·요약·분류 API
4. 뉴스 카드 UI + 카테고리 필터
5. 카테고리 관리 화면
6. Notion MCP 연동 저장

## 10. 인수 기준
- [ ] 로그인하지 않고 접근하면 로그인 화면으로 이동한다.
- [ ] '뉴스 가져오기'를 누르면 두 출처의 기사가 한국어 제목·요약·카테고리와 함께 카드로 표시된다.
- [ ] 다시 가져와도 같은 기사가 중복으로 생기지 않는다.
- [ ] 카테고리 필터를 고르면 해당 카테고리의 뉴스만 보인다.
- [ ] 카테고리를 추가·수정·삭제할 수 있고, 삭제된 카테고리의 뉴스는 '미분류'로 바뀐다.
- [ ] 'Notion 저장'을 누르면 Notion 데이터베이스에 페이지가 생기고, 카드에 '저장됨'이 표시된다.

## 11. 범위 밖 (이번 버전)
- 정해진 주기로 자동 수집 (스케줄러)
- 사용자별 데이터 분리
- 배포 설정 (Vercel 등). stdio 방식의 Notion MCP는 서버리스 환경에서 그대로 쓰기 어려우므로, 배포할 때 연동 방식을 다시 검토한다.
