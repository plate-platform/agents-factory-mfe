<template>
  <TokenGate>
    <div class="min-h-screen bg-slate-50 dark:bg-slate-950">
      <!-- Standalone top nav (hidden when embedded in shell) -->
      <nav v-if="isStandalone" class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-6 py-3 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" />
            </svg>
          </div>
          <span class="font-semibold text-slate-900 dark:text-white">Agent Factory</span>
        </div>
        <div class="flex items-center gap-1">
          <RouterLink
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            :class="[
              'nav-link text-sm',
              $route.path === item.path || $route.path.startsWith(item.path + '/') ? 'nav-link-active' : 'nav-link-inactive'
            ]"
          >
            {{ item.label }}
          </RouterLink>
        </div>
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

const route = useRoute()
const isEmbeddedInShell = ref(false)

onMounted(() => {
  const isInIframe = window.self !== window.top
  const hasToken = !!window.__PLATE_AUTH_TOKEN__
  isEmbeddedInShell.value = isInIframe || hasToken || window.__PLATE_SHELL__ === true
})

const isStandalone = computed(() => !isEmbeddedInShell.value)

const navItems = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Catalog', path: '/catalog' },
  { label: 'Observability', path: '/observability' },
]
</script>
