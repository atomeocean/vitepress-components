export type ShareSite = 'x' | 'linkedin' | 'weibo'

export type ShareChannel = 'copy_link' | 'wechat' | 'system' | ShareSite

// relativePath 取 VitePress 的 page.relativePath（已应用 rewrites），输出不带 .html 的公开地址
export function pageUrl(siteOrigin: string, relativePath: string): string {
  const path = relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
  return `${siteOrigin.replace(/\/+$/, '')}/${path}`
}

export function shareSiteUrl(site: ShareSite, url: string, title: string): string {
  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)
  switch (site) {
    case 'x':
      return `https://x.com/intent/post?url=${encodedUrl}&text=${encodedTitle}`
    case 'linkedin':
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`
    case 'weibo':
      return `https://service.weibo.com/share/share.php?url=${encodedUrl}&title=${encodedTitle}`
  }
}
