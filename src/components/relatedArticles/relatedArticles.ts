import type { InjectionKey } from 'vue'
import type { PageData } from 'vitepress'

/** frontmatter 中的对象形式条目；省略 title 时按 href 从 meta 解析目标页标题 */
export interface RelatedArticleLink {
  title?: string
  href: string
  category?: string
  description?: string
}

/** 条目：完整对象，或仅站内链接字符串（根路径，如 /guide/getting-started.md） */
export type RelatedArticleEntry = string | RelatedArticleLink

/** 站点数据加载器提供的映射值，key 为站内路径（无 .md 后缀，目录形式补 index） */
export interface RelatedArticleMeta {
  title: string
  description?: string
  lastUpdated?: string
}

export type RelatedArticleMetaMap = Record<string, RelatedArticleMeta>

export interface RelatedArticlesOptions {
  /** 站内路径 -> 目标页标题/描述，用于只写了链接的条目；传加载函数则按需异步加载，不进主包 */
  meta?: RelatedArticleMetaMap | (() => Promise<RelatedArticleMetaMap>)
  /** 自定义条目来源；默认取 frontmatter.relatedArticles */
  resolveEntries?: (page: PageData) => RelatedArticleEntry[] | undefined
}

// 必须用 Symbol.for：dev 下 Vite 预构建只打包 JS/TS，本文件会在预构建产物和 .vue 的源码引用里各加载一份，
// 普通 Symbol 两份不相等，组件 inject 不到插件 provide 的值
export const relatedArticlesKey: InjectionKey<RelatedArticlesOptions> = Symbol.for(
  '@atomeocean/vitepress-components:related-articles',
)
