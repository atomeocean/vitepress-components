<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { ElTag } from 'element-plus/es/components/tag/index.mjs'
import 'element-plus/theme-chalk/base.css'
import 'element-plus/theme-chalk/el-tag.css'

const { frontmatter, lang } = useData()

// 没写或写错都不显示，避免把转载误标成原创
const isOriginal = computed(() => frontmatter.value.sourceType === 'original')
const label = computed(() => (lang.value?.toLowerCase().startsWith('en') ? 'Original' : '原创'))
</script>

<template>
  <el-tag v-if="isOriginal" class="original-badge" size="small" disable-transitions>
    <slot>{{ label }}</slot>
  </el-tag>
</template>

<style scoped lang="scss">
// 多写一层 .el-tag，压过 Element Plus 的 .el-tag.el-tag--primary
.original-badge.el-tag.el-tag--primary {
  --el-tag-bg-color: var(--vp-c-brand-soft, rgba(100, 108, 255, 0.14));
  --el-tag-border-color: transparent;
  --el-tag-text-color: var(--vp-c-brand-1, #3451b2);
  font-weight: 500;
}
</style>
