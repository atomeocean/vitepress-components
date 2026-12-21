<script lang="ts">
import { defineAsyncComponent, defineComponent, h, type Component } from 'vue'
import RelatedArticlesList from './RelatedArticlesList.vue'
import type { RelatedArticleEntry, RelatedArticleMetaMap } from './relatedArticles'

// 每个加载函数只建一次异步组件，数据在首次用到时加载并缓存
const asyncLists = new WeakMap<() => Promise<RelatedArticleMetaMap>, Component>()

const listWithLoadedMeta = (load: () => Promise<RelatedArticleMetaMap>) => {
  let list = asyncLists.get(load)
  if (!list) {
    list = defineAsyncComponent(async () => {
      const meta = await load()
      return defineComponent({
        props: { entries: { type: Array, required: true } },
        setup: (props) => () =>
          h(RelatedArticlesList, { entries: props.entries as RelatedArticleEntry[], meta }),
      })
    })
    asyncLists.set(load, list)
  }
  return list
}
</script>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { useData } from 'vitepress'
import { relatedArticlesKey } from './relatedArticles'

const { page } = useData()
const options = inject(relatedArticlesKey, {})

const entries = computed<RelatedArticleEntry[]>(() => {
  const raw = options.resolveEntries
    ? options.resolveEntries(page.value)
    : page.value.frontmatter.relatedArticles
  return Array.isArray(raw) ? raw : []
})

const metaSource = options.meta
const list = typeof metaSource === 'function' ? listWithLoadedMeta(metaSource) : RelatedArticlesList
// 异步时不能传 meta：未声明的属性会透传到内层列表，覆盖已加载的数据
const listProps = computed(() =>
  typeof metaSource === 'function'
    ? { entries: entries.value }
    : { entries: entries.value, meta: metaSource },
)
</script>

<template>
  <!-- 没有条目时不渲染，异步 meta 也就不会被加载 -->
  <component :is="list" v-if="entries.length > 0" v-bind="listProps" />
</template>
