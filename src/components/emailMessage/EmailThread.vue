<!--多封往来邮件：整串是一张羊皮纸，主题写一次，里面按顺序放 EmailMessage-->
<script setup lang="ts">
defineProps<{
  subject?: string
}>()
</script>

<template>
  <section class="email-thread">
    <div v-if="subject" class="email-thread__subject">{{ subject }}</div>
    <slot />
  </section>
</template>

<style scoped lang="scss">
@use './parchment' as *;

.email-thread {
  @include parchment-surface;
  padding: 50px 48px;

  // 子邮件来自 markdown 的插槽，不带本组件的 scoped 属性，只能用 :deep
  :deep(.email-message) {
    margin: 0;
    padding: 16px 20px;
    border-radius: 0;
    background: none;
    box-shadow: none;
  }

  :deep(.email-message::after) {
    content: none;
  }

  :deep(.email-message + .email-message) {
    border-top: 1px solid var(--vp-c-divider);
  }
}

.email-thread__subject {
  @include parchment-serif;
  padding: 14px 20px;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: 19px;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: 0.5px;
  color: var(--vp-c-text-1);
}

@media (max-width: 640px) {
  .email-thread {
    padding: 34px 30px;

    :deep(.email-message) {
      padding: 14px 8px;
    }
  }

  .email-thread__subject {
    padding: 12px 8px;
  }
}
</style>
