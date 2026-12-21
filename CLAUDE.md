# Project: vitepress-components

`@atomeocean/vitepress-components` is Atomeocean's **public** shared component library: Vue 3
components published to npm (MIT) and consumed by the company's VitePress sites — `logbook`,
`AtomeOcean-Wiki`, `Internal-AtomeOcean-information`. A component lands here once more than one site
needs it; most arrive by being moved out of logbook's `docs/.vitepress/theme/components/`.

Every change here reaches several sites, and the published source is readable by anyone on npm.

## Public by default

Write each component for an unknown VitePress site. Business data, prices, staff names, internal URLs,
API endpoints and secrets stay in the consuming site and come in through props or slots. When moving a
component from logbook, cut its ties to logbook: Nolebase plugins, logbook composables, `constants/`,
`api/`, and `@/` path aliases. Keep imports relative and limited to `vue`, `vitepress`, `element-plus`,
`@element-plus/icons-vue` and files inside this package.

## Source-only package

There is no build step. `exports` points straight at `src/index.ts`, and the site's own Vite compiles
the `.vue`, `.ts` and `.scss` files. Consequences:

- Runtime libraries are `peerDependencies`; this package has no `dependencies`. Adding a new peer
  forces every consuming site to install it, so treat that as a breaking change and ask first.
- Write code the consumer's toolchain compiles as is: Sass 1.x (`@use`, no Sass-2-only syntax), Vue
  `<script setup lang="ts">`.
- A new side-effect file type (plain `.css`, for example) needs adding to `sideEffects` in
  `package.json`, or consumers' bundlers drop it.

## Component conventions

- **Element Plus by deep path.** Import each component from
  `element-plus/es/components/<name>/index.mjs` and import its CSS
  (`element-plus/theme-chalk/base.css` plus `el-<name>.css`) in the same file. The root
  `'element-plus'` entry pulls the whole library into the site's theme bundle (Wiki measured
  589 KB → 1,339 KB). Sites do not load the full Element Plus stylesheet, so a component that forgets
  its CSS renders unstyled.
- **Theme with VitePress variables.** Colors come from `var(--vp-c-*, <fallback>)` so light and dark
  mode both work; sites do not load Element Plus dark CSS, so override `--el-*` variables with
  `--vp-c-*` values where Element Plus colors show. Styles are `scoped`; use `:deep()` for slot
  content and Element Plus internals.
- **SSR-safe.** VitePress renders pages on the server. Touch `window` / `document` only inside
  `onMounted` or event handlers.
- **Shared `.ts` modules may load twice in dev.** Vite's dependency pre-bundling bundles the `.ts`
  files but loads `.vue` files from source, so a `.ts` file imported by both runs once in each copy.
  Anything that must be the same object in both, such as an injection key, needs a global identity:
  `Symbol.for('@atomeocean/vitepress-components:<name>')`, not `Symbol()`. Avoid module-level state
  and `instanceof` checks across that boundary. `vitepress build` has one copy, so only `docs:dev`
  shows the bug.
- **Interface text follows the page language**: derive it from `useData().lang` — Chinese by
  default, English when `lang` starts with `en` (see `ImageWrapper.vue`). `EmailMessage`'s
  `收件人` / `抄送` labels are still hard-coded Chinese.
- **Pass-through attributes.** Sites' Markdown plugins add attributes (unlazy's `width`, blurhash);
  forward them with `inheritAttrs: false` + `v-bind="attrs"` and keep plugin-owned names out of
  `defineProps`.
- **Naming.** One camelCase folder per component family under `src/components/`, PascalCase `.vue`
  files. Identifiers spell words out (`response`, not `res`).
- **Comments** are sparse and in Chinese, one or two lines, only for what the code cannot say (an
  Element Plus / VitePress quirk, a selector-specificity workaround).

## Adding or changing a component

A change is done when all of these hold:

1. Exported from `src/index.ts` (new components and any helper a site needs).
2. README updated: the English section with a Markdown usage example and every prop, plus the bullet
   in the Chinese 简介.
3. `version` in `package.json` bumped in the same PR. Semver on 0.x: sites depend on `^0.2.0`, which
   accepts patch releases only, so a new component or a breaking prop change is a minor bump and each
   site must update its range to receive it; fixes are a patch bump.
4. Checked in a real site. There is no demo site or test suite here: point a consumer at this
   checkout (`npm install ../vitepress-components` in logbook or Wiki, or install the `npm pack`
   tarball) and run its `docs:dev` and `docs:build`. The build catches SSR and Sass errors that the
   dev server hides. Restore the consumer's `package.json` afterwards.

## Releasing

Merging a version bump to `main` stages it on npm and creates the tag and GitHub Release
(`.github/workflows/publish.yml`; the README's Releasing section has the full flow). A maintainer then
approves the staged version on npmjs.com (2FA) before it goes live; that approval is the
maintainer's step. To release, bump the version in a PR; leave tags and `npm publish` to the workflow.

## Git

Commit messages and PR titles are in Chinese, matching the existing history. Branch from `main`.
