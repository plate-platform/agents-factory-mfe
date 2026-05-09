<template>
  <div class="page-container">
    <div v-if="!agent">
      <p class="text-slate-500">Agent not found.</p>
    </div>
    <template v-else>
      <!-- Breadcrumb -->
      <div class="flex items-center gap-2 mb-6">
        <RouterLink to="/dashboard" class="text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">Dashboard</RouterLink>
        <span class="text-slate-300 dark:text-slate-600">/</span>
        <span class="text-sm font-medium text-slate-700 dark:text-slate-300">{{ agent.name }}</span>
      </div>

      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" />
            </svg>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h1 class="text-2xl font-bold text-slate-900 dark:text-white">{{ agent.name }}</h1>
              <span :class="['badge', statusBadge(agent.status)]">{{ agent.status }}</span>
            </div>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{{ agent.description }}</p>
          </div>
        </div>
        <div class="flex items-center gap-2 flex-shrink-0">
          <button @click="toggleStatus" :class="['btn btn-secondary text-sm', agent.status === 'active' ? '' : 'btn-primary']">
            {{ agent.status === 'active' ? 'Deactivate' : 'Activate' }}
          </button>
          <button class="btn btn-ghost text-sm">Edit</button>
        </div>
      </div>

      <!-- Stats row -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
        <div class="stat-card text-indigo-600 dark:text-indigo-400">
          <div class="stat-label">Total Invocations</div>
          <div class="stat-value tabular-nums">{{ agent.invocations.toLocaleString() }}</div>
        </div>
        <div class="stat-card text-emerald-600 dark:text-emerald-400">
          <div class="stat-label">Avg Latency</div>
          <div class="stat-value tabular-nums">{{ agent.avgLatencyMs }}ms</div>
        </div>
        <div class="stat-card" :class="costColor(agent)">
          <div class="stat-label">Cost MTD</div>
          <div class="stat-value tabular-nums">${{ agent.costMtd.toFixed(2) }}</div>
          <div class="text-xs text-slate-400 mt-1">of ${{ agent.costCap }} cap</div>
          <div class="mt-2 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div :style="{ width: costPct(agent) + '%' }" :class="['h-full rounded-full', costBarColor(agent)]"></div>
          </div>
        </div>
        <div class="stat-card" :class="agent.errorRate > 1 ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'">
          <div class="stat-label">Error Rate</div>
          <div class="stat-value tabular-nums">{{ agent.errorRate }}%</div>
        </div>
      </div>

      <!-- Two-column detail -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Config panel -->
        <div class="lg:col-span-1 space-y-4">
          <div class="card space-y-4">
            <h2 class="text-base font-semibold text-slate-900 dark:text-white">Configuration</h2>

            <div>
              <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Base Model</p>
              <span class="badge badge-neutral font-mono">{{ agent.baseModel }}</span>
            </div>
            <div>
              <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Alias</p>
              <span class="font-mono text-sm text-slate-700 dark:text-slate-300">{{ agent.alias }}</span>
            </div>
            <div>
              <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Team</p>
              <span class="badge badge-neutral">{{ agent.team }}</span>
            </div>
            <div>
              <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Environment</p>
              <span :class="['badge', envBadge(agent.environment)]">{{ agent.environment }}</span>
            </div>
            <div>
              <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Max Steps</p>
              <span class="text-sm font-semibold text-slate-700 dark:text-slate-300">{{ agent.maxSteps }}</span>
            </div>
          </div>

          <div class="card space-y-3">
            <h2 class="text-base font-semibold text-slate-900 dark:text-white">Tools ({{ agent.tools.length }})</h2>
            <div class="flex flex-wrap gap-1.5">
              <span v-for="t in agent.tools" :key="t" class="badge badge-info text-[10px]">{{ t }}</span>
            </div>
          </div>

          <div class="card space-y-3">
            <h2 class="text-base font-semibold text-slate-900 dark:text-white">Guardrails ({{ agent.guardrails.length }})</h2>
            <div class="flex flex-wrap gap-1.5">
              <span v-for="g in agent.guardrails" :key="g" class="badge badge-warning text-[10px]">{{ g }}</span>
            </div>
          </div>

          <div class="card space-y-3">
            <h2 class="text-base font-semibold text-slate-900 dark:text-white">Knowledge Bases</h2>
            <div class="flex flex-wrap gap-1.5">
              <span v-for="kb in agent.knowledgeBases" :key="kb" class="badge badge-purple text-[10px]">{{ kb }}</span>
            </div>
          </div>
        </div>

        <!-- Trace logs -->
        <div class="lg:col-span-2 card p-0 overflow-hidden">
          <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 class="text-base font-semibold text-slate-900 dark:text-white">Recent Invocations</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Chain-of-thought traces for the last 2 sessions</p>
          </div>

          <div class="divide-y divide-slate-100 dark:divide-slate-800">
            <div v-for="trace in agentTraces" :key="trace.id" class="p-5 space-y-3">
              <!-- Trace header -->
              <div class="flex items-start justify-between gap-4">
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1">
                    <span :class="['badge text-[10px]', trace.status === 'success' ? 'badge-success' : 'badge-error']">{{ trace.status }}</span>
                    <span class="text-xs text-slate-400 font-mono">{{ trace.sessionId }}</span>
                    <span class="text-xs text-slate-400">{{ formatDate(trace.timestamp) }}</span>
                  </div>
                  <p class="text-sm text-slate-700 dark:text-slate-300 italic">"{{ trace.userPrompt }}"</p>
                </div>
                <div class="text-right flex-shrink-0">
                  <p class="text-xs text-slate-400">{{ trace.latencyMs }}ms</p>
                  <p class="text-xs text-slate-400">${{ trace.costUsd.toFixed(4) }}</p>
                </div>
              </div>

              <!-- Steps timeline -->
              <div class="space-y-2 pl-2 border-l-2 border-slate-200 dark:border-slate-800 ml-2">
                <div v-for="step in trace.steps_detail" :key="step.step" class="flex items-start gap-3">
                  <div :class="['w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 -ml-[5px]', stepDot(step.type)]"></div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="text-[10px] font-semibold uppercase tracking-wide" :class="stepLabel(step.type)">{{ step.type }}</span>
                      <span v-if="step.tool" class="badge badge-info text-[10px]">{{ step.tool }}</span>
                      <span class="text-[10px] text-slate-400 ml-auto">{{ step.latencyMs }}ms</span>
                    </div>
                    <p class="text-xs text-slate-600 dark:text-slate-400 mt-0.5 truncate">
                      {{ step.outputPreview || step.content }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="px-6 py-3 border-t border-slate-200 dark:border-slate-800">
            <RouterLink to="/observability" class="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
              View all traces in Observability →
            </RouterLink>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { MOCK_AGENTS, MOCK_TRACE_LOGS } from '../data/mockAgents.js'

const route = useRoute()

const agent = computed(() => MOCK_AGENTS.find(a => a.id === route.params.id))
const agentTraces = computed(() => MOCK_TRACE_LOGS.filter(t => t.agentId === agent.value?.id))

function statusBadge(s) {
  return { active: 'badge-success', inactive: 'badge-neutral', draft: 'badge-warning' }[s] || 'badge-neutral'
}

function envBadge(e) {
  return { production: 'badge-error', staging: 'badge-warning', development: 'badge-info' }[e] || 'badge-neutral'
}

function costPct(a) { return a.costCap ? Math.min(100, (a.costMtd / a.costCap) * 100) : 0 }
function costColor(a) {
  const p = costPct(a)
  if (p >= 90) return 'text-red-600 dark:text-red-400'
  if (p >= 70) return 'text-amber-600 dark:text-amber-400'
  return 'text-slate-600 dark:text-slate-400'
}
function costBarColor(a) {
  const p = costPct(a)
  if (p >= 90) return 'bg-red-500'
  if (p >= 70) return 'bg-amber-500'
  return 'bg-emerald-500'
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

function toggleStatus() {
  // Demo only — mutating mock in a real app would go through an API call
}
</script>
