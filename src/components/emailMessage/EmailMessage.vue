<!--文章里展示一封邮件，羊皮纸样式，只读。正文直接写在标签里（markdown）；放进 EmailThread 时由外框统一成一张纸-->
<script setup lang="ts">
import { computed } from 'vue'
import { initialOf, parseMailbox } from './emailAddress'

const props = withDefaults(
  defineProps<{
    from: string
    subject?: string
    to?: string
    cc?: string
    date?: string
    attachments?: string[]
    toLabel?: string
    ccLabel?: string
  }>(),
  { toLabel: '收件人', ccLabel: '抄送' }
)

const sender = computed(() => parseMailbox(props.from))
const senderName = computed(() => sender.value.name || sender.value.address)
</script>

<template>
  <article class="email-message">
    <div v-if="subject" class="email-message__subject">{{ subject }}</div>
    <div class="email-message__header">
      <span class="email-message__avatar" aria-hidden="true">{{ initialOf(senderName) }}</span>
      <div class="email-message__people">
        <div class="email-message__sender">
          <span class="email-message__name">{{ senderName }}</span>
          <span v-if="sender.name && sender.address" class="email-message__address">&lt;{{ sender.address }}&gt;</span>
        </div>
        <div v-if="to" class="email-message__line"><span class="email-message__label">{{ toLabel }}</span>{{ to }}</div>
        <div v-if="cc" class="email-message__line"><span class="email-message__label">{{ ccLabel }}</span>{{ cc }}</div>
      </div>
      <span v-if="date" class="email-message__date">{{ date }}</span>
    </div>
    <div class="email-message__body">
      <slot />
    </div>
    <ul v-if="attachments?.length" class="email-message__attachments">
      <li v-for="name in attachments" :key="name" class="email-message__attachment">
        <svg class="email-message__clip" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 11.5l-8.2 8.2a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8" />
        </svg>{{ name }}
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
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #b3443a, var(--seal) 60%, #5e1712);
  color: #f6e3c4;
  font-size: 14px;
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

.email-message__clip {
  width: 1em;
  height: 1em;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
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
