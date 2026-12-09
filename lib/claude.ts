import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

// PRD F3: 새 기사마다 Claude를 한 번 호출해 한국어 제목·요약·카테고리를 받는다.
const MODEL = "claude-sonnet-5-5";

// ANTHROPIC_API_KEY를 환경 변수에서 읽는다.
const client = new Anthropic();

// 고정 문구만 둔다(카테고리·기사는 user 메시지로) — 요청마다 같은 접두어가 되도록.
const SYSTEM_PROMPT = `당신은 해외 AI 뉴스를 한국 독자에게 전하는 뉴스 편집자입니다.
영어 기사 제목과 발췌문을 받아 다음을 만듭니다.

- titleKo: 자연스러운 한국어 기사 제목. 직역보다 뜻이 잘 전해지게 옮기고, 낚시성 표현은 덜어 냅니다.
- summaryKo: 한국어 요약 3~4문장. 기사체('~했다', '~이다')로 쓰고, 누가·무엇을·왜 중요한지를 담습니다.
- category: 주어진 카테고리 목록 중 기사에 가장 맞는 이름 하나. 설명을 참고해 고르고, 맞는 것이 없으면 '기타'를 고릅니다.

규칙:
- 제목과 발췌문에 있는 내용만 씁니다. 없는 수치나 사실을 추측해서 덧붙이지 않습니다.
- 발췌문이 짧으면 요약도 그만큼 짧게(최소 2문장) 씁니다.
- 회사·제품·사람 이름은 널리 쓰이는 한국어 표기를 쓰고, 표기가 낯설면 처음 한 번 괄호 안에 원문을 적습니다. 예: 앤트로픽(Anthropic)
- 모델명·버전명(GPT-5, Claude 등)은 원문 그대로 둡니다.`;

export type CategoryOption = { name: string; description: string | null };

export type ArticleInput = {
  source: string;
  originalTitle: string;
  excerpt: string | null;
};

export type ArticleAnalysis = {
  titleKo: string;
  summaryKo: string;
  categoryName: string;
};

function buildUserMessage(article: ArticleInput, categories: CategoryOption[]) {
  const categoryList = categories
    .map((c) => (c.description ? `- ${c.name}: ${c.description}` : `- ${c.name}`))
    .join("\n");

  return `<categories>
${categoryList}
</categories>

<article>
출처: ${article.source}
제목: ${article.originalTitle}
발췌: ${article.excerpt ?? "(발췌 없음)"}
</article>`;
}

// 실패하면 null을 돌려준다. 기사는 번역 전 상태로 남고 다음 '뉴스 가져오기' 때 다시 시도된다.
export async function analyzeArticle(
  article: ArticleInput,
  categories: CategoryOption[],
): Promise<ArticleAnalysis | null> {
  // 카테고리가 하나도 없어도 번역·요약은 한다. 이때 '기타'를 고르게 되고, DB에 '기타'가 없으니 미분류가 된다.
  const names = categories.length > 0 ? categories.map((c) => c.name) : ["기타"];

  // 카테고리 목록이 DB에서 바뀔 수 있으므로 스키마를 호출할 때마다 만든다.
  // z.enum이라 목록 밖의 이름은 나오지 않는다.
  const schema = z.object({
    titleKo: z.string().min(1),
    summaryKo: z.string().min(1),
    category: z.enum(names as [string, ...string[]]),
  });

  try {
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 2000,
      // 단순 번역·분류라 낮은 effort로 충분하다(비용·속도 절약).
      output_config: { effort: "low", format: betaZodOutputFormat(schema) },
      // 안전 분류기가 거절하면 서버가 다른 모델로 다시 시도한다.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserMessage(article, categories) }],
    });

    if (response.stop_reason !== "end_turn" || !response.parsed_output) {
      console.warn(
        `[claude] 응답을 쓸 수 없어요 (stop_reason=${response.stop_reason}): ${article.originalTitle}`,
      );
      return null;
    }

    const { titleKo, summaryKo, category } = response.parsed_output;
    return { titleKo: titleKo.trim(), summaryKo: summaryKo.trim(), categoryName: category };
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      console.error("[claude] API 키가 올바르지 않아요. ANTHROPIC_API_KEY를 확인해 주세요.");
    } else if (error instanceof Anthropic.RateLimitError) {
      console.error("[claude] 요청 한도를 넘었어요:", error.message);
    } else if (error instanceof Anthropic.APIError) {
      console.error(`[claude] API 오류 ${error.status}:`, error.message);
    } else {
      console.error("[claude] 번역 실패:", error);
    }
    return null;
  }
}
