# UI 가이드: AI 뉴스 수집기

이 문서는 'AI 뉴스 수집기' 화면을 만들 때 따르는 UI 규칙이다. 스타일은 **Tailwind CSS v4 유틸리티 클래스**로만 작성하고, 별도 CSS 파일이나 인라인 `style`은 쓰지 않는다. 기능과 데이터는 `PRD.md`를 따른다.

## 1. 디자인 원칙

- **깔끔하게:** 흰 배경, 옅은 회색 테두리, 그림자는 최소한으로. 장식보다 여백으로 구분한다.
- **읽기 편하게:** 본문은 충분한 줄 간격(`leading-relaxed`), 한 줄 길이는 카드 폭으로 제한한다. 한국어 줄바꿈은 `break-keep`으로 단어 단위로 끊는다.
- **포인트 색은 하나:** 강조와 주요 버튼에만 파란색(`blue-600`)을 쓴다. 나머지는 회색(`zinc`) 계열이다.
- **일관성:** 같은 역할의 요소는 이 문서에 적힌 클래스 조합을 그대로 쓴다.

## 2. 디자인 토큰

### 색상
| 용도 | 클래스 |
|---|---|
| 페이지 배경 | `bg-zinc-50` |
| 카드·헤더 배경 | `bg-white` |
| 테두리 | `border-zinc-200` |
| 본문 텍스트 | `text-zinc-900` |
| 보조 텍스트 (요약) | `text-zinc-600` |
| 메타 텍스트 (출처·날짜) | `text-zinc-500` |
| 포인트 (주요 버튼, 선택된 필터) | `bg-blue-600` / `text-blue-600`, hover `bg-blue-700` |
| 성공 ('저장됨') | `text-emerald-700 bg-emerald-50` |
| 오류 | `text-red-700 bg-red-50 border-red-200` |

### 다크 모드
라이트/다크 모드를 모두 지원한다. `app/globals.css`의 `@custom-variant dark (&:where(.dark, .dark *));`로 `<html class="dark">`일 때 `dark:` 변형이 켜진다. (`prefers-color-scheme` 미디어 쿼리는 쓰지 않는다.)

- 전환: 헤더 오른쪽 위 끝의 토글 버튼(`components/theme-toggle.tsx`). 누를 때마다 바뀌고 `localStorage`의 `theme`에 저장한다. 저장된 값이 없으면 처음에는 시스템 설정을 따른다.
- 깜빡임 방지: `app/layout.tsx`의 `<head>`에서 `lib/theme.ts`의 초기 스크립트로 첫 화면 전에 `dark` 클래스를 붙인다.
- 라이트 클래스 뒤에 짝이 되는 `dark:` 클래스를 함께 적는다.

| 용도 | 라이트 | 다크 |
|---|---|---|
| 페이지 배경 | `bg-zinc-50` | `dark:bg-zinc-950` |
| 카드·헤더·푸터 배경 | `bg-white` | `dark:bg-zinc-900` |
| 테두리 | `border-zinc-200` | `dark:border-zinc-800` (입력·버튼은 `dark:border-zinc-700`) |
| 본문 텍스트 | `text-zinc-900` | `dark:text-zinc-100` |
| 보조 텍스트 | `text-zinc-600` / `text-zinc-700` | `dark:text-zinc-400` / `dark:text-zinc-300` |
| 메타 텍스트 | `text-zinc-500` | `dark:text-zinc-400` |
| 링크·강조 글자 | `text-blue-600` | `dark:text-blue-400` |
| 카테고리 배지 | `bg-blue-50 text-blue-700` | `dark:bg-blue-500/15 dark:text-blue-300` |
| 성공 | `bg-emerald-50 text-emerald-700` | `dark:bg-emerald-500/10 dark:text-emerald-300` |
| 오류 | `bg-red-50 text-red-700` | `dark:bg-red-500/10 dark:text-red-300` |
| 포커스 링 오프셋 | — | `dark:focus-visible:ring-offset-zinc-950` |

주요 버튼·선택된 칩의 `bg-blue-600 text-white`는 다크 모드에서도 그대로 쓴다. (흰 글자 대비 유지)

### 타이포그래피
글꼴은 시스템 산세리프(`font-sans`)를 쓴다. `globals.css`의 `body { font-family: Arial ... }`는 지운다.

| 요소 | 클래스 |
|---|---|
| 앱 이름 (헤더) | `text-lg font-bold tracking-tight` |
| 페이지 제목 | `text-2xl font-bold tracking-tight` |
| 카드 제목 | `text-base font-semibold leading-snug` |
| 카드 요약 | `text-sm leading-relaxed` |
| 메타·배지·버튼 | `text-xs` ~ `text-sm font-medium` |

### 간격·모서리
- 페이지 콘텐츠 폭: `mx-auto max-w-6xl px-4 sm:px-6`
- 섹션 사이: `space-y-6`, 카드 사이: `gap-4 sm:gap-6`
- 카드 안쪽 여백: `p-5`
- 모서리: 카드 `rounded-xl`, 버튼·입력 `rounded-lg`, 배지·필터 칩 `rounded-full`

### 포커스
상호작용 요소에는 항상 키보드 포커스 표시를 단다.
`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950`

## 3. 화면 구조 (메인 대시보드 `app/page.tsx`)

```
┌──────────────────────────────────────────────────────────┐
│ AI 뉴스 수집기                       카테고리 관리  [사용자] │  ← 헤더
├──────────────────────────────────────────────────────────┤
│ 뉴스 대시보드                              [뉴스 가져오기] │  ← 페이지 제목 줄
│                                                          │
│ (전체)(모델·연구)(제품·서비스)(…)(기타)(미분류) (+ 추가)   │  ← 카테고리 바
│                                                          │
│ ┌────────┐ ┌────────┐ ┌────────┐                          │
│ │ 카드   │ │ 카드   │ │ 카드   │                          │  ← 뉴스 카드 그리드
│ └────────┘ └────────┘ └────────┘                          │
└──────────────────────────────────────────────────────────┘
```

```tsx
<div className="min-h-full bg-zinc-50 text-zinc-900">
  <Header />
  <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
    {/* 제목 줄 */}
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold tracking-tight">뉴스 대시보드</h1>
      <FetchNewsButton />
    </div>
    <CategoryBar />
    <NewsGrid />
  </main>
</div>
```

## 4. 컴포넌트

### 4.1 헤더
화면 위에 고정하고, 앱 이름과 내비게이션, Clerk `<UserButton />`을 둔다.

```tsx
<header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur">
  <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
    <Link href="/" className="text-lg font-bold tracking-tight">AI 뉴스 수집기</Link>
    <nav className="flex items-center gap-4 text-sm">
      <Link href="/categories" className="text-zinc-600 hover:text-zinc-900">카테고리 관리</Link>
      <UserButton />
    </nav>
  </div>
</header>
```

### 4.2 버튼

| 종류 | 용도 | 클래스 |
|---|---|---|
| Primary | '뉴스 가져오기' | `inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60` |
| Secondary | 'Notion 저장', 취소 | `inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60` |
| Danger | 카테고리 삭제 | Secondary에서 `text-red-600 hover:bg-red-50` |

모든 버튼에 2장의 포커스 클래스를 더한다.

진행 중에는 버튼을 `disabled`로 두고 문구를 바꾼다. 예: '뉴스 가져오기' → '가져오는 중…'(앞에 스피너 `size-4 animate-spin rounded-full border-2 border-white/40 border-t-white`).

### 4.3 카테고리 바

뉴스 카드 목록 바로 위에 둔다. 칩을 가로로 나열하고, **마지막에 카테고리 추가 버튼**을 둔다.

- 순서: '전체' → DB 카테고리(이름순 또는 생성순) → '미분류'(categoryId가 null인 기사가 있을 때만) → **'+ 추가'**
- 선택 상태는 URL 검색 파라미터(`?category=<id>`, '미분류'는 `?category=none`)로 관리해 새로 고침해도 유지한다. 칩은 `<Link>`로 만든다.
- 줄이 넘치면 다음 줄로 감싼다(`flex-wrap`). 모바일에서도 가로 스크롤 대신 줄바꿈을 쓴다.

```tsx
<nav aria-label="카테고리" className="flex flex-wrap items-center gap-2">
  <Link href="/" aria-current={selected === null ? "page" : undefined} className={chip(selected === null)}>
    전체
  </Link>
  {categories.map((c) => (
    <Link key={c.id} href={`/?category=${c.id}`} aria-current={...} className={chip(selected === c.id)}>
      {c.name}
    </Link>
  ))}
  <AddCategoryButton />
</nav>
```

칩 클래스:
- 기본: `rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-sm font-medium text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50`
- 선택됨: `rounded-full border border-blue-600 bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white`

**카테고리 추가 버튼**은 칩과 같은 크기의 점선 칩이다. 누르면 그 자리에서 입력 칸으로 바뀐다.

- 버튼: `rounded-full border border-dashed border-zinc-300 px-3.5 py-1.5 text-sm font-medium text-zinc-500 hover:border-blue-400 hover:text-blue-600` — 문구 `+ 추가`, `aria-label="카테고리 추가"`
- 펼친 상태: `<form className="flex items-center gap-2">` 안에
  - 입력: `w-40 rounded-full border border-zinc-300 bg-white px-3.5 py-1.5 text-sm placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30`, placeholder `새 카테고리 이름`, 자동 포커스
  - '추가'(Primary, 작은 크기 `px-3 py-1.5`)와 '취소'(Secondary) 버튼
- Enter로 추가, Esc로 취소한다. `POST /api/categories`로 이름만 보내고, 설명은 카테고리 관리 화면에서 적는다.
- 이름이 비었거나 이미 있으면 입력 칸 아래에 `text-xs text-red-600`으로 오류를 보여 준다.

### 4.4 뉴스 카드 그리드

```tsx
<ul className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
  {articles.map((a) => <li key={a.id}><NewsCard article={a} /></li>)}
</ul>
```

발행일 최신순으로 보여 준다.

### 4.5 뉴스 카드

표시 항목(PRD F4): 카테고리 배지, 한국어 제목, 요약, 출처, 발행일, 원문 링크, 'Notion 저장' 버튼.

```
┌──────────────────────────────┐
│ [모델·연구]                 ✕ │  배지 · 삭제(마우스를 올리면 보임)
│                              │
│ 한국어 제목 (최대 2줄, 링크)    │
│ 요약 3~4문장 (최대 4줄)        │
│                              │
│ TechCrunch         2026.12.07 │  메타 (출처 왼쪽, 날짜 오른쪽)
│ ─────────────────────────── │
│ 원문 보기 ↗        [Notion 저장]│  액션
└──────────────────────────────┘
```

읽는 순서는 분류 → 제목 → 요약 → 출처·날짜 → 행동이다. 실제 코드는 `components/news-card.tsx`.

```tsx
<article className="group flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-5 transition-[border-color,box-shadow] duration-200 ease-out hover:border-zinc-300 hover:shadow-[0_8px_24px_-12px_rgb(24_24_27/0.18)] focus-within:border-zinc-300 sm:p-6">
  <div className="flex items-center justify-between">
    <span className="w-fit rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
      {article.category?.name ?? "미분류"}
    </span>
    <DeleteArticleButton />
  </div>
  <h2 className="mt-4 break-keep text-[1.0625rem] font-semibold leading-[1.45] tracking-[-0.01em] text-zinc-900">
    <a href={article.url} target="_blank" rel="noopener noreferrer" title={article.originalTitle}
       className="line-clamp-2 decoration-blue-600/40 decoration-2 underline-offset-4 hover:text-blue-700 hover:underline">
      {article.titleKo}
    </a>
  </h2>
  <p className="mt-2.5 line-clamp-4 break-keep text-sm leading-6 text-zinc-600">
    {article.summaryKo}
  </p>
  <div className="mt-auto flex items-baseline justify-between gap-3 pt-5 text-xs">
    <span className="truncate font-medium text-zinc-700">{article.source}</span>
    <time dateTime={iso} className="shrink-0 tabular-nums text-zinc-500">{formatted}</time>
  </div>
  <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-4">
    <a href={article.url} target="_blank" rel="noopener noreferrer"
       className="group/link inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700">
      원문 보기 <span aria-hidden className="group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5">↗</span>
    </a>
    <NotionSaveButton />
  </div>
</article>
```

- '미분류' 배지는 회색: `bg-zinc-100 text-zinc-600`
- 제목은 원문 링크이고, `title={article.originalTitle}`로 원래 영어 제목을 툴팁으로 보여 준다.
- **hover:** 카드는 위로 뜨지 않고 테두리가 한 단계 짙어지며 그림자가 은은하게 퍼진다. 제목은 `blue-700`과 밑줄, '원문 보기'의 ↗는 오른쪽 위로 살짝 움직인다. 움직임은 `motion-reduce:transition-none`을 따른다.
- **삭제(✕) 버튼:** 마우스를 쓰는 기기(`pointer-fine`)에서는 카드에 마우스를 올리거나 키보드 포커스가 갈 때만 보인다. 터치 기기에서는 늘 보인다.
- 발행일 형식: `2026.12.07` (`Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" })`)

**'Notion 저장' 버튼 상태**

| 상태 | 표시 |
|---|---|
| 기본 | Secondary 버튼 'Notion 저장' |
| 저장 중 | `disabled`, '저장 중…' |
| 저장됨 (`notionPageId` 있음) | 버튼 대신 `rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700` 라벨 '✓ 저장됨' |
| 실패 | 버튼은 기본 상태로 돌아가고, 카드 아래에 `mt-2 text-xs text-red-600` 오류 문구 |

## 5. 상태 화면

### 로딩
데이터를 기다리는 동안 `<Suspense>` fallback으로 카드 모양 스켈레톤 6개를 보여 준다.

```tsx
<div className="h-56 animate-pulse rounded-xl border border-zinc-200 bg-white p-5">
  <div className="h-5 w-16 rounded-full bg-zinc-100" />
  <div className="mt-3 h-5 w-4/5 rounded bg-zinc-100" />
  <div className="mt-3 space-y-2">
    <div className="h-3.5 rounded bg-zinc-100" />
    <div className="h-3.5 rounded bg-zinc-100" />
    <div className="h-3.5 w-2/3 rounded bg-zinc-100" />
  </div>
</div>
```

### 빈 상태
```tsx
<div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
  <p className="text-base font-medium text-zinc-900">아직 뉴스가 없어요</p>
  <p className="mt-1 text-sm text-zinc-500">'뉴스 가져오기'를 눌러 최신 AI 뉴스를 모아 보세요.</p>
</div>
```
특정 카테고리에 뉴스가 없으면: '이 카테고리에는 아직 뉴스가 없어요.'

### 알림 (뉴스 가져오기 결과·오류)
제목 줄 바로 아래에 한 줄 배너로 보여 준다.

- 성공: `rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800` — '새 기사 5건을 추가했어요.' / '새 기사가 없어요.'
- 일부 실패: 성공 배너에 'The Verge 소스를 가져오지 못했어요.'를 덧붙인다.
- 오류: `rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800`
- 상태 변화가 스크린 리더에 읽히도록 `role="status"`(오류는 `role="alert"`)를 단다.

## 6. 반응형

| 폭 | 카드 열 | 비고 |
|---|---|---|
| 기본 (< 768px) | 1열 | 제목 줄의 버튼은 제목 아래로 감싼다 |
| `md` (≥ 768px) | 2열 | |
| `lg` (≥ 1024px) | 3열 | 콘텐츠 폭 최대 `max-w-6xl` |

## 7. 문구 규칙

- 모든 UI 문구는 한국어, 부드러운 해요체로 쓴다. ('저장했어요', '가져오지 못했어요')
- 앱 이름은 **'AI 뉴스 수집기'**로 통일한다. (`app/layout.tsx`의 `metadata.title`도 이 이름으로 맞춘다.)
- 고정 문구: '전체', '미분류', '+ 추가', '뉴스 가져오기', 'Notion 저장', '저장됨', '원문 보기', '카테고리 관리'

## 8. 접근성 체크리스트

- [ ] 버튼은 `<button>`, 이동은 `<Link>`/`<a>`로 만든다.
- [ ] 선택된 카테고리 칩에 `aria-current="page"`
- [ ] 아이콘만 있는 버튼에 `aria-label`
- [ ] 외부 링크는 `target="_blank" rel="noopener noreferrer"`
- [ ] 텍스트 대비는 WCAG AA 이상 (`text-zinc-500` 미만의 옅은 색은 본문에 쓰지 않는다)
- [ ] 키보드만으로 필터 선택, 카테고리 추가, Notion 저장이 가능하다
