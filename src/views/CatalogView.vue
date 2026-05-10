<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <RouterLink to="/dashboard" class="text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">Dashboard</RouterLink>
          <span class="text-slate-300 dark:text-slate-600">/</span>
          <span class="text-sm text-slate-700 dark:text-slate-300 font-medium">Templates</span>
        </div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Agent Templates</h1>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Pre-built agent configurations. Pick one to pre-fill the wizard.</p>
      </div>
    </div>

    <!-- Filter row -->
    <div class="flex flex-wrap items-center gap-3 mb-6">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="cat in categories"
          :key="cat"
          @click="activeCategory = cat"
          :class="[
            'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
            activeCategory === cat
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600'
          ]"
        >{{ cat }}</button>
      </div>
      <input v-model="search" type="text" class="input text-sm py-1.5 w-56 ml-auto" placeholder="Search templates…" />
    </div>

    <!-- Template grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
      <div
        v-for="tpl in filteredTemplates"
        :key="tpl.id"
        class="card-interactive flex flex-col gap-4"
        @click="useTemplate(tpl)"
      >
        <!-- Top row -->
        <div class="flex items-start justify-between">
          <div class="flex items-center gap-3">
            <div class="text-3xl leading-none">{{ tpl.icon }}</div>
            <div>
              <h3 class="font-semibold text-slate-900 dark:text-white text-sm leading-tight">{{ tpl.name }}</h3>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{{ tpl.category }}</p>
            </div>
          </div>
          <span :class="['badge text-[10px]', categoryBadge(tpl.category)]">{{ tpl.category }}</span>
        </div>

        <!-- Description -->
        <p class="text-sm text-slate-600 dark:text-slate-400 flex-1 leading-relaxed line-clamp-2">{{ tpl.description }}</p>

        <!-- Meta chips -->
        <div class="space-y-2">
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-semibold text-slate-400 uppercase tracking-wide w-12">Model</span>
            <span class="badge badge-neutral text-[10px] font-mono">{{ tpl.model }}</span>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-[10px] font-semibold text-slate-400 uppercase tracking-wide w-12">Tools</span>
            <span class="badge badge-info text-[10px]">{{ tpl.tools.length }} tools</span>
            <span v-for="t in tpl.tools.slice(0, 2)" :key="t" class="text-[10px] text-slate-400">{{ t }}</span>
            <span v-if="tpl.tools.length > 2" class="text-[10px] text-slate-400">+{{ tpl.tools.length - 2 }} more</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-semibold text-slate-400 uppercase tracking-wide w-12">Risk</span>
            <span :class="['badge text-[10px]', riskBadge(tpl.risk)]">{{ tpl.risk }}</span>
          </div>
        </div>

        <!-- CTA -->
        <div class="pt-3 border-t border-slate-200 dark:border-slate-800">
          <RouterLink
            :to="{ path: '/create', query: { template: tpl.id } }"
            class="btn btn-primary w-full text-sm py-2 justify-center"
            @click.stop
          >
            Use Template →
          </RouterLink>
        </div>
      </div>

      <!-- Empty search state -->
      <div v-if="!filteredTemplates.length" class="col-span-full text-center py-12 text-slate-400">
        <p class="text-sm">No templates match "{{ search }}"</p>
        <button @click="search = ''; activeCategory = 'All'" class="btn btn-ghost text-sm mt-3">Clear filters</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'

const router = useRouter()
const activeCategory = ref('All')
const search = ref('')

const TEMPLATES = [
  {
    id: 'dataops',
    name: 'DataOps Assistant',
    icon: '📊',
    category: 'DataOps',
    description: 'Queries databases, generates reports, and assists with data pipeline troubleshooting.',
    model: 'claude-3-5-sonnet',
    tools: ['query-db', 'send-slack', 'list-pipelines'],
    risk: 'medium',
  },
  {
    id: 'secops',
    name: 'SecOps Auditor',
    icon: '🔒',
    category: 'SecOps',
    description: 'Scans IAM policies, reviews audit logs, and generates compliance reports for SOC 2.',
    model: 'claude-3-5-haiku',
    tools: ['list-iam-policies', 'query-cloudtrail', 'create-jira-ticket'],
    risk: 'high',
  },
  {
    id: 'release',
    name: 'Release Automator',
    icon: '🚀',
    category: 'DevOps',
    description: 'Orchestrates deployments, runs smoke tests, and rolls back on failure.',
    model: 'claude-3-5-sonnet',
    tools: ['trigger-pipeline', 'check-health', 'rollback-deployment'],
    risk: 'high',
  },
  {
    id: 'support',
    name: 'Support Triage Bot',
    icon: '🎧',
    category: 'CustomerSupport',
    description: 'Classifies support tickets, fetches KB articles, and drafts initial responses.',
    model: 'claude-3-5-haiku',
    tools: ['search-kb', 'create-zendesk-ticket', 'send-email-draft'],
    risk: 'low',
  },
  {
    id: 'research',
    name: 'Research Assistant',
    icon: '🔍',
    category: 'Research',
    description: 'Searches the web, reads documents, and synthesises findings into structured reports.',
    model: 'claude-3-5-sonnet',
    tools: ['web-search', 'file-read', 'code-interpreter'],
    risk: 'low',
  },
  {
    id: 'infra',
    name: 'Infra Reviewer',
    icon: '⚙️',
    category: 'DevOps',
    description: 'Reviews Terraform plans, checks for security misconfigurations, and suggests improvements.',
    model: 'claude-3-5-sonnet',
    tools: ['read-terraform', 'query-cloudtrail', 'send-slack'],
    risk: 'medium',
  },
  {
    id: 'cost',
    name: 'FinOps Analyst',
    icon: '💰',
    category: 'DataOps',
    description: 'Analyses cloud spend, identifies waste, and generates cost optimisation recommendations.',
    model: 'claude-3-5-haiku',
    tools: ['query-cost-explorer', 'send-slack', 'create-jira-ticket'],
    risk: 'low',
  },
  {
    id: 'onboarding',
    name: 'Dev Onboarding Guide',
    icon: '👋',
    category: 'DevOps',
    description: 'Helps new developers set up their environment, understand the codebase, and find relevant docs.',
    model: 'claude-3-5-haiku',
    tools: ['search-kb', 'query-github', 'send-slack'],
    risk: 'low',
  },
]

const categories = computed(() => ['All', ...new Set(TEMPLATES.map(t => t.category))])

const filteredTemplates = computed(() => {
  return TEMPLATES.filter(t => {
    if (activeCategory.value !== 'All' && t.category !== activeCategory.value) return false
    if (search.value) {
      const q = search.value.toLowerCase()
      return t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
    }
    return true
  })
})

function useTemplate(tpl) {
  router.push({ path: '/create', query: { template: tpl.id } })
}

function riskBadge(risk) {
  return { high: 'badge-error', medium: 'badge-warning', low: 'badge-success' }[risk] || 'badge-neutral'
}

function categoryBadge(cat) {
  const map = {
    DataOps: 'badge-info',
    SecOps: 'badge-error',
    DevOps: 'badge-indigo',
    CustomerSupport: 'badge-success',
    Research: 'badge-purple',
  }
  return map[cat] || 'badge-neutral'
}
</script>
