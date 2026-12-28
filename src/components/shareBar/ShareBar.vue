<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { ElButton } from 'element-plus/es/components/button/index.mjs'
import { ElIcon } from 'element-plus/es/components/icon/index.mjs'
import 'element-plus/theme-chalk/base.css'
import 'element-plus/theme-chalk/el-button.css'
import 'element-plus/theme-chalk/el-icon.css'
import { Link, Share } from '@element-plus/icons-vue'
import { linkedinIconSvg, sinaWeiboIconSvg, wechatIconSvg, xIconSvg } from './brandIcons'
import { pageUrl, shareSiteUrl, type ShareChannel, type ShareSite } from './shareLinks'

const props = defineProps<{
  siteOrigin: string
}>()

const emit = defineEmits<{
  share: [channel: ShareChannel]
}>()

const { page, lang } = useData()

const isEnglish = computed(() => lang.value?.toLowerCase().startsWith('en') ?? false)
const text = computed(() => isEnglish.value
  ? {
      heading: 'Share this article',
      copyLink: 'Copy link',
      copied: 'Copied',
      copyFailed: 'Copy failed',
      wechat: 'WeChat',
      wechatHint: 'Scan with WeChat, then tap ··· in the top-right corner to forward it.',
      more: 'More',
    }
  : {
      heading: '分享这篇文章',
      copyLink: '复制链接',
      copied: '已复制',
      copyFailed: '复制失败',
      wechat: '微信',
      wechatHint: '用微信扫一扫打开，再点右上角「···」转发给朋友或朋友圈',
      more: '更多',
    }
)

const url = computed(() => pageUrl(props.siteOrigin, page.value.relativePath))
const title = computed(() => page.value.title)

const sites = computed(() => {
  const all: { site: ShareSite, label: string, icon: string }[] = [
    { site: 'x', label: 'X', icon: xIconSvg },
    { site: 'linkedin', label: 'LinkedIn', icon: linkedinIconSvg },
    { site: 'weibo', label: '微博', icon: sinaWeiboIconSvg },
  ]
  return isEnglish.value ? all.filter(({ site }) => site !== 'weibo') : all
})

const canUseSystemShare = ref(false)
onMounted(() => {
  canUseSystemShare.value = typeof navigator.share === 'function'
})

const copyState = ref<'idle' | 'copied' | 'failed'>('idle')
let copyStateTimer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(copyStateTimer))

const copyLabel = computed(() => ({
  idle: text.value.copyLink,
  copied: text.value.copied,
  failed: text.value.copyFailed,
})[copyState.value])

async function copyLink() {
  try {
    await navigator.clipboard.writeText(url.value)
    copyState.value = 'copied'
    emit('share', 'copy_link')
  } catch {
    copyState.value = 'failed'
  }
  clearTimeout(copyStateTimer)
  copyStateTimer = setTimeout(() => { copyState.value = 'idle' }, 2000)
}

const isWechatOpen = ref(false)
const wechatQrCode = ref('')

async function toggleWechat() {
  isWechatOpen.value = !isWechatOpen.value
  if (!isWechatOpen.value) return
  const { renderSVG } = await import('uqr')
  wechatQrCode.value = renderSVG(url.value, { border: 2 })
  emit('share', 'wechat')
}

// 站内跳转时组件实例会被复用，不重置的话二维码还是上一页的地址
watch(() => page.value.relativePath, () => {
  isWechatOpen.value = false
  wechatQrCode.value = ''
  copyState.value = 'idle'
})

async function shareWithSystem() {
  try {
    await navigator.share({ title: title.value, url: url.value })
    emit('share', 'system')
  } catch {
    // 读者关掉了系统分享面板
  }
}
</script>

<template>
  <section class="share-bar" :aria-label="text.heading">
    <div class="share-row">
      <span class="share-heading">{{ text.heading }}</span>
      <div class="share-buttons">
        <el-button round :class="{ 'is-copied': copyState === 'copied' }" @click="copyLink">
          <el-icon><Link /></el-icon>
          <span aria-live="polite">{{ copyLabel }}</span>
        </el-button>
        <el-button round :class="{ 'is-active': isWechatOpen }" :aria-expanded="isWechatOpen" @click="toggleWechat">
          <span class="brand-icon" v-html="wechatIconSvg" />
          <span>{{ text.wechat }}</span>
        </el-button>
        <el-button
          v-for="item in sites"
          :key="item.site"
          tag="a"
          round
          :href="shareSiteUrl(item.site, url, title)"
          target="_blank"
          rel="noopener noreferrer"
          @click="emit('share', item.site)"
        >
          <span class="brand-icon" v-html="item.icon" />
          <span>{{ item.label }}</span>
        </el-button>
        <el-button v-if="canUseSystemShare" round @click="shareWithSystem">
          <el-icon><Share /></el-icon>
          <span>{{ text.more }}</span>
        </el-button>
      </div>
    </div>
    <div v-if="isWechatOpen" class="wechat-panel">
      <div class="wechat-qr-code" v-html="wechatQrCode" />
      <p class="wechat-hint">{{ text.wechatHint }}</p>
    </div>
  </section>
</template>

<style scoped lang="scss">
.share-bar {
  margin-top: var(--share-bar-margin-top, 48px);
  padding: 16px 0;
  border-top: 1px solid var(--vp-c-divider, #e2e2e3);
}

.share-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.share-heading {
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-2, #67676c);
}

.share-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  // 站点不加载 Element Plus 暗色变量，按钮颜色改用 VitePress 变量才能跟着切换
  .el-button {
    --el-button-bg-color: var(--vp-c-bg, #fff);
    --el-button-border-color: var(--vp-c-divider, #dcdfe6);
    --el-button-text-color: var(--vp-c-text-1, #3c3c43);
    --el-button-hover-bg-color: var(--vp-c-brand-soft, rgba(100, 108, 255, 0.14));
    --el-button-hover-border-color: var(--vp-c-brand-1, #3451b2);
    --el-button-hover-text-color: var(--vp-c-brand-1, #3451b2);
    --el-button-active-bg-color: var(--vp-c-brand-soft, rgba(100, 108, 255, 0.14));
    --el-button-active-border-color: var(--vp-c-brand-1, #3451b2);
    --el-button-active-text-color: var(--vp-c-brand-1, #3451b2);
    margin: 0;
    text-decoration: none;

    &.is-active,
    &.is-copied {
      color: var(--vp-c-brand-1, #3451b2);
      border-color: var(--vp-c-brand-1, #3451b2);
    }
  }
}

.brand-icon {
  display: inline-flex;
  width: 14px;
  height: 14px;

  :deep(svg) {
    width: 100%;
    height: 100%;
    fill: currentColor;
  }
}

.el-icon + span,
.brand-icon + span {
  margin-left: 6px;
}

.wechat-panel {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 16px;
  padding: 12px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft, #f6f6f7);
}

// 二维码固定白底黑码，暗色模式下也要能被微信识别
.wechat-qr-code {
  flex: none;
  width: 132px;
  height: 132px;
  background: #fff;

  :deep(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }
}

.wechat-hint {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--vp-c-text-2, #67676c);
}
</style>
