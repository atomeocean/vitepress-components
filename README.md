# vitepress-components

A collection of reusable [VitePress](https://vitepress.dev) components by Atomeocean.

## Install

```bash
npm install @atomeocean/vitepress-components element-plus @element-plus/icons-vue uqr
```

The package ships Vue single-file components as source, so your site needs Vue 3, VitePress 1.x,
a Sass compiler (`sass` or `sass-embedded`), [Element Plus](https://element-plus.org),
`@element-plus/icons-vue`, and [`uqr`](https://github.com/unjs/uqr) (draws the QR code in `ShareBar`). Each component imports the Element Plus parts and styles it uses, so
you don't need to load the full Element Plus stylesheet. No extra VitePress config is required.

Use Sass 1.x (`sass` or `sass-embedded` `^1`). Sass 2.x drops the legacy API that VitePress 1.x uses by
default, and the build fails with `sass.render is not a function`.

## Components

### EmailMessage / EmailThread

Shows an email inside an article, styled as a sheet of parchment. Read-only; the email body is the
Markdown you write between the tags. Put several `EmailMessage` inside one `EmailThread` to show a
conversation on a single sheet.

```md
<script setup>
import { EmailMessage, EmailThread } from '@atomeocean/vitepress-components'
</script>

<EmailMessage subject="Background check" from="HR Team <hr@example.com>" to="Jane <jane@example.com>" date="2026-03-02 10:14" :attachments="['verification.pdf']">

Hello, **please confirm** your employment dates.

</EmailMessage>

<EmailThread subject="Background check">

<EmailMessage from="HR Team <hr@example.com>" to="jane@example.com" date="2026-03-02 10:14">

Please confirm your employment dates.

</EmailMessage>

<EmailMessage from="Jane <jane@example.com>" to="hr@example.com" date="2026-03-02 15:40">

Confirmed, W-2 attached.

</EmailMessage>

</EmailThread>
```

Keep each opening tag on one line and leave a blank line after it, so the Markdown inside renders.

`EmailMessage` props:

- `from` (required): `Name <address>`, or just a name or an address
- `subject`, `to`, `cc`, `date`: shown as written
- `attachments`: list of file names

`EmailThread` props: `subject`.

To use them on every page without importing, register them in `.vitepress/theme/index.ts`:

```ts
import DefaultTheme from 'vitepress/theme'
import { EmailMessage, EmailThread } from '@atomeocean/vitepress-components'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('EmailMessage', EmailMessage)
    app.component('EmailThread', EmailThread)
  }
}
```

### FrequentQuestions

A collapsible list of questions and answers, separated by thin lines. One answer is open at a time.
Interface text follows the page language. Nothing is rendered when `items` is empty.

```md
<script setup>
import { FrequentQuestions } from '@atomeocean/vitepress-components'

const faqs = [
  {
    id: 'refund',
    question: 'Can I get a refund?',
    answer: 'Yes, within 30 days.\nEmail us your order number.',
    link: { href: '/guide/refund.md#steps', label: 'How to request a refund' },
  },
  {
    question: 'How long does delivery take?',
    answersBySpec: { express: '1 business day', standard: '5 business days' },
  },
]
</script>

<FrequentQuestions :items="faqs" :spec-labels="{ standard: 'Standard', express: 'Express' }" />
```

Props:

- `items` (required): the questions, a list of `FAQItem`
- `specLabels`: column headings for `answersBySpec`, keyed by option. Columns follow the key order
  here; keys that aren't listed come last and show the key itself. JavaScript puts integer-like keys
  such as `'1099'` before all others, whatever order you write them in

`FAQItem` fields (the type is exported too):

- `question` (required): the question
- `answer`: plain text; line breaks are kept
- `answersBySpec`: one answer per option, keyed by option, shown side by side (stacked on narrow
  screens) with a "Varies by option" tag next to the question. Replaces `answer`
- `link`: `{ href, label }`, shown under the answer. `href` is a site path (`.md` suffix and `#anchor`
  allowed; the site's `base` is added) or a full `http(s)` URL, which opens in a new tab
- `id`: the DOM id of the item. Opening the page with `#<id>` in the address expands that question

To register it for every page, add `app.component('FrequentQuestions', FrequentQuestions)` to
`enhanceApp` as shown above.

### ImageWrapper

Shows an image in an article: lazy loading with a skeleton, click (or Enter/Space) to open a
zoomable preview, a retry button if loading fails, and an optional caption. Interface text follows
the page language (Chinese by default, English when `lang` starts with `en`).

```md
<script setup>
import { ImageWrapper } from '@atomeocean/vitepress-components'
</script>

<ImageWrapper src="/images/office.jpg" alt="Front desk" caption="The front desk on day one" />
```

Props:

- `src` (required): image URL
- `alt`, `caption`: alt text and the caption shown under the image
- `preview`: set `:preview="false"` to turn off the click-to-zoom preview (default `true`)
- `customClass`: extra class on the image

The image is capped at 400px wide and centered. To change its width, pass a style, for example
`style="max-width: 600px"`; other attributes are passed through to Element Plus `el-image`.

To register it for every page, add `app.component('ImageWrapper', ImageWrapper)` to `enhanceApp`
as shown above.

### OriginalBadge

A small tag that marks an article as original content. The page declares where its content comes from
in frontmatter, and the tag shows only for `original`. Its text follows the page language.

```md
---
title: My first onsite interview
sourceType: original
---

# My first onsite interview

<OriginalBadge />
```

`sourceType` values:

- `original`: the author's own work; the tag is shown
- anything else, or no `sourceType`: nothing is shown. Use `repost` for content taken from elsewhere
  and `unknown` when the origin can't be confirmed, so reposts stay distinct from unlabeled pages

The tag shows what the page declares; it doesn't verify it. If something depends on the label, check it
when you review the article.

The component has no props. To change the text, for example on a Spanish page, use the slot:
`<OriginalBadge>Contenido original</OriginalBadge>`.

To register it for every page, add `app.component('OriginalBadge', OriginalBadge)` to `enhanceApp` as
shown above. To show it without writing the tag in each article, render it in a component your theme
already puts on every page, such as a line with the publish date.

### RelatedArticles

A "Related Articles" list for the bottom of a page, one card per link, numbered in the order you
write them. Links are listed in the page's frontmatter; a link can be just a site path, and the
title and description are filled in from the target page's own frontmatter. Interface text follows
the page language. The list is hidden when a page has no links.

```md
---
title: H-1B overview
relatedArticles:
  - /guide/getting-started.md
  - /guide/faq.md#fees
  - title: USCIS case status
    href: https://egov.uscis.gov/
    category: External
  - title: Pricing
    href: /pricing.md
    description: Plans and fees
---
```

Each entry is a site path (from the site root, `.md` suffix and `#anchor` allowed) or an object:

- `href` (required): site path or full `http(s)` URL; full URLs open in a new tab
- `title`: shown instead of the target page's title
- `description`: shown under the title. Taken from the target page only when `title` is omitted
- `category`: shown as a tag next to the title

A link whose page can't be found is shown as the path itself, so broken links are easy to spot.

**Setup.** Install the plugin in `enhanceApp` and render the component where you want it, for
example after every article:

```ts
// .vitepress/theme/index.ts
import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { RelatedArticles, RelatedArticlesPlugin } from '@atomeocean/vitepress-components'
import { data as articleMeta } from './relatedArticleMeta.data'

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'doc-footer-before': () => h(RelatedArticles),
    }),
  enhanceApp({ app }) {
    app.use(RelatedArticlesPlugin, { meta: articleMeta })
  },
}
```

The plugin also registers `<RelatedArticles />` globally for pages with `layout: page`, which have
no doc footer; there the component adds its own width and side padding. If the page already wraps
it in a container, override `--related-articles-max-width`, `--related-articles-padding-x`,
`--related-articles-padding-bottom` and `--related-articles-margin-top`.

Plugin options:

- `meta`: the page titles and descriptions, keyed by site path with no `.md` suffix and `index` for
  directories (`/guide/faq`, `/guide/index`). Without it, links you write without a `title` show
  their path. On a large site, pass a function instead so the data stays out of the main bundle and
  loads only on pages that have related articles:
  `meta: () => import('./relatedArticleMeta.data').then((module) => module.data)`.
- `resolveEntries(page)`: returns the entries for a page, replacing the default
  `page.frontmatter.relatedArticles`. Use it to add links computed from other frontmatter.

`meta` comes from a [VitePress data loader](https://vitepress.dev/guide/data-loading) in your site,
since the pages to read differ per site:

```ts
// .vitepress/theme/relatedArticleMeta.data.ts
import { createContentLoader } from 'vitepress'
import type { RelatedArticleMeta } from '@atomeocean/vitepress-components'

declare const data: Record<string, RelatedArticleMeta>
export { data }

export default createContentLoader('**/*.md', {
  transform(pages) {
    const meta: Record<string, RelatedArticleMeta> = {}
    for (const page of pages) {
      const { title, description } = page.frontmatter
      if (typeof title !== 'string') continue
      // page.url follows the source file path: map it to the path authors write
      const key = page.url.replace(/\.html$/, '').replace(/\/$/, '/index')
      meta[key] = { title, ...(typeof description === 'string' ? { description } : {}) }
    }
    return meta
  },
})
```

`page.url` is built from the source file path, before `rewrites`. If your site rewrites paths (for
example serving `zhHans/` at the root), change the key to match the public URL.

### ShareBar

A row of share buttons for the end of an article: copy link, WeChat, X, LinkedIn, Weibo, and, where
the browser supports it, the system share sheet. WeChat has no web share link, so its button opens the
page's QR code with a hint to scan it and forward it from WeChat. Interface text follows the page
language; English pages leave out Weibo.

The link shared is `siteOrigin` plus the page path without `.html` (`/guide/faq.md` becomes
`https://example.com/guide/faq`, `/guide/index.md` becomes `https://example.com/guide/`), built from
`page.relativePath`, so `rewrites` are already applied. Your host needs to serve pages at those
addresses, as Cloudflare Pages, Netlify and Vercel do.

```ts
// .vitepress/theme/index.ts
import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { ShareBar } from '@atomeocean/vitepress-components'

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'doc-footer-before': () =>
        h(ShareBar, {
          siteOrigin: 'https://example.com',
          onShare: (channel) => window.umami?.track('article_share', { channel }),
        }),
    }),
}
```

`doc-footer-before` is rendered only on the default `doc` layout, so pages with `layout: page` or
`layout: home` show no share bar. To hide it on one article, check a frontmatter field of your own
before rendering it.

Props:

- `siteOrigin` (required): your site's address, for example `https://example.com`

Events:

- `share(channel)`: after a reader copies the link, opens the WeChat QR code, opens one of the share
  sites or completes the system share sheet. `channel` is `copy_link`, `wechat`, `x`, `linkedin`,
  `weibo` or `system`. Use it for analytics

CSS variable: `--share-bar-margin-top` (default `48px`), the space above the bar's top border.

### Nav menu group style

A stylesheet, not a component. In the default theme, a group name inside a navigation dropdown looks
almost the same as the links below it, so readers try to click it. This style makes the group name
small and gray and indents the links in the group, in both the desktop dropdown and the mobile menu.

Import it once in `.vitepress/theme/index.ts`. Sites that don't import it are unaffected:

```ts
import DefaultTheme from 'vitepress/theme'
import '@atomeocean/vitepress-components/navMenuGroup.css'

export default DefaultTheme
```

It styles every nav item that has nested `items` and a `text`:

```ts
// .vitepress/config.ts, under themeConfig
nav: [
  {
    text: 'Guide',
    items: [
      { text: 'Overview', link: '/guide/overview' },
      {
        text: 'Advanced', // group name, not clickable
        items: [
          { text: 'Theming', link: '/guide/theming' },
          { text: 'Deployment', link: '/guide/deployment' },
        ],
      },
    ],
  },
]
```

## Releasing

1. Bump `version` in `package.json` in the pull request, then merge it to `main`.
2. The `Stage on npm` workflow sees the new version, runs `npm stage publish --provenance` with the
   `NPM_TOKEN` repository secret (a stage-only token), then creates the `vX.Y.Z` tag and GitHub
   Release. A merge that leaves the version unchanged does nothing.
3. A maintainer approves the staged version in the **Staged Packages** tab on npmjs.com (2FA
   required). Only then does the version go live.

If staging fails, fix the cause and run the workflow again from the Actions tab (Run workflow on
`main`). Pushing a `v*` tag that matches `package.json` also stages that version.

The very first stage of a new package also publishes a public placeholder version, `0.0.0-stage`.

## License

[MIT](./LICENSE) © 2026 Atomeocean

---

## 简介

Atomeocean 维护的一组可复用 VitePress 组件，用 `npm install @atomeocean/vitepress-components` 安装。组件以 Vue 单文件源码发布，
使用方需要 Vue 3、VitePress 1.x、Sass（`sass` 或 `sass-embedded`）、Element Plus、
`@element-plus/icons-vue` 和 `uqr`（`ShareBar` 用它画二维码）。组件自己引入用到的 Element Plus 组件和样式，站点不用加载 Element Plus 全量样式。
Sass 请用 1.x：Sass 2.x 去掉了 VitePress 1.x 默认使用的旧版接口，会导致构建失败。

- **EmailMessage / EmailThread**：在文章里展示邮件，羊皮纸样式，只读，正文写在标签之间（Markdown）。
  多封往来邮件放进一个 `EmailThread`，整串显示在一张纸上。用法见上面的英文示例。
- **FrequentQuestions**：常见问题折叠列表，分隔线样式，一次只展开一条。答案可以按规格分列（`answersBySpec`，列顺序跟 `specLabels` 走），
  可带一个链接；写了 `id` 的问题可以用 `#<id>` 直达并自动展开。界面文字跟随页面语言。
- **ImageWrapper**：文章里的图片，懒加载骨架屏、点击放大预览、加载失败可重试、可选图注，界面文字跟随页面语言。
- **OriginalBadge**：文章的“原创”小标签，只在 frontmatter 写了 `sourceType: original` 时显示，转载写 `repost`，
  来源不明写 `unknown` 或不写，都不显示。文字跟随页面语言。标签只反映页面的声明，是否真的原创要在审核文章时确认。
- **RelatedArticles**：页面底部的“相关文章”卡片列表，链接写在 frontmatter 的 `relatedArticles` 里，
  只写站内路径时自动取目标页的标题和描述。用 `app.use(RelatedArticlesPlugin, { meta })` 接入，
  `meta` 由站点自己的数据加载器生成，界面文字跟随页面语言。用法见上面的英文说明。
- **ShareBar**：文章末尾的分享栏，有复制链接、微信、X、LinkedIn、微博，浏览器支持时还有系统分享面板。
  微信没有网页分享链接，按钮会展开当前页的二维码，提示用微信扫码后转发。分享的地址是 `siteOrigin` 加页面路径（不带 `.html`），
  通过 `share` 事件告诉站点读者用了哪个渠道，可用于埋点。界面文字跟随页面语言，英文页不显示微博。需要安装 `uqr`。
- **导航分组样式**：导航菜单（桌面下拉和移动端）里，分组名改成小号灰字、组内链接缩进，让人看出分组名不能点。
  这是样式文件，不是组件，在 `.vitepress/theme/index.ts` 里
  `import '@atomeocean/vitepress-components/navMenuGroup.css'` 即可，不引入就不生效。

本项目采用 MIT 许可证。
