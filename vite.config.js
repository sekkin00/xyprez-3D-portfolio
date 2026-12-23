import { defineConfig } from 'vite'

export default defineConfig({
  base: '/3d_Portfolio_Website/',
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
