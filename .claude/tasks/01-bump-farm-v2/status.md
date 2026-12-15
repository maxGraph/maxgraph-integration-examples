# Bump Farm to v2 in `projects/farm-ts`: status

- **Date**: 2026-12-15
- **Written with**: Claude Code (Claude Opus 5.5)
- **State**: investigation done, root cause found upstream. The bump (`@farmfe/cli` ~2.0.0, `@farmfe/core` ~2.0.2) is in a draft pull request that will not be merged. Dependabot is configured to ignore the Farm major versions in a separate pull request. No `ISSUE.md` yet: more information to collect first.

## Summary

The bundle size regression (399.38 kB with Farm 1 to 571.00 kB with Farm 2) is caused by a change of the tree shaking in `@farmfe/core` 2.0.0: every top-level class declaration with an `extends` clause is now considered as having side effects, so an unused subclass is kept, with everything it references. No configuration option disables it.

## Measures

Sizes are the sum of the JS files of `dist/`, as `build-all-examples.bash` does.

| `@farmfe/core` | farm-ts example | `Codec` occurrences | app importing only `ShapeRegistry` | app importing only `constants` |
|---|---|---|---|---|
| 1.7.11 | 399.4 kB (2 files) | 0 | 8.2 kB | 6.6 kB |
| 2.0.0-beta.11 | 399.5 kB | 0 | 7.7 kB | 6.1 kB |
| 2.0.0 | 571.0 kB (5 files) | 23 | 562.5 kB | 57.3 kB |
| 2.0.1 | 571.0 kB | 23 | 562.5 kB | 57.3 kB |
| 2.0.2 | 571.0 kB | 23 | 562.5 kB | 57.3 kB |

- The regression appears between 2.0.0-beta.11 and 2.0.0. 2.0.0-beta.0 does not build with `@farmfe/cli` 2.0.0 (not investigated).
- The nightly versions have not been tested.

## Root cause

- Farm 2 keeps maxGraph classes that the example never uses, such as `Editor`, `Graph`, `MaxToolbar`, `MaxWindow` and `CompactTreeLayout`, together with what they reference. `Editor` pulls `Codec`, `ModelXmlSerializer` and the codecs, hence the `Codec` occurrences.
- In the unminified Farm 2 output, these classes are inside the module generated for maxGraph's `index.js`. Farm concatenates many maxGraph modules into it, and the classes are neither exported nor used there, for example `class PolylineShape extends farmRequire.f(_f_Shape) {}`.
- The change is in [farm-fe/farm PR #2335](https://github.com/farm-fe/farm/pull/2335) (commit [b03f831](https://github.com/farm-fe/farm/commit/b03f831d9f0a336ef6c0121adcf4891f7bf8e959)), which fixed [farm-fe/farm#2338](https://github.com/farm-fe/farm/issues/2338) (class static blocks, static fields and computed keys whose side effects were dropped). It adds `visit_class` to the statement side effects analyzer: any `super_class` other than `null` is marked `UnclassifiedSelfExecuted`, see [analyze_statement_side_effects.rs#L239-L254](https://github.com/farm-fe/farm/blob/b03f831d9f0a336ef6c0121adcf4891f7bf8e959/crates/plugin_tree_shake/src/statement_graph/analyze_statement_side_effects.rs#L239-L254). The comment justifies it: `extends` evaluates the expression, checks that the base is a constructor and reads its prototype, possibly through a proxy.
- So the regression is a deliberate conservative choice of Farm, not an accident. Rollup, esbuild and Farm 1 treat `class A extends B {}` as removable when `A` is unused.
- The trigger needs the unused subclass to be in a module that is kept. A module whose exports are all unused is still removed entirely, which is why the first reproduction attempts, with the subclass alone in its module, did not reproduce it. In maxGraph, the concatenation merges most modules into the `index.js` module, which is always kept.

## Minimal reproduction

Built with `farm build` and `compilation.minify: false`. `lib-pkg` is copied into `node_modules` (not symlinked), with `"type": "module"`, `"module": "./esm/index.js"` and `"sideEffects": ["**/*.css"]` (same result with `false`).

```js
// node_modules/lib-pkg/esm/base.js
export class Base { base() { return 'BASE_MARKER'; } }

// node_modules/lib-pkg/esm/index.js
import { Base } from './base.js';
export const VERSION = '1.0.0';
export class UnusedSubclass extends Base { hello() { return 'UNUSED_SUBCLASS_MARKER'; } }

// src/main.js
import { VERSION } from 'lib-pkg';
console.log(VERSION);
```

| `@farmfe/core` | markers in `dist/` |
|---|---|
| 1.7.11 | none |
| 2.0.0-beta.11 | none |
| 2.0.2 | `BASE_MARKER`, `UNUSED_SUBCLASS_MARKER` |

## Hypotheses ruled out

- **`eval` in `internal/utils.js`** (the cause of the poor tree shaking with Parcel): replacing it by an indirect `(0, eval)` does not change the Farm 2 output (570.9 kB, 23 `Codec`). Farm 2 already keeps that module apart from the concatenated one.
- **`sideEffects` of `@maxgraph/core`**: setting it to `false` gives exactly the same output.
- **Static property assignments after classes** (`ObjectCodec.allowEval = false;`): alone, they do not prevent the removal.
- **Circular dependencies** (Farm docs: modules in a cycle are treated as having side effects): maxGraph checks that its produced JS files have none ([build.yml](https://github.com/maxGraph/maxGraph/blob/c0218073e1afb0dfa2ff70f8a87b91c69bdbd4bd/.github/workflows/build.yml#L94-L95), `madge --circular`), and the reproduction has none.
- **Configuration**: Farm 2 only exposes booleans for `treeShaking` and `concatenateModules`, and the variants measured earlier (`treeShaking`, `concatenateModules` true or false, `partialBundling.enforceResources`) do not help.

## The extra JS files

Not part of the regression:

- Farm 1 inlined its runtime in `index.html` (9.2 kB). Farm 2 emits it as 2 JS files (4.3 kB and 108 B) and `index.html` drops to 611 B, which adds about 4.4 kB to the measured JS total.
- The 2 large files are maxGraph split in 2 resources, presumably by the partial bundling of Farm 2. Not checked against the partial bundling documentation.

## Farm 2 release notes and migration guide

Read at farm-fe/farm commit `main` of 2026-12-15 (`website/docs/migration/v1-to-v2.md`, `packages/core/CHANGELOG.md`, `packages/cli/CHANGELOG.md`, tree shaking docs of v1 and v2).

- The migration guide covers `devServer` renamed to `server`, `server.spa` replaced by `server.appType`, connect middleware instead of Koa, HMR origin validation and plugin hooks. None of this concerns `projects/farm-ts`: its `farm.config.ts` only sets `compilation.presetEnv` and `compilation.output.publicPath`, and it builds unchanged.
- The changelog of 2.0.0 does not mention the class side effects change. It mentions related re-export fixes: named re-exports resolved with the source export name across resource boundaries (`export { default as Model }`), and star re-exports rewritten with explicit source names.
- The tree shaking docs are the same in v1 and v2, except the option renamed from `treeShake` to `treeShaking`.
- `presetEnv: false` and `output.publicPath: './'`: still valid in the v2 option types, but not yet validated in a browser (see next steps).

## Next steps

Information to collect before writing the upstream issue:

- [ ] Check what Rollup, esbuild and Rolldown or Vite produce on the minimal reproduction, to show that they remove the unused subclass.
- [ ] Check whether other examples of the issue tracker or discussions report the same effect since 2.0.0.
- [ ] Measure how much each of the kept maxGraph classes weighs, to quantify the impact in the issue.
- [ ] Decide what to ask upstream: an option, an annotation honored on class declarations, or treating an `extends` of an imported class as side effect free when the imported module itself has none.

## Validation of the bump

Done after merging `main` (which brought the bump of the direct dependencies of the examples), so the lockfile only differs from `main` by Farm and its own dependencies.

- [x] `./build-all-examples.bash --fail-at-end` passes.
- [x] The example works with the dev server (`npx farm`): the graph is rendered in headless Chrome, no console error, and the HMR client connects despite the new origin validation of Farm 2.
- [x] The built `dist/` works when served from a subdirectory (relative `publicPath`): all 18 requests return 200 and the graph is rendered.
- [ ] `npm audit` does **not** get rid of the Farm advisories. Lockfile audit, compared with `main`:
  - removed: the advisories coming from `@farmfe/cli` 1 (`inquirer`, `external-editor`, `tmp`);
  - still there: `zod` and `zod-validation-error`, because `@farmfe/core` 2.0.2 still depends on `zod` 3.25.76;
  - added: `vite` 5.4.21 and its `esbuild`, new dependencies of `@farmfe/core` 2;
  - total: 12 advisories on `main`, 10 with Farm 2.

So the assumption that Farm 2 fixes the `zod` advisories was wrong.

## Decision

- The bump is kept in a draft pull request, not meant to be merged, to keep the measures and a branch to re-measure when Farm releases a fix.
- Dependabot ignores the major versions of `@farmfe/core` and `@farmfe/cli`, so that Farm 2 does not come back in the development dependencies group.
