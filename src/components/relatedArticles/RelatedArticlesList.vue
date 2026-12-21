<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { ElCard } from 'element-plus/es/components/card/index.mjs'
import { ElIcon } from 'element-plus/es/components/icon/index.mjs'
import { ElSpace } from 'element-plus/es/components/space/index.mjs'
import { ElTag } from 'element-plus/es/components/tag/index.mjs'
import 'element-plus/theme-chalk/base.css'
import 'element-plus/theme-chalk/el-card.css'
import 'element-plus/theme-chalk/el-icon.css'
import 'element-plus/theme-chalk/el-space.css'
import 'element-plus/theme-chalk/el-tag.css'
import { ArrowRight, Collection } from '@element-plus/icons-vue'
import type { RelatedArticleEntry, RelatedArticleMeta } from './relatedArticles'

interface ResolvedArticle {
  title: string
  href: string
  isExternal: boolean
  category?: string
  description?: string
}

const props = defineProps<{
  entries: RelatedArticleEntry[]
  meta?: Record<string, RelatedArticleMeta>
}>()

const { frontmatter, lang } = useData()

const isEn = computed(() => lang.value?.toLowerCase().startsWith('en') ?? false)
const headingText = computed(() => (isEn.value ? 'Related Articles' : '相关文章'))
const totalText = computed(() =>
  isEn.value ? `${total.value} in total` : `共 ${total.value} 篇`,
)

const isExternalHref = (href: string) => /^https?:\/\//.test(href)

// 去掉 .md 后缀；href 可带 #锚点，此时 .md 不在结尾，漏掉会拼成 /a/b.md.html 而 404
const normalizeHref = (href: string) => href.replace(/\.md(?=#|$)/, '')

// 与站点数据加载器的 key 约定一致：去 .md 与 #锚点，目录形式（尾部 /）补回 index
const toMetaKey = (href: string) =>
  normalizeHref(href)
    .replace(/#.*$/, '')
    .replace(/\/$/, '/index')

// 渲染顺序与条目顺序一致；只写站内链接的条目从 meta 解析标题和描述
const items = computed<ResolvedArticle[]>(() =>
  props.entries.flatMap((entry) => {
    const link = typeof entry === 'string' ? { href: entry } : entry
    if (!link || typeof link.href !== 'string' || !link.href) return []

    const isExternal = isExternalHref(link.href)
    const meta = isExternal ? undefined : props.meta?.[toMetaKey(link.href)]
    return {
      href: isExternal ? link.href : withBase(normalizeHref(link.href)),
      isExternal,
      category: link.category,
      // 死链或没有 meta 时直接展示链接本身，便于发现
      title: link.title ?? meta?.title ?? link.href,
      // 只有自动解析的条目才带出目标页描述
      description: link.description ?? (link.title ? undefined : meta?.description),
    }
  }),
)

const total = computed(() => items.value.length)

// layout: page 的页面没有 .vp-doc 版心，组件自己补宽度和留白
const isPageLayout = computed(() => frontmatter.value.layout === 'page')
</script>

<template>
  <section
    v-if="total > 0"
    class="related-articles"
    :class="{ 'related-articles--page': isPageLayout }"
  >
    <div class="related-articles__head">
      <el-icon class="related-articles__head-icon" aria-hidden="true"><Collection /></el-icon>
      <h2 class="related-articles__title">{{ headingText }}</h2>
      <el-tag class="related-articles__count" size="small" type="info" effect="plain" round>
        {{ totalText }}
      </el-tag>
    </div>

    <el-space direction="vertical" :size="12" fill class="related-articles__list">
      <el-card
        v-for="(article, i) in items"
        :key="`${i}-${article.href}`"
        class="related-articles__card"
        shadow="hover"
        body-class="related-articles__card-body"
      >
        <a
          :href="article.href"
          class="related-articles__link"
          :target="article.isExternal ? '_blank' : undefined"
          :rel="article.isExternal ? 'noreferrer' : undefined"
        >
          <span class="related-articles__num" aria-hidden="true">{{
            String(i + 1).padStart(2, '0')
          }}</span>

          <div class="related-articles__body">
            <div class="related-articles__title-row">
              <span class="related-articles__t">{{ article.title }}</span>
              <el-tag
                v-if="article.category"
                class="related-articles__category"
                size="small"
                type="primary"
                effect="light"
                round
              >
                {{ article.category }}
              </el-tag>
            </div>
            <p v-if="article.description" class="related-articles__desc">
              {{ article.description }}
            </p>
          </div>

          <el-icon class="related-articles__arrow" aria-hidden="true"><ArrowRight /></el-icon>
        </a>
      </el-card>
    </el-space>
  </section>
</template>

<style scoped lang="scss">
.related-articles {
  margin-top: 48px;
  padding-top: 28px;
  border-top: 1px solid var(--vp-c-divider, #e2e2e3);

  // 宿主已有带 max-width 的包装层时，可覆写这几个变量把留白交还给容器
  &--page {
    max-width: var(--related-articles-max-width, 1440px);
    margin: var(--related-articles-margin-top, 0) auto 0;
    padding-right: var(--related-articles-padding-x, 24px);
    padding-bottom: var(--related-articles-padding-bottom, 64px);
    padding-left: var(--related-articles-padding-x, 24px);

    @media (min-width: 768px) {
      padding-right: var(--related-articles-padding-x, 32px);
      padding-bottom: var(--related-articles-padding-bottom, 80px);
      padding-left: var(--related-articles-padding-x, 32px);
    }
  }

  &__head {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 18px;
  }

  &__head-icon {
    font-size: 20px;
    color: var(--vp-c-brand-1, #3451b2);
  }

  &__title {
    flex: 1;
    margin: 0;
    padding: 0;
    border: none;
    font-size: 18px;
    font-weight: 600;
    color: var(--vp-c-text-1, rgba(60, 60, 67));
  }

  // 嵌套写法提高选择器权重，压过 el-tag 自带的 .el-tag--info / --primary 配色
  .related-articles__count {
    --el-tag-bg-color: transparent;
    --el-tag-border-color: var(--vp-c-divider, #e2e2e3);
    --el-tag-text-color: var(--vp-c-text-2, rgba(60, 60, 67, 0.78));
  }

  .related-articles__category {
    --el-tag-bg-color: var(--vp-c-brand-soft, rgba(100, 108, 255, 0.14));
    --el-tag-border-color: transparent;
    --el-tag-text-color: var(--vp-c-brand-1, #3451b2);
  }

  &__list {
    width: 100%;
  }

  &__card {
    --el-card-border-color: var(--vp-c-divider, #e2e2e3);
    --el-card-bg-color: var(--vp-c-bg-soft, #f6f6f7);
    border-radius: 10px;
    transition: transform 0.2s ease;

    &:hover {
      transform: translateY(-1px);

      .related-articles__t,
      .related-articles__num,
      .related-articles__arrow {
        color: var(--vp-c-brand-1, #3451b2);
      }

      .related-articles__arrow {
        transform: translateX(4px);
      }
    }
  }

  :deep(.related-articles__card-body) {
    padding: 14px 16px;
  }

  &__link {
    display: flex;
    align-items: center;
    gap: 14px;
    text-decoration: none;
    color: var(--vp-c-text-1, rgba(60, 60, 67));
  }

  &__num {
    font-family: var(--vp-font-family-mono, monospace);
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    color: var(--vp-c-text-3, rgba(60, 60, 67, 0.56));
    transition: color 0.2s;
  }

  &__body {
    flex: 1;
    min-width: 0;
  }

  &__title-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__t {
    font-size: 15px;
    line-height: 1.5;
    transition: color 0.2s;
  }

  &__desc {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    margin: 4px 0 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--vp-c-text-3, rgba(60, 60, 67, 0.56));
  }

  &__arrow {
    font-size: 14px;
    color: var(--vp-c-text-3, rgba(60, 60, 67, 0.56));
    transition: color 0.2s, transform 0.25s cubic-bezier(0.2, 0.7, 0.2, 1);
  }

  @media (prefers-reduced-motion: reduce) {
    &__card,
    &__arrow {
      transition: none;
    }

    &__card:hover,
    &__card:hover .related-articles__arrow {
      transform: none;
    }
  }
}
</style>
