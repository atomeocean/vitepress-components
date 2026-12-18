<!--文章里展示一封邮件，羊皮纸样式，只读。正文直接写在标签里（markdown）；放进 EmailThread 时由外框统一成一张纸-->
<script setup lang="ts">
import { computed } from 'vue'
// 从组件深路径引入：'element-plus' 根入口会让 VitePress 把整套组件打进站点的主题包
import { ElAvatar } from 'element-plus/es/components/avatar/index.mjs'
import { ElIcon } from 'element-plus/es/components/icon/index.mjs'
import 'element-plus/theme-chalk/base.css'
import 'element-plus/theme-chalk/el-avatar.css'
import 'element-plus/theme-chalk/el-icon.css'
import { Paperclip } from '@element-plus/icons-vue'
import { initialOf, parseMailbox } from './emailAddress'

const props = defineProps<{
  from: string
  subject?: string
  to?: string
  cc?: string
  date?: string
  attachments?: string[]
}>()

const sender = computed(() => parseMailbox(props.from))
const senderName = computed(() => sender.value.name || sender.value.address)
</script>

<template>
  <article class="email-message">
    <div v-if="subject" class="email-message__subject">{{ subject }}</div>
    <div class="email-message__header">
      <el-avatar :size="36" class="email-message__avatar" aria-hidden="true">{{ initialOf(senderName) }}</el-avatar>
      <div class="email-message__people">
        <div class="email-message__sender">
          <span class="email-message__name">{{ senderName }}</span>
          <span v-if="sender.name && sender.address" class="email-message__address">&lt;{{ sender.address }}&gt;</span>
        </div>
        <div v-if="to" class="email-message__line"><span class="email-message__label">收件人</span>{{ to }}</div>
        <div v-if="cc" class="email-message__line"><span class="email-message__label">抄送</span>{{ cc }}</div>
      </div>
      <span v-if="date" class="email-message__date">{{ date }}</span>
    </div>
    <div class="email-message__body">
      <slot />
    </div>
    <ul v-if="attachments?.length" class="email-message__attachments">
      <li v-for="name in attachments" :key="name" class="email-message__attachment">
        <el-icon><Paperclip /></el-icon>{{ name }}
      </li>
    </ul>
  </article>
</template>

<style scoped lang="scss">
@use './parchment' as *;

.email-message {
  @include parchment-surface;
  padding: 58px 60px;
}

.email-message__subject {
  @include parchment-serif;
  margin-bottom: 12px;
  font-size: 19px;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: 0.5px;
  color: var(--vp-c-text-1);
}

.email-message__header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.email-message__avatar {
  flex-shrink: 0;
  background: radial-gradient(circle at 35% 30%, #b3443a, var(--seal) 60%, #5e1712);
  --el-avatar-text-color: #f6e3c4;
  font-family: Georgia, 'Songti SC', serif;
  font-weight: 600;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--seal) 35%, transparent), 0 2px 4px rgba(60, 20, 10, 0.4);
}

.email-message__people {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  overflow-wrap: anywhere;
}

.email-message__sender {
  font-size: 14px;
}

.email-message__name {
  margin-right: 6px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.email-message__address {
  color: var(--vp-c-text-2);
}

.email-message__label {
  margin-right: 6px;
  color: var(--vp-c-text-3);
}

.email-message__date {
  flex-shrink: 0;
  font-family: Georgia, serif;
  font-size: 13px;
  font-style: italic;
  line-height: 1.7;
  color: var(--vp-c-text-3);
}

.email-message__body {
  @include parchment-serif;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 16px;
  line-height: 1.95;
  overflow-wrap: anywhere;

  > :deep(:first-child) {
    margin-top: 0;
  }

  > :deep(:last-child) {
    margin-bottom: 0;
  }

  :deep(strong) {
    color: var(--ink);
  }
}

.email-message__attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

.email-message__attachment {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  padding: 2px 10px;
  border: 1px solid color-mix(in srgb, var(--ink) 25%, transparent);
  border-radius: 6px;
  background-color: color-mix(in srgb, var(--parchment-edge) 25%, transparent);
  font-size: 13px;
  color: var(--vp-c-text-2);
}

@media (max-width: 640px) {
  .email-message {
    padding: 40px 40px;
  }

  .email-message__header {
    flex-wrap: wrap;
  }

  .email-message__date {
    flex-basis: 100%;
    padding-left: 48px;
  }
}
</style>
