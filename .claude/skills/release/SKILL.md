---
name: release
description: Release a new version of this repository after a maxGraph release. Checks that @maxgraph/core is up to date, bumps it through a pull request when it is not, then runs the release workflow. Use when asked to release this repository, to prepare a release, or to bump maxGraph before a release.
---

# Release this repository

The versions of this repository follow the maxGraph ones: version `x.y.z` uses `@maxgraph/core` `x.y.z`. A release
always happens in two phases, and the second one never starts before the first one is merged:

1. bump `@maxgraph/core` to the maxGraph version through a pull request;
2. run the release workflow, which creates the tag and the GitHub release.

See also the "Release" section of `README.md`.

## Prerequisites

- Node comes from nvm and is not on the `PATH` by default. Prefix every `npm` command with
  `export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; nvm use` (the version is in `.nvmrc`).
- `gh` must be authenticated with an account that can write to `maxGraph/maxgraph-integration-examples`.

## Phase 1: bump maxGraph

### Check whether the bump is needed

```bash
npm view @maxgraph/core version          # latest published version
grep '"@maxgraph/core"' package.json     # version used here
```

If they match, go to phase 2. Otherwise, look for an open Dependabot pull request bumping `@maxgraph/core`
(`gh pr list --state open`). If there is one, use it instead of creating a new one. Otherwise, create the bump.

### Create the bump

1. Note the bundle sizes of `main` before the change: they are in the "now" column of the previous bump pull request,
   or run `./build-all-examples.bash --list-size-only` after a build on `main`.
2. On a branch named `chore/bump_maxgraph_<version>` created from an up to date `main`:
   ```bash
   npm install --save-exact @maxgraph/core@<version>
   ./build-all-examples.bash --fail-at-end
   ```
   The build must succeed. It prints the bundle size table, whose "before" column stays empty: fill it from step 1.
   Only `package.json` and `package-lock.json` should change.
3. Read the maxGraph release notes (`gh release view v<version> -R maxGraph/maxGraph`) and its changelog. For each
   breaking or behavior change, check whether the examples use the API concerned (`projects/_shared/src` holds the
   code shared by most examples). Adapt the examples if needed.
4. Commit with the subject `chore(deps): bump @maxgraph/core from <previous> to <version>`. The body explains that the
   versions follow maxGraph, so this bump is the prerequisite to the release, and says whether the maxGraph changes
   affect the examples.
5. Open the pull request with the same title. The description links to the maxGraph release, repeats the impact
   analysis and includes the bundle size table (before / now). Add the `dependencies` and `javascript` labels.
6. Wait for the CI checks (`gh pr checks <N> --watch`), then squash and merge with the subject
   `chore(deps): bump @maxgraph/core from <previous> to <version> (#<N>)` and the commit body as message.
7. Update the local `main` and delete the local branch. GitHub deletes the remote branch automatically.

## Phase 2: run the release workflow

1. Check that `main` contains the bump and that the CI is green on its HEAD commit:
   ```bash
   gh run list --branch main --limit 5
   git log --oneline v<previous>..origin/main   # what the release will contain
   ```
2. Optionally, test the examples locally with the artifact built by GitHub Actions on `main`, as the README suggests.
3. Run the workflow. The version is given without the `v` prefix:
   ```bash
   gh workflow run release.yml -R maxGraph/maxgraph-integration-examples -f version=<version>
   gh run list --workflow release.yml --limit 1     # get the run id
   gh run watch <run-id> --exit-status
   ```
4. Verify the release (`gh release view v<version>`, `gh release list --limit 3`):
   - the name is `<version>` and the tag `v<version>` points to the HEAD of `main`;
   - it is published, not a draft, and marked as Latest;
   - the body starts with "Relates to maxGraph `<version>`" followed by the generated release notes.

## Troubleshooting

- `gh pr create` can fail with `GraphQL: Something went wrong while executing your query`, even after retries. The
  REST API still works:
  `gh api repos/maxGraph/maxgraph-integration-examples/pulls -X POST -f title=... -f head=... -f base=main -F body=@<file>`,
  then add the labels with `gh api repos/maxGraph/maxgraph-integration-examples/issues/<N>/labels -X POST -f 'labels[]=dependencies' -f 'labels[]=javascript'`.
- During `npm install`, npm may also sync stale ranges of other workspaces in `package-lock.json` with their
  `package.json`. This is expected and can stay in the bump commit.
