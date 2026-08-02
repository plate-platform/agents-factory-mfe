<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-950">

    <!-- Hero header with gradient -->
    <div class="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-700 to-purple-800 px-6 pt-8 pb-16">
      <div class="absolute inset-0 opacity-10" style="background-image: radial-gradient(circle at 1px 1px, white 1px, transparent 0); background-size: 32px 32px;"></div>
      <div class="absolute -top-24 -right-24 w-96 h-96 bg-purple-500 rounded-full opacity-20 blur-3xl"></div>
      <div class="absolute -bottom-12 -left-12 w-64 h-64 bg-indigo-400 rounded-full opacity-20 blur-3xl"></div>

      <div class="relative max-w-7xl mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
          <div>
            <div class="flex items-center gap-3 mb-2">
              <div class="w-10 h-10 rounded-xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" />
                </svg>
              </div>
              <span class="text-white/60 text-sm font-medium tracking-wide uppercase">Platform</span>
            </div>
            <h1 class="text-3xl font-bold text-white mb-1">Agent Factory</h1>
            <p class="text-indigo-200 text-sm">Self-service AI agents — built, governed, and billed per team</p>
          </div>
          <div class="flex items-center gap-2 flex-shrink-0">
            <RouterLink to="/governance"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-medium transition-all duration-200">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m7 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Governance
            </RouterLink>
            <RouterLink to="/catalog"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-medium transition-all duration-200">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
              Templates
            </RouterLink>
            <RouterLink to="/create"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-indigo-700 text-sm font-semibold hover:bg-indigo-50 transition-all duration-200 shadow-lg shadow-indigo-900/30">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
              New Agent
            </RouterLink>
          </div>
        </div>

        <!-- Stat pills -->
        <div class="flex flex-wrap gap-3 mt-8">
          <div v-for="stat in headerStats" :key="stat.label"
            class="flex items-center gap-3 bg-white/10 backdrop-blur border border-white/15 rounded-xl px-4 py-2.5">
            <div :class="['w-8 h-8 rounded-lg flex items-center justify-center', stat.iconBg]">
              <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="stat.iconPath" />
              </svg>
            </div>
            <div>
              <div class="text-white font-bold text-lg leading-none tabular-nums">{{ stat.value }}</div>
              <div class="text-indigo-200 text-[11px] mt-0.5">{{ stat.label }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Content pulled up over the hero -->
    <div class="relative max-w-7xl mx-auto px-6 -mt-6">

      <!-- Error alert -->
      <div v-if="error" class="alert alert-error mb-4">
        <svg class="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
        <p class="text-sm text-red-700 dark:text-red-300">{{ error }}</p>
      </div>

      <!-- Filter bar -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-4 py-3 mb-6 flex flex-wrap items-center justify-between gap-3 shadow-sm shadow-slate-200/80 dark:shadow-none">
        <div class="flex items-center gap-1 flex-wrap">
          <button v-for="tab in statusTabs" :key="tab.value" @click="statusFilter = tab.value"
            :class="[
              'px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150',
              statusFilter === tab.value
                ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            ]"
          >
            {{ tab.label }}
            <span :class="[
              'ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold',
              statusFilter === tab.value ? 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
            ]">{{ tab.count }}</span>
          </button>
        </div>
        <div class="flex items-center gap-2">
          <select v-model="teamFilter" class="input text-sm py-1.5 w-36">
            <option value="">All Teams</option>
            <option v-for="t in teams" :key="t.id" :value="t.id">{{ t.displayName }}</option>
          </select>
          <input v-model="search" type="text" class="input text-sm py-1.5 w-44" placeholder="Search agents…" />
          <button @click="viewMode = 'grid'" :class="['p-1.5 rounded-lg transition-colors', viewMode === 'grid' ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200' : 'text-slate-400 hover:text-slate-600']">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
          </button>
          <button @click="viewMode = 'list'" :class="['p-1.5 rounded-lg transition-colors', viewMode === 'list' ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200' : 'text-slate-400 hover:text-slate-600']">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
        </div>
      </div>

      <!-- Loading skeletons -->
      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-12">
        <div v-for="i in 6" :key="i" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div class="h-1 skeleton"></div>
          <div class="p-5 space-y-4">
            <div class="flex items-center gap-3">
              <div class="skeleton w-11 h-11 rounded-xl"></div>
              <div class="flex-1 space-y-2">
                <div class="skeleton h-4 w-32 rounded"></div>
                <div class="skeleton h-3 w-20 rounded"></div>
              </div>
            </div>
            <div class="skeleton h-3 w-full rounded"></div>
            <div class="skeleton h-3 w-3/4 rounded"></div>
            <div class="grid grid-cols-3 gap-2">
              <div class="skeleton h-10 rounded-xl"></div>
              <div class="skeleton h-10 rounded-xl"></div>
              <div class="skeleton h-10 rounded-xl"></div>
            </div>
            <div class="skeleton h-1.5 w-full rounded-full"></div>
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div v-else-if="!loading && filteredAgents.length === 0" class="py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-center mb-12">
        <div class="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mx-auto mb-4">
          <svg class="w-7 h-7 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" /></svg>
        </div>
        <p class="text-slate-600 dark:text-slate-400 font-medium mb-1">No agents here</p>
        <p class="text-slate-400 dark:text-slate-500 text-sm mb-5">Try a different filter or create your first agent</p>
        <RouterLink to="/create" class="btn btn-primary text-sm">Create Agent</RouterLink>
      </div>

      <!-- Grid view -->
      <div v-else-if="viewMode === 'grid'" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-12 stagger-children">
        <div
          v-for="agent in filteredAgents"
          :key="agent.id"
          @click="goToAgent(agent.id)"
          class="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer transition-all duration-200 hover:shadow-md hover:shadow-indigo-500/10 hover:-translate-y-0.5 hover:border-indigo-300 dark:hover:border-indigo-700 overflow-hidden"
        >
          <!-- Colored top accent stripe -->
          <div :class="['h-1 w-full', stripeColor(agent.status)]"></div>

          <div class="p-5">
            <!-- Top row: avatar + status + env -->
            <div class="flex items-start justify-between mb-4">
              <div class="flex items-center gap-3">
                <div :class="['w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-base flex-shrink-0', avatarGradient(agent.name || agent.id)]">
                  {{ initials(agent.displayName || agent.name || agent.id) }}
                </div>
                <div>
                  <h3 class="font-semibold text-slate-900 dark:text-white text-sm leading-tight">{{ agent.displayName || agent.name || agent.id }}</h3>
                  <div class="flex items-center gap-1.5 mt-0.5">
                    <span v-if="agent.status === 'active'" class="relative flex h-2 w-2">
                      <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span v-else :class="['w-2 h-2 rounded-full flex-shrink-0', statusDotClass(agent.status)]"></span>
                    <span :class="['badge text-[10px]', statusBadgeClass(agent.status)]">{{ agent.status }}</span>
                  </div>
                </div>
              </div>
              <span :class="['badge text-[10px]', envBadge(agent.environment)]">{{ agent.environment }}</span>
            </div>

            <!-- Team + provider -->
            <div class="flex items-center gap-2 mb-3 flex-wrap">
              <span v-if="agent.team || agent.teamRef" class="badge badge-neutral text-[10px]">{{ agent.team || agent.teamRef }}</span>
              <span v-if="agent.providerRef" class="badge badge-indigo text-[10px]">{{ agent.providerRef }}</span>
              <span v-if="agent.model?.id" class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                <svg class="w-3 h-3 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                {{ agent.model.id }}
              </span>
            </div>

            <!-- Stats mini row -->
            <div class="grid grid-cols-3 gap-2 mb-4">
              <div class="text-center p-2 rounded-xl bg-slate-100 dark:bg-slate-800/60">
                <div class="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100">{{ fmtNum(agent.metrics?.invocationCount) }}</div>
                <div class="text-[10px] text-slate-400 mt-0.5">runs</div>
              </div>
              <div class="text-center p-2 rounded-xl bg-slate-100 dark:bg-slate-800/60">
                <div class="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100">{{ fmtLatency(agent.metrics?.avgLatencyMs) }}</div>
                <div class="text-[10px] text-slate-400 mt-0.5">latency</div>
              </div>
              <div class="text-center p-2 rounded-xl" :class="(agent.metrics?.errorRate || 0) > 1 ? 'bg-red-50 dark:bg-red-500/10' : 'bg-slate-100 dark:bg-slate-800/60'">
                <div class="text-sm font-bold tabular-nums" :class="(agent.metrics?.errorRate || 0) > 1 ? 'text-red-600 dark:text-red-400' : 'text-slate-800 dark:text-slate-100'">{{ fmtPct(agent.metrics?.errorRate) }}</div>
                <div class="text-[10px] text-slate-400 mt-0.5">errors</div>
              </div>
            </div>

            <!-- Cost progress bar (only if cap set) -->
            <div v-if="agent.guardrails?.costCapUsd" class="space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="text-[11px] text-slate-400 dark:text-slate-500">Cost MTD</span>
                <div class="flex items-center gap-1">
                  <span class="text-[11px] font-semibold tabular-nums" :class="costTextColor(agent)">${{ fmtCost(agent.metrics?.costMtd) }}</span>
                  <span class="text-[10px] text-slate-400">/ ${{ agent.guardrails.costCapUsd }}</span>
                </div>
              </div>
              <div class="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  :style="{ width: costPct(agent) + '%' }"
                  :class="['h-full rounded-full transition-all duration-700', costBarColor(agent)]"
                ></div>
              </div>
            </div>
            <div v-else class="flex items-center justify-between">
              <span class="text-[11px] text-slate-400 dark:text-slate-500">Cost MTD</span>
              <span class="text-[11px] font-semibold tabular-nums text-slate-600 dark:text-slate-300">${{ fmtCost(agent.metrics?.costMtd) }}</span>
            </div>
          </div>

          <!-- Card footer -->
          <div class="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between">
            <span class="text-[11px] text-slate-400 dark:text-slate-500">
              {{ agent.providerRef || '—' }}
              <span v-if="agent.createdAt"> · {{ relativeTime(agent.createdAt) }}</span>
            </span>
            <span class="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline">View →</span>
          </div>
        </div>
      </div>

      <!-- List view -->
      <div v-else class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden mb-12">
        <div class="hidden md:grid grid-cols-12 px-6 py-2 border-b border-slate-200 dark:border-slate-800 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          <div class="col-span-3">Agent</div>
          <div class="col-span-2">Provider</div>
          <div class="col-span-1">Env</div>
          <div class="col-span-2 text-right">Runs</div>
          <div class="col-span-1 text-right">Latency</div>
          <div class="col-span-2 text-right">Cost MTD</div>
          <div class="col-span-1 text-center">Status</div>
        </div>
        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          <div
            v-for="agent in filteredAgents"
            :key="agent.id"
            @click="goToAgent(agent.id)"
            class="flex items-center gap-4 px-6 py-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            <!-- Mobile layout -->
            <div class="flex items-center gap-3 flex-1 md:contents">
              <div :class="['w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0', avatarGradient(agent.name || agent.id)]">
                {{ initials(agent.displayName || agent.name || agent.id) }}
              </div>
              <div class="col-span-3 flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <span class="font-medium text-slate-900 dark:text-white text-sm truncate">{{ agent.displayName || agent.name || agent.id }}</span>
                  <span v-if="agent.status === 'active'" class="relative flex h-1.5 w-1.5 flex-shrink-0">
                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                  </span>
                </div>
                <p class="text-xs text-slate-400 truncate mt-0.5 md:hidden">{{ agent.providerRef }} · {{ agent.environment }}</p>
              </div>
              <div class="hidden md:block col-span-2 text-xs text-slate-500 dark:text-slate-400 truncate">{{ agent.providerRef || '—' }}</div>
              <div class="hidden md:block col-span-1">
                <span :class="['badge text-[10px]', envBadge(agent.environment)]">{{ agent.environment }}</span>
              </div>
              <div class="hidden md:block col-span-2 text-right text-sm tabular-nums font-semibold text-slate-700 dark:text-slate-300">{{ fmtNum(agent.metrics?.invocationCount) }}</div>
              <div class="hidden md:block col-span-1 text-right text-xs tabular-nums text-slate-500 dark:text-slate-400">{{ fmtLatency(agent.metrics?.avgLatencyMs) }}</div>
              <div class="hidden md:block col-span-2 text-right text-xs tabular-nums text-slate-600 dark:text-slate-400">${{ fmtCost(agent.metrics?.costMtd) }}</div>
              <div class="hidden md:block col-span-1 text-center">
                <span :class="['badge text-[10px]', statusBadgeClass(agent.status)]">{{ agent.status }}</span>
              </div>
            </div>
            <svg class="w-4 h-4 text-slate-300 dark:text-slate-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
          </div>
          <div v-if="filteredAgents.length === 0" class="px-6 py-12 text-center text-slate-400 text-sm">No agents match this filter.</div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAgentsApi, useTeamsApi } from '../composables/useApi.js'

const router = useRouter()
const agentsApi = useAgentsApi()
const teamsApi = useTeamsApi()

const agents = ref([])
const teams = ref([])
const loading = ref(true)
const error = ref(null)
const statusFilter = ref('all')
const teamFilter = ref('')
const search = ref('')
const viewMode = ref('grid')

onMounted(async () => {
  try {
    const [ar, tr] = await Promise.all([agentsApi.listAgents(), teamsApi.listTeams()])
    agents.value = ar?.agents || ar || []
    teams.value = tr?.teams || tr || []
  } catch (e) {
    error.value = e.message || 'Failed to load agents'
  } finally {
    loading.value = false
  }
})

// ── Computed ──────────────────────────────────────────────────────────────────
const statusTabs = computed(() => {
  const all = agents.value
  return [
    { value: 'all',      label: 'All',      count: all.length },
    { value: 'active',   label: 'Active',   count: all.filter(a => a.status === 'active').length },
    { value: 'inactive', label: 'Inactive', count: all.filter(a => a.status === 'inactive').length },
    { value: 'draft',    label: 'Draft',    count: all.filter(a => a.status === 'draft').length },
  ]
})

const headerStats = computed(() => {
  const all = agents.value
  const active = all.filter(a => a.status === 'active')
  const totalRuns = all.reduce((s, a) => s + (a.metrics?.invocationCount || 0), 0)
  const totalCost = all.reduce((s, a) => s + (a.metrics?.costMtd || 0), 0)
  return [
    {
      label: 'Active agents',
      value: `${active.length} / ${all.length}`,
      iconBg: 'bg-indigo-500',
      iconPath: 'M9 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V5a2 2 0 00-2-2h-2M9 3a2 2 0 002 2h2a2 2 0 002-2M9 3a2 2 0 012-2h2a2 2 0 012 2',
    },
    {
      label: 'Runs MTD',
      value: fmtNum(totalRuns),
      iconBg: 'bg-emerald-500',
      iconPath: 'M13 10V3L4 14h7v7l9-11h-7z',
    },
    {
      label: 'Cost MTD',
      value: '$' + totalCost.toFixed(2),
      iconBg: 'bg-amber-500',
      iconPath: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    {
      label: 'Providers',
      value: String(new Set(all.map(a => a.providerRef).filter(Boolean)).size),
      iconBg: 'bg-purple-500',
      iconPath: 'M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z',
    },
  ]
})

const filteredAgents = computed(() => {
  return agents.value.filter(a => {
    if (statusFilter.value !== 'all' && a.status !== statusFilter.value) return false
    if (teamFilter.value && (a.team || a.teamRef) !== teamFilter.value) return false
    if (search.value) {
      const q = search.value.toLowerCase()
      const name = (a.displayName || a.name || a.id || '').toLowerCase()
      return name.includes(q)
    }
    return true
  })
})

// ── Helpers ───────────────────────────────────────────────────────────────────
const GRADIENTS = [
  'bg-gradient-to-br from-indigo-500 to-purple-600',
  'bg-gradient-to-br from-emerald-500 to-teal-600',
  'bg-gradient-to-br from-amber-500 to-orange-600',
  'bg-gradient-to-br from-rose-500 to-pink-600',
  'bg-gradient-to-br from-blue-500 to-cyan-600',
  'bg-gradient-to-br from-violet-500 to-purple-600',
  'bg-gradient-to-br from-sky-500 to-blue-600',
]

function avatarGradient(name) {
  return GRADIENTS[(name || '').charCodeAt(0) % GRADIENTS.length]
}

function initials(name) {
  return (name || '?').split(/[\s-_]+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

function stripeColor(status) {
  return { active: 'bg-emerald-500', inactive: 'bg-slate-300 dark:bg-slate-700', draft: 'bg-amber-400' }[status] || 'bg-slate-300'
}

function statusBadgeClass(status) {
  return { active: 'badge-success', inactive: 'badge-neutral', draft: 'badge-warning' }[status] || 'badge-neutral'
}

function statusDotClass(status) {
  return { active: 'bg-emerald-500', inactive: 'bg-slate-400 dark:bg-slate-600', draft: 'bg-amber-400' }[status] || 'bg-slate-400'
}

function envBadge(env) {
  return { production: 'badge-error', staging: 'badge-warning', development: 'badge-info' }[env] || 'badge-neutral'
}

function costPct(agent) {
  const cap = agent.guardrails?.costCapUsd
  const mtd = agent.metrics?.costMtd || 0
  return cap ? Math.min(100, (mtd / cap) * 100) : 0
}

function costTextColor(agent) {
  const p = costPct(agent)
  if (p >= 90) return 'text-red-600 dark:text-red-400'
  if (p >= 70) return 'text-amber-600 dark:text-amber-400'
  return 'text-slate-700 dark:text-slate-300'
}

function costBarColor(agent) {
  const p = costPct(agent)
  if (p >= 90) return 'bg-red-500'
  if (p >= 70) return 'bg-amber-500'
  return 'bg-emerald-500'
}

function fmtNum(n) {
  if (!n && n !== 0) return '—'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return String(n)
}

function fmtLatency(ms) {
  if (!ms && ms !== 0) return '—'
  if (ms >= 1000) return (ms / 1000).toFixed(1) + 's'
  return ms + 'ms'
}

function fmtCost(v) {
  if (!v && v !== 0) return '0.00'
  return Number(v).toFixed(2)
}

function fmtPct(v) {
  if (!v && v !== 0) return '0%'
  return Number(v).toFixed(1) + '%'
}

function relativeTime(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

function goToAgent(id) {
  router.push(`/agents/${id}`)
}
</script>
