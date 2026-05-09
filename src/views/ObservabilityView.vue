<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Observability</h1>
      <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Unified trace log — every agent invocation, every step, every cost event</p>
    </div>

    <!-- Summary stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
      <div class="stat-card text-indigo-600 dark:text-indigo-400">
        <div class="stat-label">Total Traces (MTD)</div>
        <div class="stat-value tabular-nums">16,236</div>
      </div>
      <div class="stat-card text-emerald-600 dark:text-emerald-400">
        <div class="stat-label">Success Rate</div>
        <div class="stat-value tabular-nums">99.2%</div>
      </div>
      <div class="stat-card text-amber-600 dark:text-amber-400">
        <div class="stat-label">Avg Latency</div>
        <div class="stat-value tabular-nums">1,420ms</div>
      </div>
      <div class="stat-card text-purple-600 dark:text-purple-400">
        <div class="stat-label">Total Cost (MTD)</div>
        <div class="stat-value tabular-nums">$112.10</div>
      </div>
    </div>

    <!-- Filters -->
    <div class="card mb-6 p-4 flex flex-wrap items-center gap-3">
      <div class="flex-1 min-w-48">
        <input v-model="search" type="text" class="input text-sm py-2" placeholder="Search by prompt or session ID…" />
      </div>
      <select v-model="filterAgent" class="input text-sm py-2 w-48">
        <option value="">All Agents</option>
        <option v-for="a in MOCK_AGENTS" :key="a.id" :value="a.id">{{ a.name }}</option>
      </select>
      <select v-model="filterStatus" class="input text-sm py-2 w-36">
        <option value="">All Status</option>
        <option value="success">Success</option>
        <option value="error">Error</option>
      </select>
    </div>

    <!-- Cost by agent bar chart (visual) -->
    <div class="card mb-6 space-y-4">
      <h2 class="text-base font-semibold text-slate-900 dark:text-white">Cost by Agent (MTD)</h2>
      <div class="space-y-3">
        <div v-for="agent in MOCK_AGENTS.filter(a => a.costMtd > 0)" :key="agent.id" class="flex items-center gap-3">
          <div class="w-36 text-sm text-slate-700 dark:text-slate-300 truncate">{{ agent.name }}</div>
          <div class="flex-1 h-5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              :style="{ width: (agent.costMtd / maxCostAgent * 100) + '%' }"
              :class="['h-full rounded-full transition-all duration-700', costBarColor(agent)]"
            ></div>
          </div>
          <div class="w-20 text-right">
            <span class="text-sm font-semibold tabular-nums" :class="costTextColor(agent)">${{ agent.costMtd.toFixed(2) }}</span>
            <span class="text-xs text-slate-400 ml-1">/ ${{ agent.costCap }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Trace table -->
    <div class="card p-0 overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <h2 class="text-base font-semibold text-slate-900 dark:text-white">Invocation Traces</h2>
        <span class="text-xs text-slate-400">{{ filteredTraces.length }} traces</span>
      </div>

      <!-- Table header -->
      <div class="hidden md:grid grid-cols-12 px-6 py-2 border-b border-slate-100 dark:border-slate-800 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        <div class="col-span-2">Time</div>
        <div class="col-span-2">Agent</div>
        <div class="col-span-4">Prompt</div>
        <div class="col-span-1 text-center">Status</div>
        <div class="col-span-1 text-right">Steps</div>
        <div class="col-span-1 text-right">Latency</div>
        <div class="col-span-1 text-right">Cost</div>
      </div>

      <div class="divide-y divide-slate-100 dark:divide-slate-800">
        <div
          v-for="trace in filteredTraces"
          :key="trace.id"
          class="table-row px-6 py-3 cursor-pointer"
          @click="expandedTrace = expandedTrace === trace.id ? null : trace.id"
        >
          <div class="hidden md:grid grid-cols-12 items-center gap-2">
            <div class="col-span-2 text-xs text-slate-500 dark:text-slate-400">{{ formatDate(trace.timestamp) }}</div>
            <div class="col-span-2">
              <span class="text-xs font-medium text-slate-700 dark:text-slate-300">{{ agentName(trace.agentId) }}</span>
            </div>
            <div class="col-span-4 text-xs text-slate-600 dark:text-slate-400 italic truncate">"{{ trace.userPrompt }}"</div>
            <div class="col-span-1 text-center">
              <span :class="['badge text-[10px]', trace.status === 'success' ? 'badge-success' : 'badge-error']">{{ trace.status }}</span>
            </div>
            <div class="col-span-1 text-right text-xs tabular-nums text-slate-600 dark:text-slate-400">{{ trace.steps }}</div>
            <div class="col-span-1 text-right text-xs tabular-nums text-slate-600 dark:text-slate-400">{{ trace.latencyMs }}ms</div>
            <div class="col-span-1 text-right text-xs tabular-nums text-slate-600 dark:text-slate-400">${{ trace.costUsd.toFixed(4) }}</div>
          </div>

          <!-- Mobile row -->
          <div class="md:hidden flex items-center justify-between gap-3">
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-0.5">
                <span :class="['badge text-[10px]', trace.status === 'success' ? 'badge-success' : 'badge-error']">{{ trace.status }}</span>
                <span class="text-xs text-slate-500">{{ agentName(trace.agentId) }}</span>
              </div>
              <p class="text-xs text-slate-600 dark:text-slate-400 italic truncate">"{{ trace.userPrompt }}"</p>
            </div>
            <div class="text-right flex-shrink-0">
              <p class="text-xs text-slate-500">{{ trace.latencyMs }}ms</p>
              <p class="text-xs text-slate-400">${{ trace.costUsd.toFixed(4) }}</p>
            </div>
          </div>

          <!-- Expanded steps -->
          <div v-if="expandedTrace === trace.id" class="mt-3 pl-4 space-y-2 border-l-2 border-indigo-100 dark:border-indigo-800 animate-fade-in">
            <div v-for="step in trace.steps_detail" :key="step.step" class="flex items-start gap-3">
              <div :class="['w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 -ml-[5px]', stepDot(step.type)]"></div>
              <div>
                <span class="text-[10px] font-semibold uppercase tracking-wide mr-2" :class="stepLabel(step.type)">{{ step.type }}</span>
                <span v-if="step.tool" class="badge badge-info text-[10px] mr-2">{{ step.tool }}</span>
                <span class="text-xs text-slate-600 dark:text-slate-400">{{ step.outputPreview || step.content }}</span>
                <span class="text-[10px] text-slate-400 ml-2">({{ step.latencyMs }}ms)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="filteredTraces.length === 0" class="px-6 py-12 text-center text-slate-400 text-sm">No traces match the current filters.</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { MOCK_AGENTS, MOCK_TRACE_LOGS } from '../data/mockAgents.js'

const search = ref('')
const filterAgent = ref('')
const filterStatus = ref('')
const expandedTrace = ref(null)

const maxCostAgent = computed(() => Math.max(...MOCK_AGENTS.map(a => a.costMtd), 1))

const filteredTraces = computed(() => {
  return MOCK_TRACE_LOGS.filter(t => {
    if (filterAgent.value && t.agentId !== filterAgent.value) return false
    if (filterStatus.value && t.status !== filterStatus.value) return false
    if (search.value) {
      const q = search.value.toLowerCase()
      return t.userPrompt.toLowerCase().includes(q) || t.sessionId.toLowerCase().includes(q)
    }
    return true
  })
})

function agentName(id) {
  return MOCK_AGENTS.find(a => a.id === id)?.name || id
}

function costPct(a) { return a.costCap ? Math.min(100, (a.costMtd / a.costCap) * 100) : 0 }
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
