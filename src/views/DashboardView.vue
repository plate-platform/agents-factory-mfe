<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Agent Factory</h1>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Build, deploy, and govern AI agents without AWS cognitive load</p>
      </div>
      <div class="flex items-center gap-2">
        <RouterLink to="/catalog" class="btn btn-secondary text-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
          Browse Templates
        </RouterLink>
        <RouterLink to="/create" class="btn btn-primary text-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
          New Agent
        </RouterLink>
      </div>
    </div>

    <!-- Stats row -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
      <div class="stat-card text-indigo-600 dark:text-indigo-400">
        <div class="stat-label">Total Agents</div>
        <div class="stat-value tabular-nums">{{ stats.total }}</div>
        <div class="text-xs text-slate-400 mt-1">{{ stats.active }} active</div>
      </div>
      <div class="stat-card text-emerald-600 dark:text-emerald-400">
        <div class="stat-label">Invocations (MTD)</div>
        <div class="stat-value tabular-nums">{{ (stats.invocationsMtd / 1000).toFixed(1) }}k</div>
        <div class="text-xs text-slate-400 mt-1">across all agents</div>
      </div>
      <div class="stat-card text-amber-600 dark:text-amber-400">
        <div class="stat-label">Cost (MTD)</div>
        <div class="stat-value tabular-nums">${{ stats.costMtd.toFixed(2) }}</div>
        <div class="text-xs text-slate-400 mt-1">of ${{ stats.costCap }} cap</div>
      </div>
      <div class="stat-card text-purple-600 dark:text-purple-400">
        <div class="stat-label">Avg Error Rate</div>
        <div class="stat-value tabular-nums">{{ stats.avgErrorRate }}%</div>
        <div class="text-xs text-slate-400 mt-1">last 7 days</div>
      </div>
    </div>

    <!-- Agent list -->
    <div class="card p-0 overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <h2 class="text-base font-semibold text-slate-900 dark:text-white">My Agents</h2>
        <div class="flex items-center gap-2">
          <select v-model="filter" class="text-sm border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      <div class="divide-y divide-slate-100 dark:divide-slate-800">
        <div
          v-for="agent in filteredAgents"
          :key="agent.id"
          class="table-row px-6 py-4 flex items-center gap-4 cursor-pointer"
          @click="goToAgent(agent.id)"
        >
          <!-- Status indicator -->
          <div class="flex-shrink-0">
            <div :class="['w-2.5 h-2.5 rounded-full', statusDot(agent.status)]"></div>
          </div>

          <!-- Name + meta -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-0.5">
              <span class="font-medium text-slate-900 dark:text-white text-sm">{{ agent.name }}</span>
              <span :class="['badge text-[10px]', statusBadge(agent.status)]">{{ agent.status }}</span>
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400 truncate">{{ agent.description }}</p>
          </div>

          <!-- Model -->
          <div class="hidden md:block flex-shrink-0 w-40">
            <div class="text-xs text-slate-500 dark:text-slate-400 mb-0.5">Model</div>
            <div class="text-sm font-mono text-slate-700 dark:text-slate-300 truncate">{{ agent.baseModel }}</div>
          </div>

          <!-- Invocations -->
          <div class="hidden lg:block flex-shrink-0 w-28 text-right">
            <div class="text-xs text-slate-500 dark:text-slate-400 mb-0.5">Invocations</div>
            <div class="text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-300">{{ agent.invocations.toLocaleString() }}</div>
          </div>

          <!-- Cost MTD -->
          <div class="hidden lg:block flex-shrink-0 w-28 text-right">
            <div class="text-xs text-slate-500 dark:text-slate-400 mb-0.5">Cost MTD</div>
            <div class="flex items-center justify-end gap-1">
              <span class="text-sm font-semibold tabular-nums" :class="costColor(agent)">
                ${{ agent.costMtd.toFixed(2) }}
              </span>
              <span class="text-xs text-slate-400">/ ${{ agent.costCap }}</span>
            </div>
            <!-- Cost progress bar -->
            <div class="mt-1 w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div :style="{ width: costPct(agent) + '%' }" :class="['h-full rounded-full transition-all duration-500', costBarColor(agent)]"></div>
            </div>
          </div>

          <!-- Team -->
          <div class="hidden xl:block flex-shrink-0 w-28 text-right">
            <span class="badge badge-neutral text-[10px]">{{ agent.team }}</span>
          </div>

          <!-- Arrow -->
          <svg class="w-4 h-4 text-slate-300 dark:text-slate-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>

      <div v-if="filteredAgents.length === 0" class="px-6 py-12 text-center">
        <div class="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3">
          <svg class="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" />
          </svg>
        </div>
        <p class="text-slate-500 dark:text-slate-400 text-sm">No agents match this filter</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { MOCK_AGENTS } from '../data/mockAgents.js'

const router = useRouter()
const filter = ref('all')

const filteredAgents = computed(() => {
  if (filter.value === 'all') return MOCK_AGENTS
  return MOCK_AGENTS.filter(a => a.status === filter.value)
})

const stats = computed(() => ({
  total: MOCK_AGENTS.length,
  active: MOCK_AGENTS.filter(a => a.status === 'active').length,
  invocationsMtd: MOCK_AGENTS.reduce((s, a) => s + a.invocations, 0),
  costMtd: MOCK_AGENTS.reduce((s, a) => s + a.costMtd, 0),
  costCap: MOCK_AGENTS.reduce((s, a) => s + a.costCap, 0),
  avgErrorRate: (MOCK_AGENTS.filter(a => a.status === 'active').reduce((s, a) => s + a.errorRate, 0) / Math.max(1, MOCK_AGENTS.filter(a => a.status === 'active').length)).toFixed(1),
}))

function statusDot(status) {
  return {
    active: 'bg-emerald-500',
    inactive: 'bg-slate-300 dark:bg-slate-600',
    draft: 'bg-amber-400',
  }[status] || 'bg-slate-300'
}

function statusBadge(status) {
  return {
    active: 'badge-success',
    inactive: 'badge-neutral',
    draft: 'badge-warning',
  }[status] || 'badge-neutral'
}

function costPct(agent) {
  if (!agent.costCap) return 0
  return Math.min(100, (agent.costMtd / agent.costCap) * 100)
}

function costColor(agent) {
  const pct = costPct(agent)
  if (pct >= 90) return 'text-red-600 dark:text-red-400'
  if (pct >= 70) return 'text-amber-600 dark:text-amber-400'
  return 'text-slate-700 dark:text-slate-300'
}

function costBarColor(agent) {
  const pct = costPct(agent)
  if (pct >= 90) return 'bg-red-500'
  if (pct >= 70) return 'bg-amber-500'
  return 'bg-emerald-500'
}

function goToAgent(id) {
  router.push(`/agents/${id}`)
}
</script>
