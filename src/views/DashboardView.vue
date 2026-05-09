<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-950">

    <!-- Hero header with gradient -->
    <div class="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 px-6 pt-8 pb-16">
      <!-- Subtle grid texture -->
      <div class="absolute inset-0 opacity-10" style="background-image: radial-gradient(circle at 1px 1px, white 1px, transparent 0); background-size: 32px 32px;"></div>
      <!-- Glow orbs -->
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
              <span class="text-white/60 text-sm font-medium tracking-wide uppercase">Agent Factory</span>
            </div>
            <h1 class="text-3xl font-bold text-white mb-1">Your Agents</h1>
            <p class="text-indigo-200 text-sm">Self-service AI agents — built, governed, and billed per team</p>
          </div>
          <div class="flex items-center gap-2 flex-shrink-0">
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
          <div v-for="stat in heroPills" :key="stat.label"
            class="flex items-center gap-3 bg-white/10 backdrop-blur border border-white/15 rounded-xl px-4 py-2.5">
            <div :class="['w-8 h-8 rounded-lg flex items-center justify-center', stat.iconBg]">
              <component :is="stat.icon" class="w-4 h-4 text-white" />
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

      <!-- Filter bar -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-4 py-3 mb-6 flex items-center justify-between gap-3 shadow-sm shadow-slate-200/80 dark:shadow-none">
        <div class="flex items-center gap-1">
          <button v-for="opt in filterOpts" :key="opt.value" @click="filter = opt.value"
            :class="[
              'px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150',
              filter === opt.value
                ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            ]"
          >
            {{ opt.label }}
            <span :class="[
              'ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold',
              filter === opt.value ? 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
            ]">{{ opt.count }}</span>
          </button>
        </div>
        <div class="flex items-center gap-2">
          <button @click="viewMode = 'grid'" :class="['p-1.5 rounded-lg transition-colors', viewMode === 'grid' ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200' : 'text-slate-400 hover:text-slate-600']">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
          </button>
          <button @click="viewMode = 'list'" :class="['p-1.5 rounded-lg transition-colors', viewMode === 'list' ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200' : 'text-slate-400 hover:text-slate-600']">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
        </div>
      </div>

      <!-- ── GRID VIEW ── -->
      <div v-if="viewMode === 'grid'" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-12 stagger-children">
        <div
          v-for="agent in filteredAgents"
          :key="agent.id"
          @click="goToAgent(agent.id)"
          class="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer transition-all duration-200 hover:shadow-md hover:shadow-indigo-500/10 hover:-translate-y-0.5 hover:border-indigo-300 dark:hover:border-indigo-700 overflow-hidden"
        >
          <!-- Colored top accent stripe -->
          <div :class="['h-1 w-full', statusStripe(agent.status)]"></div>

          <div class="p-5">
            <!-- Top row: avatar + status + actions -->
            <div class="flex items-start justify-between mb-4">
              <div class="flex items-center gap-3">
                <!-- Avatar -->
                <div :class="['w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-base flex-shrink-0', avatarGradient(agent.name)]">
                  {{ initials(agent.name) }}
                </div>
                <div>
                  <h3 class="font-semibold text-slate-900 dark:text-white text-sm leading-tight">{{ agent.name }}</h3>
                  <div class="flex items-center gap-1.5 mt-0.5">
                    <!-- Live pulse for active -->
                    <span v-if="agent.status === 'active'" class="relative flex h-2 w-2">
                      <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span v-else :class="['w-2 h-2 rounded-full flex-shrink-0', statusDot(agent.status)]"></span>
                    <span class="text-xs text-slate-500 dark:text-slate-400 capitalize">{{ agent.status }}</span>
                    <span class="text-slate-300 dark:text-slate-600">·</span>
                    <span class="text-xs text-slate-400 dark:text-slate-500">{{ agent.team }}</span>
                  </div>
                </div>
              </div>
              <!-- Env badge -->
              <span :class="['badge text-[10px]', envBadge(agent.environment)]">{{ agent.environment }}</span>
            </div>

            <!-- Description -->
            <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4 line-clamp-2">{{ agent.description }}</p>

            <!-- Model chip -->
            <div class="flex items-center gap-2 mb-4">
              <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <svg class="w-3 h-3 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                <span class="text-[11px] font-mono text-slate-600 dark:text-slate-300">{{ agent.baseModel }}</span>
              </div>
              <div class="flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                {{ agent.tools.length }} tools
              </div>
            </div>

            <!-- Stats row -->
            <div class="grid grid-cols-3 gap-2 mb-4">
              <div class="text-center p-2 rounded-xl bg-slate-100 dark:bg-slate-800/60">
                <div class="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100">{{ formatInvocations(agent.invocations) }}</div>
                <div class="text-[10px] text-slate-400 mt-0.5">calls</div>
              </div>
              <div class="text-center p-2 rounded-xl bg-slate-100 dark:bg-slate-800/60">
                <div class="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100">{{ agent.avgLatencyMs > 0 ? agent.avgLatencyMs + 'ms' : '—' }}</div>
                <div class="text-[10px] text-slate-400 mt-0.5">avg latency</div>
              </div>
              <div class="text-center p-2 rounded-xl" :class="agent.errorRate > 1 ? 'bg-red-50 dark:bg-red-500/10' : 'bg-slate-100 dark:bg-slate-800/60'">
                <div class="text-sm font-bold tabular-nums" :class="agent.errorRate > 1 ? 'text-red-600 dark:text-red-400' : 'text-slate-800 dark:text-slate-100'">{{ agent.errorRate }}%</div>
                <div class="text-[10px] text-slate-400 mt-0.5">errors</div>
              </div>
            </div>

            <!-- Cost meter -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="text-[11px] text-slate-400 dark:text-slate-500">Cost MTD</span>
                <div class="flex items-center gap-1">
                  <span class="text-[11px] font-semibold tabular-nums" :class="costTextColor(agent)">${{ agent.costMtd.toFixed(2) }}</span>
                  <span class="text-[10px] text-slate-400">/ ${{ agent.costCap }}</span>
                </div>
              </div>
              <div class="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  :style="{ width: costPct(agent) + '%' }"
                  :class="['h-full rounded-full transition-all duration-700', costBarColor(agent)]"
                ></div>
              </div>
            </div>
          </div>

          <!-- Card footer -->
          <div class="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between">
            <span class="text-[11px] text-slate-400 dark:text-slate-500">
              {{ agent.lastInvoked ? 'Last run ' + timeAgo(agent.lastInvoked) : 'Never invoked' }}
            </span>
            <span class="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline">View details →</span>
          </div>
        </div>

        <!-- Empty state -->
        <div v-if="filteredAgents.length === 0" class="col-span-full">
          <div class="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div class="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mx-auto mb-4">
              <svg class="w-7 h-7 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" /></svg>
            </div>
            <p class="text-slate-600 dark:text-slate-400 font-medium mb-1">No agents here</p>
            <p class="text-slate-400 dark:text-slate-500 text-sm mb-5">Try a different filter or create your first agent</p>
            <RouterLink to="/create" class="btn btn-primary text-sm">Create Agent</RouterLink>
          </div>
        </div>
      </div>

      <!-- ── LIST VIEW ── -->
      <div v-else class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden mb-12">
        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          <div
            v-for="agent in filteredAgents"
            :key="agent.id"
            @click="goToAgent(agent.id)"
            class="flex items-center gap-4 px-6 py-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            <div :class="['w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0', avatarGradient(agent.name)]">
              {{ initials(agent.name) }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <span class="font-medium text-slate-900 dark:text-white text-sm">{{ agent.name }}</span>
                <span v-if="agent.status === 'active'" class="relative flex h-1.5 w-1.5">
                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                <span v-else :class="['w-1.5 h-1.5 rounded-full', statusDot(agent.status)]"></span>
              </div>
              <p class="text-xs text-slate-400 truncate mt-0.5">{{ agent.description }}</p>
            </div>
            <div class="hidden md:block flex-shrink-0 w-36">
              <div class="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">{{ agent.baseModel }}</div>
            </div>
            <div class="hidden lg:block flex-shrink-0 w-24 text-right">
              <div class="text-sm tabular-nums font-semibold text-slate-700 dark:text-slate-300">{{ formatInvocations(agent.invocations) }}</div>
              <div class="text-[10px] text-slate-400">calls</div>
            </div>
            <div class="hidden lg:block flex-shrink-0 w-28">
              <div class="flex justify-between text-[10px] text-slate-400 mb-1">
                <span>${{ agent.costMtd.toFixed(2) }}</span>
                <span>${{ agent.costCap }}</span>
              </div>
              <div class="h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div :style="{ width: costPct(agent) + '%' }" :class="['h-full rounded-full', costBarColor(agent)]"></div>
              </div>
            </div>
            <span :class="['badge text-[10px] hidden xl:inline-flex', envBadge(agent.environment)]">{{ agent.environment }}</span>
            <svg class="w-4 h-4 text-slate-300 dark:text-slate-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
          </div>
          <div v-if="filteredAgents.length === 0" class="px-6 py-12 text-center text-slate-400 text-sm">No agents match this filter.</div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, h } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { MOCK_AGENTS } from '../data/mockAgents.js'

const router = useRouter()
const filter = ref('all')
const viewMode = ref('grid')

// ── Icon components (inline SVG functional) ──────────────────────────────────
const IconCpu = { render: () => h('svg', { fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24', class: 'w-4 h-4' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M9 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V5a2 2 0 00-2-2h-2M9 3a2 2 0 002 2h2a2 2 0 002-2M9 3a2 2 0 012-2h2a2 2 0 012 2' })
]) }
const IconActivity = { render: () => h('svg', { fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24', class: 'w-4 h-4' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M13 10V3L4 14h7v7l9-11h-7z' })
]) }
const IconDollar = { render: () => h('svg', { fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24', class: 'w-4 h-4' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' })
]) }
const IconShield = { render: () => h('svg', { fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24', class: 'w-4 h-4' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' })
]) }

// ── Computed ──────────────────────────────────────────────────────────────────
const counts = computed(() => ({
  all: MOCK_AGENTS.length,
  active: MOCK_AGENTS.filter(a => a.status === 'active').length,
  inactive: MOCK_AGENTS.filter(a => a.status === 'inactive').length,
  draft: MOCK_AGENTS.filter(a => a.status === 'draft').length,
}))

const filterOpts = computed(() => [
  { value: 'all',      label: 'All',      count: counts.value.all },
  { value: 'active',   label: 'Active',   count: counts.value.active },
  { value: 'inactive', label: 'Inactive', count: counts.value.inactive },
  { value: 'draft',    label: 'Draft',    count: counts.value.draft },
])

const filteredAgents = computed(() =>
  filter.value === 'all' ? MOCK_AGENTS : MOCK_AGENTS.filter(a => a.status === filter.value)
)

const heroPills = computed(() => {
  const active = MOCK_AGENTS.filter(a => a.status === 'active')
  return [
    {
      label: 'Active agents',
      value: `${counts.value.active} / ${counts.value.all}`,
      icon: IconCpu,
      iconBg: 'bg-indigo-500',
    },
    {
      label: 'Invocations MTD',
      value: formatInvocations(MOCK_AGENTS.reduce((s, a) => s + a.invocations, 0)),
      icon: IconActivity,
      iconBg: 'bg-emerald-500',
    },
    {
      label: 'Spend MTD',
      value: '$' + MOCK_AGENTS.reduce((s, a) => s + a.costMtd, 0).toFixed(2),
      icon: IconDollar,
      iconBg: 'bg-amber-500',
    },
    {
      label: 'Avg error rate',
      value: (active.reduce((s, a) => s + a.errorRate, 0) / Math.max(1, active.length)).toFixed(1) + '%',
      icon: IconShield,
      iconBg: 'bg-purple-500',
    },
  ]
})

// ── Helpers ───────────────────────────────────────────────────────────────────
function initials(name) {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

const AVATAR_GRADIENTS = [
  'bg-gradient-to-br from-indigo-500 to-purple-600',
  'bg-gradient-to-br from-emerald-500 to-teal-600',
  'bg-gradient-to-br from-amber-500 to-orange-600',
  'bg-gradient-to-br from-rose-500 to-pink-600',
  'bg-gradient-to-br from-blue-500 to-cyan-600',
]

function avatarGradient(name) {
  const idx = name.charCodeAt(0) % AVATAR_GRADIENTS.length
  return AVATAR_GRADIENTS[idx]
}

function statusStripe(status) {
  return { active: 'bg-emerald-500', inactive: 'bg-slate-300 dark:bg-slate-700', draft: 'bg-amber-400' }[status] || 'bg-slate-300'
}

function statusDot(status) {
  return { active: 'bg-emerald-500', inactive: 'bg-slate-300 dark:bg-slate-600', draft: 'bg-amber-400' }[status] || 'bg-slate-300'
}

function envBadge(env) {
  return { production: 'badge-error', staging: 'badge-warning', development: 'badge-info' }[env] || 'badge-neutral'
}

function costPct(agent) {
  return agent.costCap ? Math.min(100, (agent.costMtd / agent.costCap) * 100) : 0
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

function formatInvocations(n) {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return String(n)
}

function timeAgo(iso) {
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
