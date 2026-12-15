import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		// Since SvelteKit 3, the configuration is passed to the plugin, svelte.config.js is no longer supported.
		// See https://svelte.dev/docs/kit/configuration
		sveltekit({
			// Consult https://svelte.dev/docs/kit/integrations
			// for more information about preprocessors
			preprocess: vitePreprocess(),
			// For GitHub Pages, use https://svelte.dev/docs/kit/adapter-static
			adapter: adapter({
				// In https://svelte.dev/docs/kit/adapter-static#GitHub-Pages, the page '404.html' is used as a fallback.
				// We cannot use it here because the app is deployed to a subdirectory. The 404 page for the deployment should be placed in the root of the deployment.
				// The configured callback lets access to https://maxgraph.github.io/maxgraph-integration-examples/maxgraph-integration-examples/sveltekit-ts
				fallback: 'index.html',
				pages: 'dist'
			}),
			paths: {
				// We are deploying to a subdirectory as we have several applications in the same repository
				base: process.argv.includes('dev') ? '' : '/maxgraph-integration-examples/sveltekit-ts'
			}
		})
	]
});
