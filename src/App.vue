<template>
  <TokenGate>
    <div class="min-h-screen bg-slate-50 dark:bg-slate-950">

      <!-- Standalone top nav (hidden when embedded in shell) -->
      <nav v-if="isStandalone" class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-3 flex items-center justify-between sticky top-0 z-40">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2"/>
            </svg>
          </div>
          <span class="font-semibold text-slate-900 dark:text-white text-sm">Agent Factory</span>
        </div>
        <div class="flex items-center gap-1">
          <RouterLink
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            :class="[
              'nav-link text-sm',
              isActive(item.path) ? 'nav-link-active' : 'nav-link-inactive'
            ]"
          >{{ item.label }}</RouterLink>
        </div>
        <RouterLink to="/create" class="btn btn-primary text-sm py-1.5 px-3.5">
          + New Agent
        </RouterLink>
      </nav>

      <!-- Compact section nav shown when embedded in the shell (replaces standalone top nav) -->
      <nav v-if="!isStandalone" class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center gap-1 sticky top-0 z-30">
        <RouterLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          :class="[
            'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
            isActive(item.path)
              ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          ]"
        >{{ item.label }}</RouterLink>
      </nav>

      <main class="animate-fade-in">
        <RouterView />
      </main>

    </div>
  </TokenGate>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import TokenGate from './components/TokenGate.vue'
import { useDarkMode } from './composables/useDarkMode.js'
import { NAV_ITEMS } from './router/index.js'

const { init } = useDarkMode()
const route = useRoute()
// Detect iframe synchronously to avoid nav flash on first render
const isEmbeddedInShell = ref(
  window.self !== window.top || window.__PLATE_SHELL__ === true
)

onMounted(() => {
  init()
  isEmbeddedInShell.value = window.self !== window.top || !!window.__PLATE_AUTH_TOKEN__ || window.__PLATE_SHELL__ === true
})

const isStandalone = computed(() => !isEmbeddedInShell.value)
const navItems = NAV_ITEMS

function isActive(path) {
  return route.path === path || route.path.startsWith(path + '/')
}
</script>
