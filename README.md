# vitepress-components

A collection of reusable [VitePress](https://vitepress.dev) components by Atomeocean.

## Install

```bash
npm install @atomeocean/vitepress-components element-plus @element-plus/icons-vue
```

The package ships Vue single-file components as source, so your site needs Vue 3, VitePress 1.x,
a Sass compiler (`sass` or `sass-embedded`), [Element Plus](https://element-plus.org), and
`@element-plus/icons-vue`. Each component imports the Element Plus parts and styles it uses, so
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
使用方需要 Vue 3、VitePress 1.x、Sass（`sass` 或 `sass-embedded`）、Element Plus 和
`@element-plus/icons-vue`。组件自己引入用到的 Element Plus 组件和样式，站点不用加载 Element Plus 全量样式。
Sass 请用 1.x：Sass 2.x 去掉了 VitePress 1.x 默认使用的旧版接口，会导致构建失败。

- **EmailMessage / EmailThread**：在文章里展示邮件，羊皮纸样式，只读，正文写在标签之间（Markdown）。
  多封往来邮件放进一个 `EmailThread`，整串显示在一张纸上。用法见上面的英文示例。
- **ImageWrapper**：文章里的图片，懒加载骨架屏、点击放大预览、加载失败可重试、可选图注，界面文字跟随页面语言。

本项目采用 MIT 许可证。
