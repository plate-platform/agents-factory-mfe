<template>
  <div class="page-container">
    <!-- Breadcrumb -->
    <div class="flex items-center gap-2 mb-6">
      <RouterLink to="/dashboard" class="text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">Dashboard</RouterLink>
      <span class="text-slate-300 dark:text-slate-600">/</span>
      <span class="text-sm font-medium text-slate-700 dark:text-slate-300">Create Agent</span>
    </div>

    <div class="flex gap-8">
      <!-- Step sidebar -->
      <div class="hidden lg:block w-56 flex-shrink-0">
        <div class="card p-4 space-y-1 sticky top-8">
          <p class="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-3">Steps</p>
          <div
            v-for="(s, i) in steps"
            :key="i"
            :class="['step-item', i === currentStep ? 'active' : '', i < currentStep ? 'completed' : '']"
          >
            <div :class="['step-number', i === currentStep ? 'active' : i < currentStep ? 'completed' : 'pending']">
              <svg v-if="i < currentStep" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
              </svg>
              <span v-else>{{ i + 1 }}</span>
            </div>
            <span :class="['text-sm', i === currentStep ? 'font-semibold text-indigo-700 dark:text-indigo-300' : 'text-slate-500 dark:text-slate-400']">
              {{ s.label }}
            </span>
          </div>
          <div class="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div class="flex justify-between text-xs text-slate-400 mb-1">
              <span>Progress</span>
              <span>{{ currentStep }}/{{ steps.length - 1 }}</span>
            </div>
            <div class="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                :style="{ width: (currentStep / (steps.length - 1) * 100) + '%' }"
                class="h-full bg-indigo-600 rounded-full transition-all duration-500"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main content -->
      <div class="flex-1 min-w-0">

        <!-- Step 1: Name & Team -->
        <div v-if="currentStep === 0" class="card space-y-6 animate-fade-in">
          <div>
            <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-1">Name & Team</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400">Give your agent a clear name and assign it to a team.</p>
          </div>

          <div v-if="selectedTemplate" class="flex items-center gap-3 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20">
            <span class="text-2xl">{{ selectedTemplate.icon }}</span>
            <div>
              <p class="text-sm font-semibold text-indigo-700 dark:text-indigo-300">Using template: {{ selectedTemplate.name }}</p>
              <p class="text-xs text-indigo-500 dark:text-indigo-400">Defaults pre-filled — customize in the next steps</p>
            </div>
            <button @click="clearTemplate" class="ml-auto text-indigo-400 hover:text-indigo-600">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Agent Name <span class="text-red-400">*</span></label>
              <input v-model="form.name" type="text" class="input" placeholder="e.g. DataOps Assistant" @input="autoId" />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Agent ID</label>
              <input v-model="form.id" type="text" class="input font-mono text-sm" placeholder="auto-generated from name" />
              <p class="text-xs text-slate-400 mt-1">Used as the unique identifier. Auto-generated from name.</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
              <textarea v-model="form.description" class="input resize-none" rows="3" placeholder="What does this agent do?"></textarea>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Team</label>
                <select v-if="teams.length" v-model="form.team" class="input">
                  <option value="">Select a team…</option>
                  <option v-for="t in teams" :key="t.id" :value="t.id">{{ t.displayName || t.id }}</option>
                </select>
                <div v-else class="input bg-slate-50 dark:bg-slate-800 text-slate-400 text-sm flex items-center gap-2">
                  <svg v-if="teamsLoading" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
                  {{ teamsLoading ? 'Loading teams…' : 'No teams found' }}
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Environment</label>
                <div class="flex gap-3">
                  <label v-for="env in ['staging', 'production']" :key="env"
                    :class="[
                      'flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all text-sm font-medium',
                      form.environment === env
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                    ]"
                  >
                    <input type="radio" v-model="form.environment" :value="env" class="sr-only" />
                    <span class="capitalize">{{ env }}</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2: Provider -->
        <div v-if="currentStep === 1" class="card space-y-6 animate-fade-in">
          <div>
            <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-1">Choose a Provider</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400">Providers are the runtimes where your agent runs — kagent clusters, AWS Bedrock, GCP Vertex, or Azure AI.</p>
          </div>

          <div v-if="!providers.length && !providersLoading" class="alert alert-warning">
            <svg class="w-5 h-5 text-amber-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
            <p class="text-sm text-amber-700 dark:text-amber-300">
              No providers registered. <RouterLink to="/providers" class="underline font-medium">Register a provider →</RouterLink>
            </p>
          </div>

          <div v-if="providersLoading" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div v-for="i in 4" :key="i" class="skeleton h-24 rounded-xl"></div>
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              v-for="p in providers"
              :key="p.id"
              @click="form.providerRef = p.id"
              :class="[
                'p-4 rounded-xl border-2 cursor-pointer transition-all',
                form.providerRef === p.id
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              ]"
            >
              <div class="flex items-start justify-between mb-2">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="font-semibold text-slate-900 dark:text-white text-sm">{{ p.displayName || p.id }}</span>
                  <span :class="['badge text-[10px]', providerTypeBadge(p.type)]">{{ p.type }}</span>
                </div>
                <span :class="['w-2 h-2 rounded-full flex-shrink-0 mt-1', p.status === 'connected' ? 'bg-emerald-500' : 'bg-slate-300']"></span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 truncate font-mono">{{ p.connection?.kubeConfigSecretRef || p.connection?.region || p.connection?.project || p.connection?.subscriptionId || '—' }}</p>
              <div v-if="form.providerRef === p.id" class="mt-2 flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
                <span class="text-xs font-medium">Selected</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 3: Model -->
        <div v-if="currentStep === 2" class="card space-y-6 animate-fade-in">
          <div>
            <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-1">Model Configuration</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400">Configure the language model your agent will use.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Provider</label>
              <input v-model="form.model.provider" type="text" class="input" placeholder="e.g. anthropic" />
              <p class="text-xs text-slate-400 mt-1">e.g. anthropic, google, openai</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Model ID</label>
              <input v-model="form.model.id" type="text" class="input font-mono" placeholder="e.g. claude-3-5-haiku-20241022" />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Temperature
              <span class="ml-2 badge badge-indigo text-[11px] tabular-nums">{{ form.model.temperature.toFixed(1) }}</span>
            </label>
            <input type="range" v-model.number="form.model.temperature" min="0" max="1" step="0.1" class="w-full accent-indigo-600" />
            <div class="flex justify-between text-xs text-slate-400 mt-1">
              <span>Precise (0.0)</span>
              <span>Creative (1.0)</span>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Max Tokens</label>
            <input v-model.number="form.model.maxTokens" type="number" class="input" min="256" max="32000" step="256" placeholder="e.g. 4096" />
          </div>
        </div>

        <!-- Step 4: Tools & Guardrails -->
        <div v-if="currentStep === 3" class="space-y-6 animate-fade-in">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Tools -->
            <div class="card space-y-4">
              <div>
                <h2 class="text-lg font-bold text-slate-900 dark:text-white mb-1">Tools</h2>
                <p class="text-sm text-slate-500 dark:text-slate-400">Select tools from the catalog to attach to this agent.</p>
              </div>
              <div v-if="toolsLoading" class="space-y-2">
                <div v-for="i in 4" :key="i" class="skeleton h-10 rounded-lg"></div>
              </div>
              <div v-else-if="!tools.length" class="text-sm text-slate-400 italic">No tools available</div>
              <div v-else>
                <div v-for="cat in toolCategories" :key="cat" class="mb-4">
                  <p class="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">{{ cat }}</p>
                  <div class="space-y-1">
                    <label
                      v-for="tool in toolsByCategory(cat)"
                      :key="tool.id"
                      :class="[
                        'flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-all border',
                        form.toolRefs.includes(tool.id)
                          ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-500/10'
                          : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800'
                      ]"
                    >
                      <input type="checkbox" :value="tool.id" v-model="form.toolRefs" class="w-4 h-4 rounded text-indigo-600 accent-indigo-600" />
                      <span class="text-sm text-slate-700 dark:text-slate-300 flex-1">{{ tool.displayName || tool.id }}</span>
                      <span :class="['badge text-[10px]', riskBadge(tool.risk)]">{{ tool.risk || 'low' }}</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <!-- Guardrails -->
            <div class="card space-y-5">
              <div>
                <h2 class="text-lg font-bold text-slate-900 dark:text-white mb-1">Guardrails</h2>
                <p class="text-sm text-slate-500 dark:text-slate-400">Protect cost, privacy, and safe behavior.</p>
              </div>

              <!-- PII Filter toggle -->
              <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div>
                  <p class="text-sm font-medium text-slate-700 dark:text-slate-300">PII Filter</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">Redact personally identifiable information</p>
                </div>
                <button
                  @click="form.guardrails.piiFilter = !form.guardrails.piiFilter"
                  :class="['relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full transition-colors duration-200', form.guardrails.piiFilter ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700']"
                >
                  <span :class="['inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 mt-0.5', form.guardrails.piiFilter ? 'translate-x-5' : 'translate-x-0.5']"></span>
                </button>
              </div>

              <!-- Max Steps slider -->
              <div>
                <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Max Steps
                  <span class="ml-2 badge badge-indigo text-[11px] tabular-nums">{{ form.guardrails.maxSteps }}</span>
                </label>
                <input type="range" v-model.number="form.guardrails.maxSteps" min="1" max="20" class="w-full accent-indigo-600" />
                <div class="flex justify-between text-xs text-slate-400 mt-1">
                  <span>1 step</span>
                  <span>20 steps</span>
                </div>
                <p class="text-xs text-slate-400 mt-1">Limits chain-of-thought depth.</p>
              </div>

              <!-- Cost Cap -->
              <div>
                <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Cost Cap (USD)</label>
                <input v-model.number="form.guardrails.costCapUsd" type="number" class="input" min="0" step="0.5" placeholder="e.g. 10.00 (leave blank for none)" />
              </div>

              <!-- Read-only mode toggle -->
              <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div>
                  <p class="text-sm font-medium text-slate-700 dark:text-slate-300">Read-Only Mode</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">Agent can read but not write or call mutating tools</p>
                </div>
                <button
                  @click="form.guardrails.readOnlyMode = !form.guardrails.readOnlyMode"
                  :class="['relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full transition-colors duration-200', form.guardrails.readOnlyMode ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700']"
                >
                  <span :class="['inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 mt-0.5', form.guardrails.readOnlyMode ? 'translate-x-5' : 'translate-x-0.5']"></span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 5: Review & Deploy -->
        <div v-if="currentStep === 4" class="space-y-4 animate-fade-in">
          <div class="card space-y-5">
            <h2 class="text-xl font-bold text-slate-900 dark:text-white">Review & Deploy</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Name</p>
                <p class="font-medium text-slate-900 dark:text-white">{{ form.name || '—' }}</p>
              </div>
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Agent ID</p>
                <p class="font-mono text-slate-700 dark:text-slate-300">{{ form.id || '—' }}</p>
              </div>
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Team</p>
                <p class="font-medium text-slate-900 dark:text-white">{{ teamDisplayName || form.team || '—' }}</p>
              </div>
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Environment</p>
                <span :class="['badge', envBadge(form.environment)]">{{ form.environment }}</span>
              </div>
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Provider</p>
                <span class="badge badge-indigo">{{ form.providerRef || '—' }}</span>
              </div>
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Model</p>
                <span class="font-mono text-slate-700 dark:text-slate-300">{{ form.model.provider ? form.model.provider + '/' : '' }}{{ form.model.id || '—' }}</span>
              </div>
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Temperature / Max Tokens</p>
                <p class="font-medium text-slate-900 dark:text-white">{{ form.model.temperature }} / {{ form.model.maxTokens || '—' }}</p>
              </div>
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Tools ({{ form.toolRefs.length }})</p>
                <div class="flex flex-wrap gap-1 mt-1">
                  <span v-for="t in form.toolRefs" :key="t" class="badge badge-info text-[10px]">{{ t }}</span>
                  <span v-if="!form.toolRefs.length" class="text-slate-400 italic text-xs">None</span>
                </div>
              </div>
              <div class="col-span-2">
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Guardrails</p>
                <div class="flex flex-wrap gap-2 mt-1">
                  <span v-if="form.guardrails.piiFilter" class="badge badge-warning text-[10px]">PII filter</span>
                  <span class="badge badge-neutral text-[10px]">max {{ form.guardrails.maxSteps }} steps</span>
                  <span v-if="form.guardrails.costCapUsd" class="badge badge-neutral text-[10px]">${{ form.guardrails.costCapUsd }} cap</span>
                  <span v-if="form.guardrails.readOnlyMode" class="badge badge-warning text-[10px]">read-only</span>
                </div>
              </div>
            </div>
          </div>

          <div v-if="deployError" class="alert alert-error">
            <svg class="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
            <p class="text-sm text-red-700 dark:text-red-300">{{ deployError }}</p>
          </div>

          <div v-if="deployed" class="alert alert-success">
            <svg class="w-5 h-5 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
            <div>
              <p class="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Agent deployed successfully!</p>
              <p class="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">Redirecting to agent detail…</p>
            </div>
          </div>
        </div>

        <!-- Nav buttons -->
        <div class="flex items-center justify-between mt-6">
          <button v-if="currentStep > 0" @click="currentStep--" class="btn btn-secondary text-sm">← Back</button>
          <div v-else></div>

          <div class="flex items-center gap-3">
            <RouterLink to="/dashboard" class="btn btn-ghost text-sm">Cancel</RouterLink>
            <button
              v-if="currentStep < steps.length - 1"
              @click="nextStep"
              :disabled="!canProceed"
              class="btn btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue →
            </button>
            <button
              v-else
              @click="deployAgent"
              :disabled="deploying || deployed"
              class="btn btn-primary text-sm disabled:opacity-50"
            >
              <svg v-if="deploying" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
              </svg>
              {{ deploying ? 'Deploying…' : deployed ? 'Deployed ✓' : 'Deploy Agent' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useTeamsApi, useProvidersApi, useToolsApi, useAgentsApi } from '../composables/useApi.js'

const route = useRoute()
const router = useRouter()
const teamsApi = useTeamsApi()
const providersApi = useProvidersApi()
const toolsApi = useToolsApi()
const agentsApi = useAgentsApi()

const currentStep = ref(0)
const deploying = ref(false)
const deployed = ref(false)
const deployError = ref(null)

const teams = ref([])
const teamsLoading = ref(true)
const providers = ref([])
const providersLoading = ref(true)
const tools = ref([])
const toolsLoading = ref(true)

const selectedTemplate = ref(null)

const steps = [
  { label: 'Name & Team' },
  { label: 'Provider' },
  { label: 'Model' },
  { label: 'Tools & Guardrails' },
  { label: 'Review & Deploy' },
]

const form = ref({
  id: '',
  name: '',
  description: '',
  team: '',
  environment: 'staging',
  providerRef: '',
  model: {
    provider: 'anthropic',
    id: 'claude-3-5-haiku-20241022',
    temperature: 0.7,
    maxTokens: 4096,
  },
  toolRefs: [],
  guardrails: {
    piiFilter: false,
    maxSteps: 8,
    costCapUsd: null,
    readOnlyMode: false,
  },
})

onMounted(async () => {
  // Load all supporting data in parallel
  const [tr, pr, tl] = await Promise.allSettled([
    teamsApi.listTeams(),
    providersApi.listProviders(),
    toolsApi.listTools(),
  ])
  if (tr.status === 'fulfilled') teams.value = tr.value?.teams || tr.value || []
  if (pr.status === 'fulfilled') providers.value = pr.value?.providers || pr.value || []
  if (tl.status === 'fulfilled') tools.value = tl.value?.tools || tl.value || []
  teamsLoading.value = false
  providersLoading.value = false
  toolsLoading.value = false

  // Apply template from query param
  const tplId = route.query.template
  if (tplId) {
    // Minimal template support: just set a name hint
    form.value.name = tplId.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
    autoId()
  }
})

function autoId() {
  form.value.id = form.value.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')
}

function clearTemplate() {
  selectedTemplate.value = null
  form.value.toolRefs = []
}

const canProceed = computed(() => {
  if (currentStep.value === 0) return form.value.name.trim().length > 0
  if (currentStep.value === 1) return !!form.value.providerRef
  return true
})

const teamDisplayName = computed(() => {
  return teams.value.find(t => t.id === form.value.team)?.displayName || ''
})

const toolCategories = computed(() => [...new Set(tools.value.map(t => t.category || 'General'))])

function toolsByCategory(cat) {
  return tools.value.filter(t => (t.category || 'General') === cat)
}

function riskBadge(risk) {
  return { high: 'badge-error', medium: 'badge-warning', low: 'badge-success' }[risk] || 'badge-neutral'
}

function providerTypeBadge(type) {
  return { kagent: 'badge-indigo', 'aws-bedrock': 'badge-warning', 'gcp-vertex': 'badge-info', 'azure-ai': 'badge-purple' }[type] || 'badge-neutral'
}

function envBadge(env) {
  return { production: 'badge-error', staging: 'badge-warning', development: 'badge-info' }[env] || 'badge-neutral'
}

function nextStep() {
  if (currentStep.value < steps.length - 1) currentStep.value++
}

async function deployAgent() {
  deployError.value = null
  deploying.value = true
  try {
    const payload = {
      id: form.value.id,
      displayName: form.value.name,
      description: form.value.description,
      teamRef: form.value.team || undefined,
      environment: form.value.environment,
      providerRef: form.value.providerRef || undefined,
      model: form.value.model,
      toolRefs: form.value.toolRefs,
      guardrails: form.value.guardrails,
    }
    const created = await agentsApi.createAgent(payload)
    deployed.value = true
    const newId = created?.id || form.value.id
    setTimeout(() => router.push(`/agents/${newId}`), 1500)
  } catch (e) {
    deployError.value = e.message || 'Deployment failed'
    deploying.value = false
  }
}
</script>
