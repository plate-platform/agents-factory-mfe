<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Observability</h1>
      <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Unified run log — every agent invocation, every step, every cost event</p>
    </div>

    <!-- Stat cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
      <div class="stat-card text-indigo-600 dark:text-indigo-400">
        <div class="stat-label">Total Runs</div>
        <div class="stat-value tabular-nums">{{ totalRuns.toLocaleString() }}</div>
      </div>
      <div class="stat-card text-emerald-600 dark:text-emerald-400">
        <div class="stat-label">Success Rate</div>
        <div class="stat-value tabular-nums">{{ successRate }}%</div>
      </div>
      <div class="stat-card text-amber-600 dark:text-amber-400">
        <div class="stat-label">Avg Latency</div>
        <div class="stat-value tabular-nums">{{ avgLatency }}</div>
      </div>
      <div class="stat-card text-purple-600 dark:text-purple-400">
        <div class="stat-label">Total Cost</div>
        <div class="stat-value tabular-nums">${{ totalCost }}</div>
      </div>
    </div>

    <!-- Filter bar -->
    <div class="card mb-6 p-4 flex flex-wrap items-center gap-3">
      <div class="flex-1 min-w-48">
        <input v-model="search" type="text" class="input text-sm py-2" placeholder="Search by prompt…" />
      </div>
      <select v-model="filterAgent" class="input text-sm py-2 w-48">
        <option value="">All Agents</option>
        <option v-for="a in agents" :key="a.id" :value="a.id">{{ a.displayName || a.name || a.id }}</option>
      </select>
      <select v-model="filterStatus" class="input text-sm py-2 w-40">
        <option value="">All Status</option>
        <option value="running">Running</option>
        <option value="success">Success</option>
        <option value="error">Error</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <button @click="resetFilters" class="btn btn-ghost text-sm">Reset</button>
    </div>

    <!-- Cost by agent bar chart -->
    <div v-if="topAgentsByCost.length" class="card mb-6 space-y-4">
      <h2 class="text-base font-semibold text-slate-900 dark:text-white">Cost by Agent (MTD) — Top 5</h2>
      <div class="space-y-3">
        <div v-for="a in topAgentsByCost" :key="a.id" class="flex items-center gap-3">
          <div class="w-36 text-sm text-slate-700 dark:text-slate-300 truncate">{{ a.displayName || a.name || a.id }}</div>
          <div class="flex-1 h-5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              :style="{ width: (a.metrics?.costMtd / maxCost * 100) + '%' }"
              :class="['h-full rounded-full transition-all duration-700', costBarColor(a)]"
            ></div>
          </div>
          <div class="w-24 text-right">
            <span class="text-sm font-semibold tabular-nums" :class="costTextColor(a)">${{ (a.metrics?.costMtd || 0).toFixed(2) }}</span>
            <span v-if="a.guardrails?.costCapUsd" class="text-xs text-slate-400 ml-1">/ ${{ a.guardrails.costCapUsd }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading skeletons -->
    <div v-if="loading" class="card p-0 overflow-hidden space-y-0">
      <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
        <div class="skeleton h-5 w-32 rounded"></div>
      </div>
      <div v-for="i in 6" :key="i" class="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-4">
        <div class="skeleton h-4 w-16 rounded"></div>
        <div class="skeleton h-4 w-24 rounded"></div>
        <div class="skeleton h-4 flex-1 rounded"></div>
        <div class="skeleton h-5 w-16 rounded-full"></div>
        <div class="skeleton h-4 w-12 rounded"></div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="!filteredRuns.length" class="card text-center py-12">
      <svg class="w-10 h-10 mx-auto mb-3 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
      <p class="text-slate-400 text-sm">No runs match the current filters.</p>
    </div>

    <!-- Runs table -->
    <div v-else class="card p-0 overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h2 class="text-base font-semibold text-slate-900 dark:text-white">Runs</h2>
        <span class="text-xs text-slate-400">{{ filteredRuns.length }} run{{ filteredRuns.length !== 1 ? 's' : '' }}</span>
      </div>

      <!-- Table header -->
      <div class="hidden md:grid grid-cols-12 px-6 py-2 border-b border-slate-200 dark:border-slate-800 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        <div class="col-span-2">Agent</div>
        <div class="col-span-2">Run ID</div>
        <div class="col-span-1 text-center">Status</div>
        <div class="col-span-3">Prompt</div>
        <div class="col-span-1 text-right">Cost</div>
        <div class="col-span-2 text-right">Latency</div>
        <div class="col-span-1 text-right">Started</div>
      </div>

      <div class="divide-y divide-slate-100 dark:divide-slate-800">
        <div v-for="run in filteredRuns" :key="run.id">
          <div
            class="table-row px-6 py-3 cursor-pointer"
            @click="expandedRun = expandedRun === run.id ? null : run.id"
          >
            <!-- Desktop layout -->
            <div class="hidden md:grid grid-cols-12 items-center gap-2">
              <div class="col-span-2 text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{{ agentName(run.agentId) }}</div>
              <div class="col-span-2 font-mono text-xs text-slate-500 dark:text-slate-400 truncate">{{ (run.id || '').slice(0, 12) }}…</div>
              <div class="col-span-1 text-center">
                <span :class="['badge text-[10px]', runStatusBadge(run.status)]">{{ run.status }}</span>
              </div>
              <div class="col-span-3 text-xs text-slate-600 dark:text-slate-400 italic truncate">"{{ promptText(run).slice(0, 60) }}{{ promptText(run).length > 60 ? '…' : '' }}"</div>
              <div class="col-span-1 text-right text-xs tabular-nums text-slate-600 dark:text-slate-400">${{ (run.usage?.costUsd || 0).toFixed(4) }}</div>
              <div class="col-span-2 text-right text-xs tabular-nums text-slate-600 dark:text-slate-400">{{ run.latencyMs ? run.latencyMs + 'ms' : '—' }}</div>
              <div class="col-span-1 text-right text-xs text-slate-400">{{ run.startedAt ? formatDate(run.startedAt) : '—' }}</div>
            </div>

            <!-- Mobile layout -->
            <div class="md:hidden flex items-center justify-between gap-3">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-0.5">
                  <span :class="['badge text-[10px]', runStatusBadge(run.status)]">{{ run.status }}</span>
                  <span class="text-xs text-slate-500">{{ agentName(run.agentId) }}</span>
                </div>
                <p class="text-xs text-slate-600 dark:text-slate-400 italic truncate">"{{ promptText(run).slice(0, 60) }}"</p>
              </div>
              <div class="text-right flex-shrink-0">
                <p class="text-xs text-slate-500">{{ run.latencyMs ? run.latencyMs + 'ms' : '—' }}</p>
                <p class="text-xs text-slate-400">${{ (run.usage?.costUsd || 0).toFixed(4) }}</p>
              </div>
            </div>
          </div>

          <!-- Expanded detail -->
          <div v-if="expandedRun === run.id" class="px-6 py-4 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 animate-fade-in">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <!-- Steps timeline -->
              <div>
                <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Steps</p>
                <div class="space-y-2 pl-3 border-l-2 border-indigo-200 dark:border-indigo-800">
                  <div v-for="(step, idx) in (run.steps || [])" :key="idx" class="flex items-start gap-3">
                    <div :class="['w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 -ml-[5px]', stepDot(step.type)]"></div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-[10px] font-semibold uppercase tracking-wide" :class="stepLabel(step.type)">{{ step.type || 'step' }}</span>
                        <span v-if="step.tool" class="badge badge-info text-[10px]">{{ step.tool }}</span>
                        <span v-if="step.latencyMs" class="text-[10px] text-slate-400 ml-auto">{{ step.latencyMs }}ms</span>
                      </div>
                      <p class="text-xs text-slate-600 dark:text-slate-400 mt-0.5 truncate">{{ step.outputPreview || step.content || '' }}</p>
                    </div>
                  </div>
                  <p v-if="!(run.steps || []).length" class="text-xs text-slate-400 italic">No step data</p>
                </div>
              </div>
              <!-- Usage breakdown -->
              <div>
                <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Usage</p>
                <div class="space-y-2 text-sm">
                  <div class="flex justify-between">
                    <span class="text-slate-500 dark:text-slate-400">Input tokens</span>
                    <span class="tabular-nums font-medium text-slate-700 dark:text-slate-300">{{ (run.usage?.inputTokens || 0).toLocaleString() }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-500 dark:text-slate-400">Output tokens</span>
                    <span class="tabular-nums font-medium text-slate-700 dark:text-slate-300">{{ (run.usage?.outputTokens || 0).toLocaleString() }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-500 dark:text-slate-400">Total cost</span>
                    <span class="tabular-nums font-medium text-slate-700 dark:text-slate-300">${{ (run.usage?.costUsd || 0).toFixed(6) }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-slate-500 dark:text-slate-400">Latency</span>
                    <span class="tabular-nums font-medium text-slate-700 dark:text-slate-300">{{ run.latencyMs ? run.latencyMs + 'ms' : '—' }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRunsApi, useAgentsApi } from '../composables/useApi.js'

const runsApi = useRunsApi()
const agentsApi = useAgentsApi()

const runs = ref([])
const agents = ref([])
const loading = ref(true)
const search = ref('')
const filterAgent = ref('')
const filterStatus = ref('')
const expandedRun = ref(null)

onMounted(async () => {
  try {
    const [rr, ar] = await Promise.all([runsApi.listAllRuns(), agentsApi.listAgents()])
    runs.value = rr?.runs || rr || []
    agents.value = ar?.agents || ar || []
  } catch {}
  finally { loading.value = false }
})

// ── Computed stats ────────────────────────────────────────────────────────────
const totalRuns = computed(() => runs.value.length)

const successRate = computed(() => {
  if (!runs.value.length) return '—'
  const s = runs.value.filter(r => r.status === 'success').length
  return ((s / runs.value.length) * 100).toFixed(1)
})

const avgLatency = computed(() => {
  const withLatency = runs.value.filter(r => r.latencyMs)
  if (!withLatency.length) return '—'
  const avg = withLatency.reduce((s, r) => s + r.latencyMs, 0) / withLatency.length
  return avg >= 1000 ? (avg / 1000).toFixed(1) + 's' : Math.round(avg) + 'ms'
})

const totalCost = computed(() => {
  return runs.value.reduce((s, r) => s + (r.usage?.costUsd || 0), 0).toFixed(2)
})

const agentMap = computed(() => {
  const m = {}
  agents.value.forEach(a => { m[a.id] = a })
  return m
})

const topAgentsByCost = computed(() => {
  return [...agents.value]
    .filter(a => (a.metrics?.costMtd || 0) > 0)
    .sort((a, b) => (b.metrics?.costMtd || 0) - (a.metrics?.costMtd || 0))
    .slice(0, 5)
})

const maxCost = computed(() => Math.max(...topAgentsByCost.value.map(a => a.metrics?.costMtd || 0), 1))

const filteredRuns = computed(() => {
  return runs.value.filter(r => {
    if (filterAgent.value && r.agentId !== filterAgent.value) return false
    if (filterStatus.value && r.status !== filterStatus.value) return false
    if (search.value) {
      const q = search.value.toLowerCase()
      return promptText(r).toLowerCase().includes(q)
    }
    return true
  })
})

// ── Helpers ───────────────────────────────────────────────────────────────────
function agentName(id) {
  const a = agentMap.value[id]
  return a ? (a.displayName || a.name || a.id) : (id || '—')
}

function promptText(run) {
  return run.input?.prompt || run.input || run.prompt || ''
}

function resetFilters() {
  search.value = ''
  filterAgent.value = ''
  filterStatus.value = ''
}

function costPct(a) {
  const cap = a.guardrails?.costCapUsd
  const mtd = a.metrics?.costMtd || 0
  return cap ? Math.min(100, (mtd / cap) * 100) : 0
}

function costBarColor(a) {
  const p = costPct(a)
  if (p >= 90) return 'bg-red-500'
  if (p >= 70) return 'bg-amber-500'
  return 'bg-emerald-500'
}

function costTextColor(a) {
  const p = costPct(a)
  if (p >= 90) return 'text-red-600 dark:text-red-400'
  if (p >= 70) return 'text-amber-600 dark:text-amber-400'
  return 'text-slate-700 dark:text-slate-300'
}

function runStatusBadge(s) {
  return { success: 'badge-success', running: 'badge-indigo', error: 'badge-error', cancelled: 'badge-neutral' }[s] || 'badge-neutral'
}

function stepDot(type) {
  return { tool_call: 'bg-indigo-500', reasoning: 'bg-slate-400', response: 'bg-emerald-500', error: 'bg-red-500' }[type] || 'bg-slate-400'
}

function stepLabel(type) {
  return { tool_call: 'text-indigo-600 dark:text-indigo-400', reasoning: 'text-slate-500', response: 'text-emerald-600 dark:text-emerald-400', error: 'text-red-600 dark:text-red-400' }[type] || 'text-slate-500'
}

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}
</script>
