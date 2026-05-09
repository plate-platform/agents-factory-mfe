import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import federation from '@originjs/vite-plugin-federation'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'agentsMfe',
      filename: 'remoteEntry.js',
      exposes: {
        './AgentsApp': './src/App.vue',
      },
      shared: ['vue', 'vue-router']
    })
  ],
  server: {
    port: 3007,
    cors: true,
    hmr: { port: 3007 }
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
    modulePreload: false
  }
})
