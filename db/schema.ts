import { relations } from "drizzle-orm";
import {
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  // Claude가 분류할 때 참고하는 설명
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    source: text("source").notNull(), // 'TechCrunch' / 'The Verge'
    url: text("url").notNull().unique(), // 중복 판정 기준
    originalTitle: text("original_title").notNull(),
    // RSS 본문 발췌(평문). 번역 전 카드 요약 자리에 보여 주고, Claude 번역 입력으로도 쓴다.
    excerpt: text("excerpt"),
    // Claude 번역 전에는 null. 나중에 titleKo가 null인 기사만 골라 번역한다.
    titleKo: text("title_ko"),
    summaryKo: text("summary_ko"),
    // 카테고리가 삭제되면 null('미분류')이 된다.
    categoryId: integer("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
    notionPageId: text("notion_page_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("articles_published_at_idx").on(table.publishedAt),
    index("articles_category_id_idx").on(table.categoryId),
  ],
);

export const categoriesRelations = relations(categories, ({ many }) => ({
  articles: many(articles),
}));

export const articlesRelations = relations(articles, ({ one }) => ({
  category: one(categories, {
    fields: [articles.categoryId],
    references: [categories.id],
  }),
}));

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
