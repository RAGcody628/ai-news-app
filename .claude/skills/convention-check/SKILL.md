---
name: convention-check
description: 커밋 전 변경된 코드를 검토한다. 코딩 컨벤션 준수 여부와 코드 품질을 점검한다.
disable-model-invocation: true
allowed-tools: Bash(git *)
---

# 커밋 전 코드 검토

커밋하기 전에 변경된 코드가 [conventions.md](conventions.md)의 규칙을 지키는지 검토한다.

## 1. 변경된 코드 가져오기

현재 브랜치에서 변경된 코드를 모두 모은다.

- `git status --short`: 변경·추가된 파일 목록 (추적되지 않은 새 파일 포함)
- `git diff HEAD`: 아직 커밋하지 않은 변경 (스테이징 여부와 상관없이)
- 현재 브랜치가 `main`이 아니면 `git diff main...HEAD`로 브랜치에서 이미 커밋한 변경도 함께 본다.
- 추적되지 않은 새 파일은 diff에 나오지 않으니 파일 내용을 직접 읽는다.

변경된 코드가 없으면 '검토할 변경 사항이 없어요.'라고 알리고 끝낸다.

## 2. 규칙별 검토

[conventions.md](conventions.md)를 읽고, 변경된 줄을 기준으로 각 규칙을 **'통과'** 또는 **'개선 필요'**로 표시한다. 변경되지 않은 기존 코드는 검토하지 않는다.

결과는 아래 표 형식으로 보여 준다.

| 구분 | 규칙 | 결과 | 위치 |
|---|---|---|---|
| 네이밍 | 변수명·함수명은 카멜 케이스 | 통과 | |
| 코드 품질 | console.log 제거 | 개선 필요 | `app/api/fetch-news/route.ts:42` |

## 3. 개선 방법 안내

'개선 필요' 항목이 있으면 항목마다 다음을 알려 준다.

- 문제가 있는 위치 (`파일경로:줄번호`)
- 무엇이 규칙에 어긋나는지 한 줄 설명
- 수정 전·후 코드 예시

```ts
// 수정 전
const res = await fetch("https://techcrunch.com/feed/");

// 수정 후
const res = await fetch(process.env.TECHCRUNCH_RSS_URL!);
```

코드를 직접 고치지는 않는다. 수정은 사용자가 결정한다.

## 4. 결과

모든 항목이 '통과'라면 다음 문구를 출력한다.

> 커밋 준비가 완료되었습니다!

## 참조 파일
- 검토 기준: [conventions.md](conventions.md)
