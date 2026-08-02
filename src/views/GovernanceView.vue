<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-8">
      <div class="flex items-center gap-2 mb-6">
        <RouterLink to="/dashboard" class="text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 flex items-center gap-1">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
          Agents
        </RouterLink>
        <span class="text-slate-300 dark:text-slate-600">/</span>
        <span class="text-sm font-medium text-slate-700 dark:text-slate-300">Governance</span>
      </div>

      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-white">🏛️ Governance Dashboard</h1>
          <p class="text-slate-500 dark:text-slate-400 mt-2">Token budgets, livelock policies, and usage monitoring</p>
        </div>
        <RouterLink to="/governance/policies" class="btn btn-primary text-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7 12a5 5 0 1110 0A5 5 0 017 12z" /></svg>
          Detailed Policies
        </RouterLink>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      <div class="card p-6">
        <div class="flex items-center justify-between mb-2">
          <div class="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Total Budget</div>
          <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </div>
        <div class="text-3xl font-bold text-slate-900 dark:text-white">${{ totalBudget.toFixed(2) }}</div>
        <div class="text-xs text-slate-500 dark:text-slate-400 mt-2">across {{ agents.length }} agents</div>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between mb-2">
          <div class="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Total Spent</div>
          <svg class="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 12a3 3 0 110-6 3 3 0 010 6z" /></svg>
        </div>
        <div class="text-3xl font-bold text-slate-900 dark:text-white">${{ totalSpent.toFixed(2) }}</div>
        <div class="text-xs text-slate-500 dark:text-slate-400 mt-2">{{ percentageSpent.toFixed(2) }}% of budget</div>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between mb-2">
          <div class="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">⚠️ At Risk</div>
          <svg class="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4v2m0 4v2M21 9l-1.732 1.732M21 15l-1.732-1.732M3 9l1.732 1.732M3 15l1.732-1.732" /></svg>
        </div>
        <div class="text-3xl font-bold text-amber-600 dark:text-amber-400">{{ agentsAtRisk }}</div>
        <div class="text-xs text-slate-500 dark:text-slate-400 mt-2">>70% budget used</div>
      </div>

      <div class="card p-6">
        <div class="flex items-center justify-between mb-2">
          <div class="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">🔄 Livelocks</div>
          <svg class="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        </div>
        <div class="text-3xl font-bold text-slate-900 dark:text-white">{{ totalLivelocksDetected }}</div>
        <div class="text-xs text-slate-500 dark:text-slate-400 mt-2">detection events</div>
      </div>
    </div>

    <!-- Filters -->
    <div class="mb-6 flex items-center gap-3 flex-wrap">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search agents…"
        class="input text-sm flex-1 min-w-64"
      />
      <button @click="refreshData" :disabled="loading" class="btn btn-secondary text-sm">Refresh</button>
    </div>

    <!-- Agents Table -->
    <div class="card p-0 overflow-hidden mb-8">
      <div v-if="loading" class="p-8 text-center">
        <p class="text-slate-500 dark:text-slate-400">Loading governance data…</p>
      </div>
      <div v-else-if="!filteredAgents.length" class="p-8 text-center">
        <p class="text-slate-500 dark:text-slate-400">No agents found</p>
      </div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
              <th class="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Agent</th>
              <th class="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Budget</th>
              <th class="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Spent / Remaining</th>
              <th class="px-6 py-3 text-center font-semibold text-slate-700 dark:text-slate-300">Usage</th>
              <th class="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Status</th>
              <th class="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Livelocks</th>
              <th class="px-6 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-for="agent in filteredAgents" :key="agent.id" class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div :class="['w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs flex-shrink-0', avatarGradient(agent.id)]">
                    {{ initials(agent.id) }}
                  </div>
                  <div>
                    <div class="font-medium text-slate-900 dark:text-white">{{ agent.id }}</div>
                    <div class="text-xs text-slate-400">{{ agent.namespace || 'kagent' }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 font-mono text-sm text-slate-700 dark:text-slate-300">
                ${{ (agent.tokenQuota?.budget || 0).toFixed(2) }}
              </td>
              <td class="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                <span class="text-emerald-600 dark:text-emerald-400">${{ (agent.tokenQuota?.spent || 0).toFixed(2) }}</span>
                <span class="text-slate-400"> / </span>
                <span class="text-blue-600 dark:text-blue-400">${{ ((agent.tokenQuota?.budget || 0) - (agent.tokenQuota?.spent || 0)).toFixed(2) }}</span>
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center gap-2 justify-center">
                  <span class="font-medium text-slate-700 dark:text-slate-300">{{ getUsagePercentage(agent).toFixed(2) }}%</span>
                </div>
              </td>
              <td class="px-6 py-4">
                <span :class="['badge text-xs', getStatusBadge(agent)]">{{ getStatusLabel(agent) }}</span>
              </td>
              <td class="px-6 py-4">
                <span v-if="(agent.livelockPolicy?.detectionCount || 0) > 0" class="badge badge-error text-xs">
                  {{ agent.livelockPolicy.detectionCount }} detected
                </span>
                <span v-else class="text-sm text-emerald-600 dark:text-emerald-400">✓ Safe</span>
              </td>
              <td class="px-6 py-4 text-right">
                <RouterLink
                  :to="`/agents/${agent.id}`"
                  class="text-sm text-indigo-600 dark:text-indigo-400 font-medium"
                >
                  View →
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Recommendations -->
    <div class="card p-6">
      <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">💡 Recommendations</h3>
      <div v-if="recommendations.length === 0" class="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
        All agents are healthy
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="rec in recommendations"
          :key="rec.id"
          class="p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-blue-50 dark:bg-blue-900/20"
        >
          <div class="flex items-start justify-between gap-3 mb-1">
            <div class="font-medium text-slate-700 dark:text-slate-300 text-sm">{{ rec.agentId }}</div>
            <span class="text-xs font-medium px-2 py-1 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
              {{ rec.severity }}
            </span>
          </div>
          <p class="text-xs text-slate-600 dark:text-slate-400">{{ rec.message }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'

const agents = ref([])
const loading = ref(true)
const searchQuery = ref('')

const totalBudget = computed(() => agents.value.reduce((sum, a) => sum + (a.tokenQuota?.budget || 0), 0))
const totalSpent = computed(() => agents.value.reduce((sum, a) => sum + (a.tokenQuota?.spent || 0), 0))
const percentageSpent = computed(() => totalBudget.value > 0 ? (totalSpent.value / totalBudget.value) * 100 : 0)
const agentsAtRisk = computed(() => agents.value.filter(a => getUsagePercentage(a) > 70).length)
const totalLivelocksDetected = computed(() => agents.value.reduce((sum, a) => sum + (a.livelockPolicy?.detectionCount || 0), 0))

const filteredAgents = computed(() => {
  return agents.value.filter(agent => agent.id.toLowerCase().includes(searchQuery.value.toLowerCase()))
})

const recommendations = computed(() => {
  const recs = []
  agents.value.forEach(agent => {
    const usage = getUsagePercentage(agent)
    if (usage > 80) {
      recs.push({
        id: agent.id + '-budget',
        agentId: agent.id,
        severity: 'Critical',
        message: `Budget at ${usage.toFixed(0)}%. Consider increasing or implementing stricter limits.`
      })
    } else if (usage > 60) {
      recs.push({
        id: agent.id + '-budget',
        agentId: agent.id,
        severity: 'Warning',
        message: `Budget approaching limit (${usage.toFixed(0)}% used). Monitor usage closely.`
      })
    }
  })
  return recs
})

async function fetchGovernanceData() {
  try {
    loading.value = true
    const baseUrl = 'http://localhost:8089'

    const agentsRes = await fetch(baseUrl + '/api/v1/agents')
    const agentsData = await agentsRes.json()
    const agentsList = agentsData.agents || agentsData || []

    agents.value = await Promise.all(
      agentsList.map(async (agent) => {
        const ns = agent.namespace || 'kagent'
        try {
          const quotaRes = await fetch(`${baseUrl}/api/v1/governance/tokenquotas/${ns}/${agent.id}`)
          const policyRes = await fetch(`${baseUrl}/api/v1/governance/livelockpolicies/${ns}/${agent.id}`)

          const tokenQuota = quotaRes.ok ? await quotaRes.json() : null
          const livelockPolicy = policyRes.ok ? await policyRes.json() : null

          return { ...agent, namespace: ns, tokenQuota, livelockPolicy }
        } catch (err) {
          console.error(`Error fetching governance for ${agent.id}:`, err)
          return { ...agent, namespace: ns, tokenQuota: null, livelockPolicy: null }
        }
      })
    )
  } catch (err) {
    console.error('Error fetching governance data:', err)
  } finally {
    loading.value = false
  }
}

function refreshData() {
  fetchGovernanceData()
}

function getUsagePercentage(agent) {
  if (!agent.tokenQuota) return 0
  return (agent.tokenQuota.spent / agent.tokenQuota.budget) * 100
}

function getUsageColor(agent) {
  const usage = getUsagePercentage(agent)
  if (usage >= 90) return 'bg-red-500'
  if (usage >= 70) return 'bg-amber-500'
  return 'bg-emerald-500'
}

function getStatusLabel(agent) {
  const state = agent.tokenQuota?.state
  if (state === 'Exceeded' || state === 'Suspended') return 'Critical'
  if (state === 'SoftLimit') return 'At Risk'
  const usage = getUsagePercentage(agent)
  if (usage >= 90) return 'Critical'
  if (usage >= 70) return 'At Risk'
  return 'Healthy'
}

function getStatusBadge(agent) {
  const status = getStatusLabel(agent)
  return status === 'Critical' ? 'badge-error' : status === 'At Risk' ? 'badge-warning' : 'badge-success'
}

function initials(name) {
  return (name || '?').split(/[\s-_]+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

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

onMounted(() => {
  fetchGovernanceData()
})
</script>
