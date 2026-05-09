<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <RouterLink to="/dashboard" class="text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">Dashboard</RouterLink>
          <span class="text-slate-300 dark:text-slate-600">/</span>
          <span class="text-sm text-slate-700 dark:text-slate-300 font-medium">Catalog</span>
        </div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Agent Templates</h1>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Pre-built agent blueprints for common platform use cases</p>
      </div>
    </div>

    <!-- Category filter -->
    <div class="flex gap-2 mb-6 flex-wrap">
      <button
        v-for="cat in categories"
        :key="cat"
        @click="activeCategory = cat"
        :class="[
          'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
          activeCategory === cat
            ? 'bg-indigo-600 text-white'
            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600'
        ]"
      >
        {{ cat }}
      </button>
    </div>

    <!-- Template grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
      <div
        v-for="tpl in filteredCatalog"
        :key="tpl.id"
        class="card-interactive flex flex-col gap-4"
        @click="selectTemplate(tpl)"
      >
        <!-- Top row -->
        <div class="flex items-start justify-between">
          <div class="flex items-center gap-3">
            <div class="text-3xl">{{ tpl.icon }}</div>
            <div>
              <div class="flex items-center gap-2">
                <h3 class="font-semibold text-slate-900 dark:text-white text-sm">{{ tpl.name }}</h3>
                <span v-if="tpl.recommended" class="badge badge-indigo text-[10px]">Recommended</span>
              </div>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{{ tpl.category }}</p>
            </div>
          </div>
          <span class="text-xs text-slate-400">{{ tpl.usedBy }} teams</span>
        </div>

        <!-- Description -->
        <p class="text-sm text-slate-600 dark:text-slate-400 flex-1">{{ tpl.description }}</p>

        <!-- Meta chips -->
        <div class="space-y-2">
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-semibold text-slate-400 uppercase tracking-wide w-14">Model</span>
            <span class="badge badge-neutral text-[10px] font-mono">{{ tpl.defaultModel }}</span>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-[10px] font-semibold text-slate-400 uppercase tracking-wide w-14">Tools</span>
            <template v-if="tpl.defaultTools.length">
              <span v-for="t in tpl.defaultTools.slice(0, 3)" :key="t" class="badge badge-info text-[10px]">{{ t }}</span>
              <span v-if="tpl.defaultTools.length > 3" class="text-[10px] text-slate-400">+{{ tpl.defaultTools.length - 3 }}</span>
            </template>
            <span v-else class="text-[10px] text-slate-400 italic">None (blank)</span>
          </div>
          <div v-if="tpl.defaultGuardrails.length" class="flex items-center gap-2 flex-wrap">
            <span class="text-[10px] font-semibold text-slate-400 uppercase tracking-wide w-14">Guards</span>
            <span v-for="g in tpl.defaultGuardrails.slice(0, 2)" :key="g" class="badge badge-warning text-[10px]">{{ g }}</span>
            <span v-if="tpl.defaultGuardrails.length > 2" class="text-[10px] text-slate-400">+{{ tpl.defaultGuardrails.length - 2 }}</span>
          </div>
        </div>

        <!-- CTA -->
        <div class="pt-3 border-t border-slate-100 dark:border-slate-800">
          <RouterLink
            :to="{ path: '/create', query: { template: tpl.id } }"
            class="btn btn-primary w-full text-sm py-2"
            @click.stop
          >
            Use this template
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { MOCK_CATALOG } from '../data/mockAgents.js'

const router = useRouter()
const activeCategory = ref('All')

const categories = computed(() => ['All', ...new Set(MOCK_CATALOG.map(t => t.category))])

const filteredCatalog = computed(() => {
  if (activeCategory.value === 'All') return MOCK_CATALOG
  return MOCK_CATALOG.filter(t => t.category === activeCategory.value)
})

function selectTemplate(tpl) {
  router.push({ path: '/create', query: { template: tpl.id } })
}
</script>
