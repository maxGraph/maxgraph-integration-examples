# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

Examples showing how to integrate [maxGraph](https://github.com/maxGraph/maxGraph) (`@maxgraph/core`) with various
bundlers and frameworks. Each example renders the same graph; what differs is the build tooling. Live demo:
https://maxgraph.github.io/maxgraph-integration-examples/

## Commands

Node comes from the version in `.nvmrc`, via nvm (`nvm use`). In a non-interactive shell, nvm must be sourced first:
`export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; nvm use`.

```bash
npm install                                  # installs all workspaces
./build-all-examples.bash                    # builds _shared first, then every example, and prints bundle sizes
./build-all-examples.bash --fail-at-end      # what CI runs: keep going after a failure, exit non-zero at the end
./build-all-examples.bash --list-size-only   # only print the sizes of the existing dist/ directories
npm run build -w projects/_shared            # build the shared package (required before building any example)
npm run dev -w projects/_shared              # rebuild the shared package continuously
npm run build -w projects/<example>          # build one example
npm run dev -w projects/<example>            # dev server of one example
npm run check -w projects/sveltekit-ts       # svelte-check, the only project with a dedicated type check
```

There are no tests and no linter. Validation is the TypeScript compilation and the bundler build of every example.

## Architecture

- npm workspaces: `projects/*`. `@maxgraph/core` and `typescript` are declared only in the root `package.json`, and
  the examples rely on hoisting to resolve them. Bumping maxGraph means changing the root `package.json` only.
- `projects/_shared` (package `maxgraph-examples-shared`) holds the code common to all examples: graph creation and
  content (`generate-graph.ts`), custom shapes, the HTML of the page, and CSS. It is compiled by `tsc` to `lib/`, and
  examples import it as `maxgraph-examples-shared` (symlinked into `node_modules` by the workspaces) without declaring
  it as a dependency. An example only provides the bundler setup and an entry point calling `initializeHtmlAndGraph`
  or `initializeGraph`. Changes to the graph itself go in `_shared`.
- `build-all-examples.bash` builds `_shared` explicitly before the loop, because npm does not order workspaces by
  dependency. Bundle sizes are tracked to compare maxGraph versions: all JS files of `dist/` are summed (some bundlers
  split maxGraph across files), `rsbuild-ts` excludes its `index.*.js`, and `sveltekit-ts` is not measured. The
  "before" column of the printed table is left empty, to fill by hand in pull requests.

## CI

`.github/workflows/check-typescript-projects.yml` builds all examples twice: with the released `@maxgraph/core` and
with a package packed from the `main` branch of maxGraph (see the README section "Use the maxGraph development
version"). On `main`, the built examples are deployed to GitHub Pages with a generated home page.

## Versioning and release

The versions of this repository follow the maxGraph ones: version `x.y.z` uses `@maxgraph/core` `x.y.z`. Dependabot
opens the dependency pull requests (prefixes `chore(deps)`, `chore(deps-dev)`, `chore(deps-gha)`). TypeScript is
pinned to v5 on purpose.

To release after a maxGraph release, use the `release` skill (`.claude/skills/release/SKILL.md`): bump
`@maxgraph/core` through a pull request, then run `.github/workflows/release.yml`, which creates the `v<version>` tag
and the GitHub release with generated notes.
