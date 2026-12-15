# Decisions taken without asking

- **Written with**: Claude Code (Claude Opus 5.5)

## 1. Bring the new `main` into the branch with a merge, not a rebase

- **Question**: `main` received the bump of the direct dependencies of the examples after this branch was created, and `package-lock.json` conflicts. Rebase the unpushed branch, or merge `main` into it?
- **Options**: rebase (linear history, but it rewrites the commits and would need a backup branch first); merge `origin/main`.
- **Choice**: merge, resolving the lockfile conflict by taking the lockfile of `main` and running `npm install` again, so that it only differs from `main` by Farm 2 and its own dependencies (checked: every other version change comes from `@farmfe/core` 2).
- **Why**: nothing is rewritten, so no backup branch is needed, and the pull request is not meant to be merged, so the shape of its history does not matter.
- **Undo**: rebase the branch on `main` later if a linear history is preferred.

## 2. Keep the wrong claim of the bump commit message

- **Question**: the bump commit says that Farm 2 fixes the `zod` and `zod-validation-error` advisories, which the audit later disproved. Reword it?
- **Options**: reword it (a rebase through the merge commit, so a history rewrite); keep it and correct the record elsewhere.
- **Choice**: keep it. The correction is in `status.md` and in the pull request description.
- **Why**: the commit is below a merge commit, so rewording it means rewriting the history, and the pull request will not be merged.
- **Undo**: reword the commit with an interactive rebase before pushing again.

## 3. Labels of the draft pull request

- **Question**: which labels for the draft pull request?
- **Options**: the labels Dependabot puts on dependency pull requests (`dependencies`, `javascript`, `skip-changelog`), or none since it will not be merged.
- **Choice**: `dependencies`, `javascript`, `skip-changelog`.
- **Why**: consistent with the other dependency pull requests, and `skip-changelog` keeps it out of the release notes if it is ever merged.
- **Undo**: `gh pr edit <N> --remove-label <label>`.

## 4. Scope of the Dependabot ignore rule

- **Question**: what exactly should Dependabot ignore?
- **Options**: ignore `@farmfe/core` and `@farmfe/cli` entirely; ignore only their major versions; ignore only `@farmfe/core`.
- **Choice**: ignore the major versions (`version-update:semver-major`) of both packages.
- **Why**: Farm 1 minor and patch updates keep coming, the CLI and the core were bumped together to their v2 and only that pair was measured (`@farmfe/cli` 2.0.0 declares no dependency on `@farmfe/core`, so a CLI 2 with a core 1 was not tested), and according to the GitHub docs an ignore rule restricted by `update-types` does not apply to security updates, which are still created.
- **Undo**: remove the rule from `.github/dependabot.yml`.

## 5. Shape of the Dependabot pull request

- **Question**: branch, title, labels and state of the pull request changing `.github/dependabot.yml`?
- **Options**: draft or ready for review; labels `dependencies` and `skip-changelog`, or no label.
- **Choice**: branch `chore/dependabot_ignore_farm_v2` created from `main`, title `chore(dependabot): ignore the major versions of farm`, ready for review (not a draft), labels `dependencies` and `skip-changelog`.
- **Why**: the change is small and meant to be merged, and it does not change anything for the users of the examples.
- **Undo**: `gh pr ready --undo`, `gh pr edit --title`, `gh pr edit --remove-label`.
