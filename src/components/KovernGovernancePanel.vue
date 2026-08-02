<template>
  <div>
    <!-- Tab buttons -->
    <div class="flex gap-2 mb-6 border-b border-slate-200 dark:border-slate-800">
      <button
        @click="activeTab = 'budget'"
        :class="[
          'px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors',
          activeTab === 'budget'
            ? 'border-emerald-600 dark:border-emerald-400 text-emerald-600 dark:text-emerald-400'
            : 'border-transparent text-slate-500 dark:text-slate-400'
        ]"
      >
        💰 Budget
      </button>
      <button
        @click="activeTab = 'livelocks'"
        :class="[
          'px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors',
          activeTab === 'livelocks'
            ? 'border-red-600 dark:border-red-400 text-red-600 dark:text-red-400'
            : 'border-transparent text-slate-500 dark:text-slate-400'
        ]"
      >
        ⚡ Livelocks
      </button>
    </div>

    <!-- Loading state -->
    <div v-if="loading" class="p-10 text-center">
      <p class="text-slate-500 dark:text-slate-400">⏳ Loading governance data...</p>
    </div>

    <!-- Error state -->
    <div
      v-else-if="error"
      class="p-5 mb-4 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-900 dark:text-red-200"
    >
      <div class="font-semibold mb-2">⚠️ Data Load Issue</div>
      {{ error }}
      <div class="text-xs mt-2 text-red-700 dark:text-red-300">Showing sample data for demo purposes.</div>
    </div>

    <!-- Budget tab -->
    <div
      v-if="activeTab === 'budget' && tokenQuota"
      class="p-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
    >
      <h3 class="mb-4 text-base font-semibold text-slate-900 dark:text-white">💰 Token Budget</h3>
      <div>
        <div class="flex justify-between mb-3">
          <span class="text-slate-500 dark:text-slate-400">Budget:</span>
          <span class="font-semibold text-slate-900 dark:text-white">${{ tokenQuota.budget.toFixed(2) }}</span>
        </div>
        <div class="flex justify-between mb-3">
          <span class="text-slate-500 dark:text-slate-400">Spent:</span>
          <span class="font-semibold text-emerald-600 dark:text-emerald-400">${{ tokenQuota.spent.toFixed(2) }}</span>
        </div>
        <div class="flex justify-between mb-3">
          <span class="text-slate-500 dark:text-slate-400">Remaining:</span>
          <span class="font-semibold text-sky-600 dark:text-sky-400">${{ (tokenQuota.budget - tokenQuota.spent).toFixed(2) }}</span>
        </div>
        <div class="flex justify-between mb-2">
          <span class="text-slate-500 dark:text-slate-400">Status:</span>
          <span class="font-semibold" :class="stateColorClass">{{ tokenQuota.state || 'Active' }}</span>
        </div>
        <div class="mt-4 h-2 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700">
          <div class="h-full" :class="usageColorClass" :style="{ width: percentage + '%' }"></div>
        </div>
        <div class="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {{ percentage.toFixed(2) }}% used
        </div>
      </div>
    </div>

    <!-- Livelocks tab -->
    <div
      v-if="activeTab === 'livelocks' && livelockPolicy"
      class="p-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
    >
      <h3 class="mb-4 text-base font-semibold text-slate-900 dark:text-white">⚡ Livelock Detection</h3>
      <div>
        <div class="flex justify-between mb-3">
          <span class="text-slate-500 dark:text-slate-400">Detection Count:</span>
          <span class="font-semibold text-slate-900 dark:text-white">{{ livelockPolicy.detectionCount }}</span>
        </div>
        <div class="flex justify-between mb-3">
          <span class="text-slate-500 dark:text-slate-400">Status:</span>
          <span
            class="font-semibold"
            :class="livelockPolicy.detectionCount === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'"
          >{{ livelockPolicy.detectionCount === 0 ? '✓ No issues' : '⚠ Detected' }}</span>
        </div>
        <div class="flex justify-between mb-3">
          <span class="text-slate-500 dark:text-slate-400">Max Same Tool Calls:</span>
          <span class="font-semibold text-slate-900 dark:text-white">{{ livelockPolicy.maxSameToolCalls }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-slate-500 dark:text-slate-400">Window:</span>
          <span class="font-semibold text-slate-900 dark:text-white">{{ livelockPolicy.windowSeconds }}s</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const props = defineProps({
  agentId: { type: String, required: true },
  namespace: { type: String, default: 'default' }
})

const activeTab = ref('budget')
const tokenQuota = ref(null)
const livelockPolicy = ref(null)
const loading = ref(true)
const error = ref(null)

const percentage = computed(() => {
  if (!tokenQuota.value) return 0
  return (tokenQuota.value.spent / tokenQuota.value.budget) * 100
})

const stateColorClass = computed(() => {
  const state = tokenQuota.value?.state
  if (state === 'Exceeded' || state === 'Suspended') return 'text-red-600 dark:text-red-400'
  if (state === 'SoftLimit') return 'text-amber-600 dark:text-amber-400'
  return 'text-emerald-600 dark:text-emerald-400'
})

const usageColorClass = computed(() => {
  if (percentage.value >= 90) return 'bg-red-500'
  if (percentage.value >= 70) return 'bg-amber-500'
  return 'bg-emerald-500'
})

async function fetchGovernanceData() {
  try {
    loading.value = true
    const baseUrl = 'http://localhost:8089'

    // Fetch token quota
    const quotaUrl = baseUrl + '/api/v1/governance/tokenquotas/' + props.namespace + '/' + props.agentId
    console.log('[KovernGovernancePanel] Fetching quota from:', quotaUrl)
    const quotaRes = await fetch(quotaUrl)
    if (quotaRes.ok) {
      const data = await quotaRes.json()
      console.log('[KovernGovernancePanel] Quota data:', data)
      tokenQuota.value = data
    } else {
      console.warn('[KovernGovernancePanel] Quota fetch failed:', quotaRes.status)
      // Fallback: use sample data for demo
      tokenQuota.value = {
        budget: 1000.0,
        spent: 250.5,
        state: 'Active',
        renewal: 'Monthly'
      }
    }

    // Fetch livelock policy
    const policyUrl = baseUrl + '/api/v1/governance/livelockpolicies/' + props.namespace + '/' + props.agentId
    console.log('[KovernGovernancePanel] Fetching policy from:', policyUrl)
    const policyRes = await fetch(policyUrl)
    if (policyRes.ok) {
      const data = await policyRes.json()
      console.log('[KovernGovernancePanel] Policy data:', data)
      livelockPolicy.value = data
    } else {
      console.warn('[KovernGovernancePanel] Policy fetch failed:', policyRes.status)
      // Fallback: use sample data for demo
      livelockPolicy.value = {
        detectionCount: 0,
        maxSameToolCalls: 10,
        windowSeconds: 60
      }
    }
  } catch (err) {
    error.value = 'Failed to load governance data: ' + err.message
    console.error('[KovernGovernancePanel] Error:', err)
    // Fallback to demo data
    tokenQuota.value = {
      budget: 1000.0,
      spent: 250.5,
      state: 'Active',
      renewal: 'Monthly'
    }
    livelockPolicy.value = {
      detectionCount: 0,
      maxSameToolCalls: 10,
      windowSeconds: 60
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchGovernanceData()
})
</script>
