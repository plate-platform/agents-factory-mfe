<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-8">
      <div class="flex items-center gap-2 mb-6">
        <RouterLink to="/governance" class="text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 flex items-center gap-1">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
          Governance
        </RouterLink>
        <span class="text-slate-300 dark:text-slate-600">/</span>
        <span class="text-sm font-medium text-slate-700 dark:text-slate-300">TokenQuota & Livelocks</span>
      </div>

      <div>
        <h1 class="text-3xl font-bold text-slate-900 dark:text-white">📊 TokenQuota & LivelockPolicy Dashboard</h1>
        <p class="text-slate-500 dark:text-slate-400 mt-2">Real-time governance policies from K8s CRDs</p>
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex gap-1 mb-6 border-b border-slate-200 dark:border-slate-800">
      <button
        @click="activeTab = 'tokenquotas'"
        :class="['px-4 py-2.5 text-sm font-medium transition-all duration-150 -mb-px border-b-2', 
          activeTab === 'tokenquotas' 
            ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400' 
            : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200']"
      >
        💰 TokenQuotas
      </button>
      <button
        @click="activeTab = 'livelocks'"
        :class="['px-4 py-2.5 text-sm font-medium transition-all duration-150 -mb-px border-b-2',
          activeTab === 'livelocks'
            ? 'border-red-600 text-red-700 dark:text-red-400'
            : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200']"
      >
        ⚡ LivelockPolicies
      </button>
    </div>

    <!-- TokenQuota Tab -->
    <div v-if="activeTab === 'tokenquotas'" class="space-y-6">
      <!-- Summary -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="card p-6">
          <div class="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">Total Budget</div>
          <div class="text-3xl font-bold text-slate-900 dark:text-white">${{ totalBudget.toFixed(2) }}</div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-2">across {{ agents.length }} agents</div>
        </div>

        <div class="card p-6">
          <div class="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">Total Spent</div>
          <div class="text-3xl font-bold text-slate-900 dark:text-white">${{ totalSpent.toFixed(2) }}</div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-2">{{ percentSpent.toFixed(2) }}% of budget</div>
        </div>

        <div class="card p-6">
          <div class="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">Avg Budget</div>
          <div class="text-3xl font-bold text-slate-900 dark:text-white">${{ avgBudget.toFixed(2) }}</div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-2">per agent</div>
        </div>

        <div class="card p-6">
          <div class="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">High Risk</div>
          <div class="text-3xl font-bold text-red-600 dark:text-red-400">{{ highRiskCount }}</div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-2">>75% usage</div>
        </div>
      </div>

      <!-- TokenQuota Table -->
      <div class="card p-0 overflow-hidden">
        <div v-if="loading" class="p-8 text-center">
          <p class="text-slate-500 dark:text-slate-400">Loading TokenQuotas...</p>
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                <th class="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Agent</th>
                <th class="px-6 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">Budget</th>
                <th class="px-6 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">Spent</th>
                <th class="px-6 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">Remaining</th>
                <th class="px-6 py-3 text-center font-semibold text-slate-700 dark:text-slate-300">Usage</th>
                <th class="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr v-for="agent in agents" :key="agent.id" class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td class="px-6 py-4 font-medium text-slate-900 dark:text-white">{{ agent.id }}</td>
                <td class="px-6 py-4 text-right font-mono text-slate-700 dark:text-slate-300">${{ agent.tokenQuota?.budget.toFixed(2) || '0.00' }}</td>
                <td class="px-6 py-4 text-right font-mono text-slate-700 dark:text-slate-300">${{ agent.tokenQuota?.spent.toFixed(2) || '0.00' }}</td>
                <td class="px-6 py-4 text-right font-mono text-blue-600 dark:text-blue-400">${{ (agent.tokenQuota ? agent.tokenQuota.budget - agent.tokenQuota.spent : 0).toFixed(2) }}</td>
                <td class="px-6 py-4">
                  <div class="flex items-center justify-center gap-2">
                    <div class="w-20 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div :style="{ width: getUsagePercent(agent) + '%' }" :class="['h-full rounded-full', getUsageColor(agent)]"></div>
                    </div>
                    <span class="font-medium text-slate-700 dark:text-slate-300 min-w-12 text-right">{{ getUsagePercent(agent).toFixed(2) }}%</span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span :class="['badge text-xs', getStatusBadge(agent)]">{{ getStatus(agent) }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- LivelockPolicy Tab -->
    <div v-if="activeTab === 'livelocks'" class="space-y-6">
      <!-- Summary -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="card p-6">
          <div class="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">Total Detections</div>
          <div class="text-3xl font-bold text-slate-900 dark:text-white">{{ totalDetections }}</div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-2">across all agents</div>
        </div>

        <div class="card p-6">
          <div class="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">Detected Agents</div>
          <div class="text-3xl font-bold text-red-600 dark:text-red-400">{{ detectedAgents }}</div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-2">with >0 detections</div>
        </div>

        <div class="card p-6">
          <div class="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">Avg Max Calls</div>
          <div class="text-3xl font-bold text-slate-900 dark:text-white">{{ avgMaxCalls.toFixed(2) }}</div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-2">per policy</div>
        </div>

        <div class="card p-6">
          <div class="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">Safe Agents</div>
          <div class="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{{ safeAgents }}</div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-2">0 detections</div>
        </div>
      </div>

      <!-- LivelockPolicy Table -->
      <div class="card p-0 overflow-hidden">
        <div v-if="loading" class="p-8 text-center">
          <p class="text-slate-500 dark:text-slate-400">Loading LivelockPolicies...</p>
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                <th class="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Agent</th>
                <th class="px-6 py-3 text-center font-semibold text-slate-700 dark:text-slate-300">Detections</th>
                <th class="px-6 py-3 text-center font-semibold text-slate-700 dark:text-slate-300">Max Same Calls</th>
                <th class="px-6 py-3 text-center font-semibold text-slate-700 dark:text-slate-300">Window (s)</th>
                <th class="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Action</th>
                <th class="px-6 py-3 text-left font-semibold text-slate-700 dark:text-slate-300">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr v-for="agent in agents" :key="agent.id" class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td class="px-6 py-4 font-medium text-slate-900 dark:text-white">{{ agent.id }}</td>
                <td class="px-6 py-4 text-center font-mono text-slate-700 dark:text-slate-300">{{ agent.livelockPolicy?.detectionCount || 0 }}</td>
                <td class="px-6 py-4 text-center font-mono text-slate-700 dark:text-slate-300">{{ agent.livelockPolicy?.maxSameToolCalls || 0 }}</td>
                <td class="px-6 py-4 text-center font-mono text-slate-700 dark:text-slate-300">{{ agent.livelockPolicy?.windowSeconds || 60 }}</td>
                <td class="px-6 py-4">
                  <span class="badge badge-info text-xs">{{ agent.livelockPolicy?.remediationAction || 'InjectFault' }}</span>
                </td>
                <td class="px-6 py-4">
                  <span v-if="(agent.livelockPolicy?.detectionCount || 0) > 0" class="badge badge-error text-xs">
                    ⚠️ Detected
                  </span>
                  <span v-else class="badge badge-success text-xs">✓ Safe</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'

const activeTab = ref('tokenquotas')
const agents = ref([])
const loading = ref(true)

// TokenQuota computed values
const totalBudget = computed(() => agents.value.reduce((sum, a) => sum + (a.tokenQuota?.budget || 0), 0))
const totalSpent = computed(() => agents.value.reduce((sum, a) => sum + (a.tokenQuota?.spent || 0), 0))
const percentSpent = computed(() => totalBudget.value > 0 ? (totalSpent.value / totalBudget.value) * 100 : 0)
const avgBudget = computed(() => agents.value.length > 0 ? totalBudget.value / agents.value.length : 0)
const highRiskCount = computed(() => agents.value.filter(a => getUsagePercent(a) > 75).length)

// LivelockPolicy computed values
const totalDetections = computed(() => agents.value.reduce((sum, a) => sum + (a.livelockPolicy?.detectionCount || 0), 0))
const detectedAgents = computed(() => agents.value.filter(a => (a.livelockPolicy?.detectionCount || 0) > 0).length)
const avgMaxCalls = computed(() => {
  const sum = agents.value.reduce((s, a) => s + (a.livelockPolicy?.maxSameToolCalls || 0), 0)
  return agents.value.length > 0 ? sum / agents.value.length : 0
})
const safeAgents = computed(() => agents.value.length - detectedAgents.value)

async function loadData() {
  try {
    loading.value = true
    const baseUrl = 'http://localhost:8089'

    // Fetch agents
    const agentsRes = await fetch(baseUrl + '/api/v1/agents')
    const agentsData = await agentsRes.json()
    const agentsList = agentsData.agents || agentsData || []

    // Fetch governance data for each agent
    agents.value = await Promise.all(
      agentsList.map(async (agent) => {
        const ns = agent.namespace || 'kagent'
        try {
          const quotaRes = await fetch(`${baseUrl}/api/v1/governance/tokenquotas/${ns}/${agent.id}`)
          const policyRes = await fetch(`${baseUrl}/api/v1/governance/livelockpolicies/${ns}/${agent.id}`)

          const tokenQuota = quotaRes.ok ? await quotaRes.json() : null
          const livelockPolicy = policyRes.ok ? await policyRes.json() : null

          return {
            ...agent,
            namespace: ns,
            tokenQuota,
            livelockPolicy
          }
        } catch (err) {
          return { ...agent, namespace: ns, tokenQuota: null, livelockPolicy: null }
        }
      })
    )
  } catch (err) {
    console.error('Error loading data:', err)
  } finally {
    loading.value = false
  }
}

function getUsagePercent(agent) {
  if (!agent.tokenQuota) return 0
  return (agent.tokenQuota.spent / agent.tokenQuota.budget) * 100
}

function getUsageColor(agent) {
  const usage = getUsagePercent(agent)
  if (usage >= 90) return 'bg-red-500'
  if (usage >= 75) return 'bg-amber-500'
  return 'bg-emerald-500'
}

function getStatus(agent) {
  const state = agent.tokenQuota?.state
  if (state === 'Exceeded' || state === 'Suspended') return 'Critical'
  if (state === 'SoftLimit') return 'At Risk'
  const usage = getUsagePercent(agent)
  if (usage >= 90) return 'Critical'
  if (usage >= 75) return 'At Risk'
  return 'Healthy'
}

function getStatusBadge(agent) {
  const status = getStatus(agent)
  return status === 'Critical' ? 'badge-error' : status === 'At Risk' ? 'badge-warning' : 'badge-success'
}

onMounted(() => {
  loadData()
})
</script>
