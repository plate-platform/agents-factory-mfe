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

          <!-- Progress -->
          <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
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

      <!-- Main content area -->
      <div class="flex-1 min-w-0">

        <!-- Step 0: Template / Name -->
        <div v-if="currentStep === 0" class="card space-y-6 animate-fade-in">
          <div>
            <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-1">Name your agent</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400">Give it a clear name and description so your team knows what it does.</p>
          </div>

          <div v-if="selectedTemplate" class="flex items-center gap-3 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20">
            <span class="text-2xl">{{ selectedTemplate.icon }}</span>
            <div>
              <p class="text-sm font-semibold text-indigo-700 dark:text-indigo-300">Using template: {{ selectedTemplate.name }}</p>
              <p class="text-xs text-indigo-500 dark:text-indigo-400">Defaults pre-filled — you can customize in the next steps</p>
            </div>
            <button @click="clearTemplate" class="ml-auto text-indigo-400 hover:text-indigo-600">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Agent Name <span class="text-red-400">*</span></label>
              <input v-model="form.name" type="text" class="input" placeholder="e.g. DataOps Assistant" />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
              <textarea v-model="form.description" class="input resize-none" rows="3" placeholder="What does this agent do?"></textarea>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Team</label>
                <input v-model="form.team" type="text" class="input" placeholder="e.g. Platform" />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Environment</label>
                <select v-model="form.environment" class="input">
                  <option>development</option>
                  <option>staging</option>
                  <option>production</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 1: Base Model -->
        <div v-if="currentStep === 1" class="card space-y-6 animate-fade-in">
          <div>
            <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-1">Choose a base model</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400">Select the foundation model. Tool-capable models are required if you need action groups.</p>
          </div>
          <div class="space-y-3">
            <label
              v-for="model in AVAILABLE_MODELS"
              :key="model.id"
              :class="[
                'flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all',
                form.baseModel === model.id
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              ]"
            >
              <input type="radio" v-model="form.baseModel" :value="model.id" class="sr-only" />
              <div class="flex-1">
                <div class="flex items-center gap-2 mb-0.5">
                  <span class="font-semibold text-slate-900 dark:text-white text-sm">{{ model.label }}</span>
                  <span class="badge badge-neutral text-[10px]">{{ model.provider }}</span>
                  <span v-if="!model.toolSupport" class="badge badge-warning text-[10px]">No tool use</span>
                </div>
                <span class="text-xs text-slate-500 dark:text-slate-400">{{ model.tier }}</span>
              </div>
              <div v-if="form.baseModel === model.id" class="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center">
                <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>
              </div>
            </label>
          </div>
        </div>

        <!-- Step 2: Tools / Action Groups -->
        <div v-if="currentStep === 2" class="card space-y-6 animate-fade-in">
          <div>
            <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-1">Attach tools</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400">Tools are loaded from MCP servers — your agent can call these actions. Only shown if base model supports tool use.</p>
          </div>

          <div v-if="!selectedModelSupportsTools" class="alert alert-warning">
            <svg class="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
            <p class="text-sm text-amber-700 dark:text-amber-300">The selected model ({{ form.baseModel }}) does not support tool use. Tools will be disabled at runtime.</p>
          </div>

          <div class="space-y-2">
            <div v-for="cat in toolCategories" :key="cat" class="space-y-1">
              <p class="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">{{ cat }}</p>
              <label
                v-for="tool in toolsByCategory(cat)"
                :key="tool.id"
                :class="[
                  'flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all border',
                  form.tools.includes(tool.id)
                    ? 'border-indigo-300 dark:border-indigo-600 bg-indigo-50 dark:bg-indigo-500/10'
                    : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800'
                ]"
              >
                <input type="checkbox" :value="tool.id" v-model="form.tools" class="w-4 h-4 rounded text-indigo-600" />
                <span class="text-sm text-slate-700 dark:text-slate-300 flex-1">{{ tool.label }}</span>
                <span :class="['badge text-[10px]', riskBadge(tool.risk)]">{{ tool.risk }} risk</span>
              </label>
            </div>
          </div>
        </div>

        <!-- Step 3: Guardrails -->
        <div v-if="currentStep === 3" class="card space-y-6 animate-fade-in">
          <div>
            <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-1">Configure guardrails</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400">Guardrails are globally enforced by the API gateway — they protect cost, data privacy, and safe behavior.</p>
          </div>

          <div class="space-y-2">
            <div v-for="cat in guardrailCategories" :key="cat" class="space-y-1">
              <p class="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">{{ cat }}</p>
              <label
                v-for="gr in guardrailsByCategory(cat)"
                :key="gr.id"
                :class="[
                  'flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all border',
                  form.guardrails.includes(gr.id)
                    ? 'border-amber-300 dark:border-amber-600 bg-amber-50 dark:bg-amber-500/10'
                    : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800'
                ]"
              >
                <input type="checkbox" :value="gr.id" v-model="form.guardrails" class="w-4 h-4 rounded text-amber-500" />
                <div class="flex-1">
                  <p class="text-sm font-medium text-slate-700 dark:text-slate-300">{{ gr.label }}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">{{ gr.description }}</p>
                </div>
              </label>
            </div>
          </div>

          <div class="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300">Max Steps per Invocation</label>
            <div class="flex items-center gap-4">
              <input type="range" v-model.number="form.maxSteps" min="1" max="20" class="flex-1 accent-indigo-600" />
              <span class="badge badge-indigo w-10 justify-center tabular-nums">{{ form.maxSteps }}</span>
            </div>
            <p class="text-xs text-slate-400">Limits chain-of-thought depth. Higher = more capable but higher cost.</p>
          </div>
        </div>

        <!-- Step 4: Review & Deploy -->
        <div v-if="currentStep === 4" class="space-y-4 animate-fade-in">
          <div class="card">
            <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-4">Review & Deploy</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Name</p>
                <p class="font-medium text-slate-900 dark:text-white">{{ form.name || '—' }}</p>
              </div>
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Environment</p>
                <p class="font-medium text-slate-900 dark:text-white">{{ form.environment }}</p>
              </div>
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Base Model</p>
                <p class="font-mono text-slate-700 dark:text-slate-300">{{ form.baseModel }}</p>
              </div>
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Team</p>
                <p class="font-medium text-slate-900 dark:text-white">{{ form.team || '—' }}</p>
              </div>
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Tools ({{ form.tools.length }})</p>
                <div class="flex flex-wrap gap-1">
                  <span v-for="t in form.tools" :key="t" class="badge badge-info text-[10px]">{{ t }}</span>
                  <span v-if="!form.tools.length" class="text-slate-400 italic">None</span>
                </div>
              </div>
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Guardrails ({{ form.guardrails.length }})</p>
                <div class="flex flex-wrap gap-1">
                  <span v-for="g in form.guardrails" :key="g" class="badge badge-warning text-[10px]">{{ g }}</span>
                  <span v-if="!form.guardrails.length" class="text-slate-400 italic">None</span>
                </div>
              </div>
              <div>
                <p class="text-xs text-slate-400 uppercase tracking-wider mb-1">Max Steps</p>
                <p class="font-medium text-slate-900 dark:text-white">{{ form.maxSteps }}</p>
              </div>
            </div>
          </div>

          <!-- IAM / Infra summary -->
          <div class="card bg-slate-50 dark:bg-slate-900/50 space-y-3">
            <h3 class="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              Platform will provision automatically
            </h3>
            <ul class="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li class="flex items-center gap-2">
                <svg class="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                Bedrock Agent created with scoped IAM execution role
              </li>
              <li class="flex items-center gap-2">
                <svg class="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                Agent Card registered in the platform registry
              </li>
              <li class="flex items-center gap-2">
                <svg class="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                Guardrails injected at the API gateway layer (global)
              </li>
              <li class="flex items-center gap-2">
                <svg class="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                Environment isolation — Team {{ form.team || 'Unknown' }} namespace only
              </li>
              <li class="flex items-center gap-2">
                <svg class="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                Chain-of-thought traces streamed to CloudWatch
              </li>
            </ul>
          </div>

          <div v-if="deployed" class="alert alert-success">
            <svg class="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
            <div>
              <p class="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Agent deployed successfully!</p>
              <p class="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                Alias: <span class="font-mono">{{ deployedAlias }}</span> — it may take ~30s to become active.
              </p>
            </div>
          </div>
        </div>

        <!-- Nav buttons -->
        <div class="flex items-center justify-between mt-6">
          <button
            v-if="currentStep > 0"
            @click="currentStep--"
            class="btn btn-secondary text-sm"
          >
            ← Back
          </button>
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
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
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
import { MOCK_CATALOG, AVAILABLE_MODELS, AVAILABLE_TOOLS, AVAILABLE_GUARDRAILS } from '../data/mockAgents.js'

const route = useRoute()
const router = useRouter()

const currentStep = ref(0)
const deploying = ref(false)
const deployed = ref(false)
const deployedAlias = ref('')

const steps = [
  { label: 'Name & Team' },
  { label: 'Base Model' },
  { label: 'Tools' },
  { label: 'Guardrails' },
  { label: 'Review & Deploy' },
]

const form = ref({
  name: '',
  description: '',
  team: '',
  environment: 'development',
  baseModel: 'claude-3-5-sonnet',
  tools: [],
  guardrails: [],
  maxSteps: 8,
})

const selectedTemplate = ref(null)

onMounted(() => {
  const tplId = route.query.template
  if (tplId) {
    const tpl = MOCK_CATALOG.find(t => t.id === tplId)
    if (tpl) {
      selectedTemplate.value = tpl
      form.value.baseModel = tpl.defaultModel
      form.value.tools = [...tpl.defaultTools]
      form.value.guardrails = [...tpl.defaultGuardrails]
    }
  }
})

function clearTemplate() {
  selectedTemplate.value = null
  form.value.tools = []
  form.value.guardrails = []
}

const canProceed = computed(() => {
  if (currentStep.value === 0) return form.value.name.trim().length > 0
  return true
})

const selectedModelSupportsTools = computed(() => {
  const m = AVAILABLE_MODELS.find(m => m.id === form.value.baseModel)
  return m?.toolSupport ?? true
})

const toolCategories = computed(() => [...new Set(AVAILABLE_TOOLS.map(t => t.category))])
const guardrailCategories = computed(() => [...new Set(AVAILABLE_GUARDRAILS.map(g => g.category))])

function toolsByCategory(cat) { return AVAILABLE_TOOLS.filter(t => t.category === cat) }
function guardrailsByCategory(cat) { return AVAILABLE_GUARDRAILS.filter(g => g.category === cat) }

function riskBadge(risk) {
  return { high: 'badge-error', medium: 'badge-warning', low: 'badge-success' }[risk] || 'badge-neutral'
}

function nextStep() {
  if (currentStep.value < steps.length - 1) currentStep.value++
}

async function deployAgent() {
  deploying.value = true
  await new Promise(r => setTimeout(r, 2000))
  deploying.value = false
  deployed.value = true
  deployedAlias.value = form.value.name.toLowerCase().replace(/\s+/g, '-') + '-v1'
  setTimeout(() => router.push('/dashboard'), 3000)
}
</script>
