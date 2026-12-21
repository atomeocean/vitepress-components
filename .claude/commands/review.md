---
description: Review a pull request against this package's conventions
argument-hint: "<PR number>"
---
Please review PR #$ARGUMENTS. Read the description and changes with `gh pr view $ARGUMENTS` and
`gh pr diff $ARGUMENTS`, and open related files when the diff alone isn't enough to judge something.

Give feedback in the language of the PR description, categorized as [BLOCKER] / [MAJOR] / [MINOR] /
[NIT], with file and line references and a suggested fix.

Check the changes against `CLAUDE.md`, in particular:

- **Public by default**: business data, staff names, internal URLs, API endpoints or secrets anywhere
  in the diff, including comments, README examples and `.claude/`, are a [BLOCKER].
- **Imports**: limited to the packages `CLAUDE.md` allows; Element Plus by deep path, with its CSS
  imported in the same file. A new peer dependency is a breaking change.
- **SSR**: `window` / `document` only inside `onMounted` or event handlers.
- **Theme and language**: colors from `--vp-c-*` variables, interface text from `useData().lang`.
- **Done criteria**: export in `src/index.ts`, README in both languages, `version` bump, and a note in
  the PR on which site it was checked in. Changes that don't touch `src/` or `package.json` need none
  of these.

Only report the review here; don't post it to GitHub unless asked.
