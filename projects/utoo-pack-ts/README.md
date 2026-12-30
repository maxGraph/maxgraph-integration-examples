# utoo pack Project

A vanilla TypeScript project built with [`@utoo/pack`](https://github.com/utooland/utoo/tree/main/packages/pack), the bundler of the Utoo toolchain.

`@utoo/pack` runs Turbopack without Next.js, from a fork of the Next.js repository maintained by the Utoo team (https://github.com/utooland/next.js, branch `utoo`), which carries patches on top of the upstream Turbopack crates. So this example shows how a Turbopack based bundler handles maxGraph, not necessarily what the upstream Turbopack produces.

The configuration is in `utoopack.json`, see https://github.com/utooland/utoo/tree/main/packages/pack-cli for the available options.

## Setup

From the repository root, run `npm install`. For more details, see the [root README](../../README.md#setup).

If you want to use the maxGraph development version (built locally), see the [root README](../../README.md#maxgraph-dev-version) about maxGraph integration.

## Running the project

From the repository root, run `npm run dev -w projects/utoo-pack-ts` and go to http://localhost:3000/

If you want to bundle the application, run `npm run build -w projects/utoo-pack-ts`. The bundle is generated in the `dist` directory.
