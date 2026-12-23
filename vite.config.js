import { defineConfig } from 'vite'
import { site } from './src/content.js'

const base = '/xyprez-3D-portfolio/'
const buildId = process.env.GITHUB_SHA?.slice(0, 12) || Date.now().toString(36)
const pageUrl = (process.env.PAGES_URL || 'https://example.com' + base).replace(/\/?$/, '/')
const metadata = {
  title: `${site.name} | ${site.pageTitle}`,
  description: site.description,
  pageUrl,
  preview: new URL(site.previewImage, pageUrl).href,
  previewAlt: site.previewAlt,
}

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export default defineConfig({
  base,
  define: { __BUILD_ID__: JSON.stringify(buildId) },
  plugins: [{
    name: 'portfolio-metadata',
    // Social crawlers read the HTML before any JavaScript runs.
    transformIndexHtml(html) {
      return html.replace(/{{(\w+)}}/g, (_, key) => escapeHtml(metadata[key]))
    },
  }],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three\.core\.js$/ },
            { name: 'three-renderer', test: /three\.module\.js$/ },
            { name: 'three-loaders', test: /GLTFLoader|meshopt_decoder/ },
            { name: 'gsap', test: /node_modules[/\\]gsap/ },
          ],
        },
      },
    },
  },
})
