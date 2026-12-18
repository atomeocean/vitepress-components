# vitepress-components

A collection of reusable [VitePress](https://vitepress.dev) components by Atomeocean.

## Install

```bash
npm install @atomeocean/vitepress-components element-plus @element-plus/icons-vue
```

The package ships Vue single-file components as source, so your site needs Vue 3, VitePress 1.x,
a Sass compiler (`sass` or `sass-embedded`), [Element Plus](https://element-plus.org) with its
stylesheet loaded, and `@element-plus/icons-vue`. No extra VitePress config is required.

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

## Releasing

Bump `version` in `package.json`, merge to `main`, then push a matching tag (`v0.1.0` for
version `0.1.0`). The `Publish to npm` workflow publishes it with provenance, using the
`NPM_TOKEN` repository secret.

## License

[MIT](./LICENSE) © 2026 Atomeocean

---

## 简介

Atomeocean 维护的一组可复用 VitePress 组件，用 `npm install @atomeocean/vitepress-components` 安装。组件以 Vue 单文件源码发布，
使用方需要 Vue 3、VitePress 1.x、Sass（`sass` 或 `sass-embedded`）、Element Plus（含样式）和
`@element-plus/icons-vue`。

- **EmailMessage / EmailThread**：在文章里展示邮件，羊皮纸样式，只读，正文写在标签之间（Markdown）。
  多封往来邮件放进一个 `EmailThread`，整串显示在一张纸上。用法见上面的英文示例。

本项目采用 MIT 许可证。
