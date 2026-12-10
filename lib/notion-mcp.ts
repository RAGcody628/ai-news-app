import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

// Notion 데이터베이스('AI 뉴스 북마크')의 속성 이름. 요약은 속성 대신 페이지 본문에 넣는다.
const PROPS = {
  title: "제목",
  originalTitle: "원제목",
  source: "출처",
  category: "카테고리",
  publishedAt: "발행일",
  url: "원문",
} as const;

export type NotionArticle = {
  titleKo: string | null;
  originalTitle: string;
  summaryKo: string | null;
  excerpt: string | null;
  source: string;
  categoryName: string | null;
  publishedAt: Date;
  url: string;
};

// Notion rich_text 한 덩어리의 최대 길이
const MAX_TEXT = 2000;
const text = (content: string) => [{ type: "text", text: { content: content.slice(0, MAX_TEXT) } }];

// 로컬에 설치된 @notionhq/notion-mcp-server를 stdio로 띄워 연결한다. (Node.js 런타임 전용)
async function connect() {
  const token = process.env.NOTION_TOKEN;
  if (!token) throw new Error("NOTION_TOKEN이 설정되어 있지 않습니다.");

  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [path.join(process.cwd(), "node_modules/@notionhq/notion-mcp-server/bin/cli.mjs")],
    env: { ...(process.env as Record<string, string>), NOTION_TOKEN: token },
    stderr: "pipe",
  });
  const client = new Client({ name: "ai-news-collector", version: "0.1.0" });
  await client.connect(transport);
  return client;
}

// MCP 도구를 호출하고 결과 텍스트(Notion API 응답 JSON)를 파싱한다.
async function callTool(client: Client, name: string, args: Record<string, unknown>) {
  const result = await client.callTool({ name, arguments: args });
  const content = result.content as { type: string; text?: string }[] | undefined;
  const raw = content?.find((c) => c.type === "text")?.text ?? "";
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(`${name} 응답을 해석하지 못했습니다: ${raw.slice(0, 200)}`);
  }
  if (result.isError || data.object === "error") {
    throw new Error(`${name} 실패: ${String(data.message ?? raw.slice(0, 200))}`);
  }
  return data;
}

// 데이터베이스의 data source id (Notion API 2025-09-03부터 페이지 parent로 쓴다)
let dataSourceId: string | undefined;

async function getDataSourceId(client: Client) {
  if (dataSourceId) return dataSourceId;
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!databaseId) throw new Error("NOTION_DATABASE_ID가 설정되어 있지 않습니다.");
  const db = await callTool(client, "API-retrieve-a-database", { database_id: databaseId });
  const sources = db.data_sources as { id: string }[] | undefined;
  if (!sources?.[0]) throw new Error("Notion 데이터베이스에 data source가 없습니다.");
  dataSourceId = sources[0].id;
  return dataSourceId;
}

// 기사를 Notion 데이터베이스에 페이지로 만들고, 만든 페이지 id를 돌려준다.
export async function saveArticleToNotion(article: NotionArticle): Promise<string> {
  const client = await connect();
  try {
    const parentId = await getDataSourceId(client);
    const summary = article.summaryKo ?? article.excerpt;
    const page = await callTool(client, "API-post-page", {
      parent: { type: "data_source_id", data_source_id: parentId },
      properties: {
        [PROPS.title]: { title: text(article.titleKo ?? article.originalTitle) },
        [PROPS.originalTitle]: { rich_text: text(article.originalTitle) },
        [PROPS.source]: { select: { name: article.source } },
        [PROPS.category]: { select: { name: article.categoryName ?? "미분류" } },
        [PROPS.publishedAt]: { date: { start: article.publishedAt.toISOString() } },
        [PROPS.url]: { url: article.url },
      },
      children: summary
        ? [{ object: "block", type: "paragraph", paragraph: { rich_text: text(summary) } }]
        : [],
    });
    if (typeof page.id !== "string") throw new Error("Notion 페이지 id를 받지 못했습니다.");
    return page.id;
  } finally {
    await client.close();
  }
}
