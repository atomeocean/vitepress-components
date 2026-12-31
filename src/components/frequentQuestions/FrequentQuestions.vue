<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { ElCollapse, ElCollapseItem } from 'element-plus/es/components/collapse/index.mjs'
import { ElTag } from 'element-plus/es/components/tag/index.mjs'
import 'element-plus/theme-chalk/base.css'
import 'element-plus/theme-chalk/el-collapse.css'
import 'element-plus/theme-chalk/el-collapse-item.css'
import 'element-plus/theme-chalk/el-tag.css'
import type { FAQItem } from './frequentQuestions'

const props = defineProps<{
  items: FAQItem[]
  /** 规格 key → 列头文字，缺省时直接显示 key */
  specLabels?: Record<string, string>
}>()

const { lang } = useData()
const splitTagText = computed(() =>
  lang.value?.toLowerCase().startsWith('en') ? 'Varies by option' : '按规格不同',
)

// 列顺序跟 specLabels 走，与页面上的规格选择器一致；没列出的 key 排在后面
const answerColumns = (item: FAQItem) => {
  const bySpec = item.answersBySpec ?? {}
  const ordered = Object.keys(props.specLabels ?? {}).filter((key) => key in bySpec)
  const extras = Object.keys(bySpec).filter((key) => !ordered.includes(key))
  return [...ordered, ...extras].map((key) => ({
    key,
    label: props.specLabels?.[key] ?? key,
    text: bySpec[key],
  }))
}

const isExternal = (href: string) => /^https?:\/\//i.test(href)

const resolveHref = (href: string) =>
  isExternal(href) ? href : withBase(href.replace(/\.md(?=[?#]|$)/, ''))

const itemName = (item: FAQItem, index: number) => item.id ?? `faq-${index}`

const active = ref('')

onMounted(() => {
  const hash = decodeURIComponent(location.hash.slice(1))
  if (hash && props.items?.some((item) => item.id === hash)) active.value = hash
})
</script>

<template>
  <el-collapse v-if="items?.length" v-model="active" accordion class="frequent-questions">
    <el-collapse-item
      v-for="(item, index) in items"
      :id="item.id"
      :key="itemName(item, index)"
      :name="itemName(item, index)"
    >
      <template #title>
        <span class="fq-question">{{ item.question }}</span>
        <el-tag v-if="item.answersBySpec" class="fq-split-tag" size="small" round>
          {{ splitTagText }}
        </el-tag>
      </template>
      <div v-if="item.answersBySpec" class="fq-answer-columns">
        <div v-for="column in answerColumns(item)" :key="column.key" class="fq-answer-column">
          <div class="fq-answer-column-label">{{ column.label }}</div>
          <p class="fq-answer">{{ column.text }}</p>
        </div>
      </div>
      <p v-else class="fq-answer">{{ item.answer }}</p>
      <a
        v-if="item.link"
        class="fq-link"
        :href="resolveHref(item.link.href)"
        :target="isExternal(item.link.href) ? '_blank' : undefined"
        :rel="isExternal(item.link.href) ? 'noopener noreferrer' : undefined"
      >
        {{ item.link.label }}<span class="fq-link-arrow" aria-hidden="true">→</span>
      </a>
    </el-collapse-item>
  </el-collapse>
</template>

<style scoped lang="scss">
.frequent-questions {
  border: none;
  margin: 16px 0;

  :deep(.el-collapse-item) {
    border-top: 1px solid var(--vp-c-divider, #e2e2e3);

    &.is-active {
      .fq-question,
      .el-collapse-item__arrow {
        color: var(--vp-c-brand-1, #3451b2);
      }
    }

    .el-collapse-item__header {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 44px;
      height: auto;
      padding: 14px 0;
      border-bottom: none;
      background-color: transparent;

      &:hover .fq-question {
        color: var(--vp-c-brand-1, #3451b2);
      }

      &:focus-visible {
        outline: 2px solid var(--vp-c-brand-1, #3451b2);
        outline-offset: -2px;
      }
    }

    .el-collapse-item__arrow {
      color: var(--vp-c-text-3, rgba(60, 60, 67, 0.56));
      transition: transform 0.25s ease, color 0.25s ease;
    }

    .el-collapse-item__wrap {
      border-bottom: none;
      background-color: transparent;
    }

    .el-collapse-item__content {
      // 右侧留出展开图标的宽度
      padding: 0 24px 18px 0;
      border-top: none;
      font-size: 15px;
      line-height: 1.8;
      color: var(--vp-c-text-2, rgba(60, 60, 67, 0.78));
    }
  }

  .fq-question {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.5;
    color: var(--vp-c-text-1, rgba(60, 60, 67));
    transition: color 0.25s ease;
  }

  .fq-answer {
    margin: 0;
    white-space: pre-wrap;
  }

  // 嵌套写法提高选择器权重，压过 el-tag 自带的 .el-tag--primary 配色
  .fq-split-tag {
    --el-tag-bg-color: var(--vp-c-brand-soft, rgba(100, 108, 255, 0.14));
    --el-tag-border-color: transparent;
    --el-tag-text-color: var(--vp-c-brand-1, #3451b2);
    margin-left: 8px;
  }

  .fq-answer-columns {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 16px;
  }

  .fq-answer-column {
    border-left: 2px solid var(--vp-c-brand-1, #3451b2);
    padding-left: 14px;
  }

  .fq-answer-column-label {
    font-size: 13px;
    font-weight: 700;
    color: var(--vp-c-brand-1, #3451b2);
    margin-bottom: 4px;
  }

  .fq-link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-top: 12px;
    font-size: 14px;
    font-weight: 500;
    color: var(--vp-c-brand-1, #3451b2);
    text-decoration: none;

    &:hover {
      color: var(--vp-c-brand-2, #3a5ccc);

      .fq-link-arrow {
        transform: translateX(3px);
      }
    }
  }

  .fq-link-arrow {
    transition: transform 0.2s ease;
  }

  @media (max-width: 640px) {
    :deep(.el-collapse-item) {
      .el-collapse-item__header {
        padding: 12px 0;
      }

      .el-collapse-item__content {
        padding: 0 24px 16px 0;
      }
    }
  }
}
</style>
