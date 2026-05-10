<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Providers</h1>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Providers are the runtimes where your agents live — kagent clusters, AWS Bedrock, GCP Vertex, or Azure AI.
        </p>
      </div>
      <button @click="openPanel()" class="btn btn-primary text-sm flex-shrink-0">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
        Register Provider
      </button>
    </div>

    <!-- Error alert -->
    <div v-if="error" class="alert alert-error mb-6 mt-4">
      <svg class="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
      <p class="text-sm text-red-700 dark:text-red-300">{{ error }}</p>
    </div>

    <!-- Loading skeleton -->
    <div v-if="loading" class="mt-6 card p-0 overflow-hidden">
      <div v-for="i in 4" :key="i" class="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-4">
        <div class="skeleton h-5 w-40 rounded"></div>
        <div class="skeleton h-5 w-24 rounded-full ml-4"></div>
        <div class="skeleton h-4 flex-1 rounded ml-4"></div>
        <div class="skeleton h-8 w-16 rounded-lg ml-auto"></div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="!providers.length" class="mt-6 text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
      <div class="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mx-auto mb-4">
        <svg class="w-7 h-7 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" /></svg>
      </div>
      <p class="text-slate-600 dark:text-slate-400 font-medium mb-1">No providers registered</p>
      <p class="text-slate-400 dark:text-slate-500 text-sm mb-5">Register a runtime to start deploying agents</p>
      <button @click="openPanel()" class="btn btn-primary text-sm">Register Provider</button>
    </div>

    <!-- Providers table -->
    <div v-else class="mt-6 card p-0 overflow-hidden">
      <!-- Table header -->
      <div class="hidden md:grid grid-cols-12 px-6 py-2 border-b border-slate-200 dark:border-slate-800 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        <div class="col-span-3">Display Name</div>
        <div class="col-span-2">Type</div>
        <div class="col-span-1 text-center">Status</div>
        <div class="col-span-3">Git Repo</div>
        <div class="col-span-3 text-right">Actions</div>
      </div>

      <div class="divide-y divide-slate-100 dark:divide-slate-800">
        <div v-for="p in providers" :key="p.id" class="px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
          <div class="grid grid-cols-12 items-center gap-3">
            <div class="col-span-12 md:col-span-3">
              <p class="font-medium text-slate-900 dark:text-white text-sm">{{ p.displayName || p.id }}</p>
              <p class="text-xs text-slate-400 font-mono mt-0.5">{{ p.id }}</p>
            </div>
            <div class="col-span-6 md:col-span-2">
              <span :class="['badge text-[10px]', typeBadge(p.type)]">{{ p.type }}</span>
            </div>
            <div class="col-span-6 md:col-span-1 flex items-center gap-1.5 md:justify-center">
              <span :class="['w-2 h-2 rounded-full', p.status === 'connected' ? 'bg-emerald-500' : p.status === 'error' ? 'bg-red-500' : 'bg-slate-400']"></span>
              <span :class="['text-xs hidden lg:block', p.status === 'connected' ? 'text-emerald-600 dark:text-emerald-400' : p.status === 'error' ? 'text-red-600 dark:text-red-400' : 'text-slate-400']">{{ p.status || 'unknown' }}</span>
            </div>
            <div class="col-span-9 md:col-span-3">
              <a v-if="p.git?.repoUrl" :href="p.git.repoUrl" target="_blank" class="text-xs text-indigo-600 dark:text-indigo-400 hover:underline truncate block max-w-xs font-mono">{{ p.git.repoUrl }}</a>
              <span v-else class="text-xs text-slate-400 italic">—</span>
            </div>
            <div class="col-span-12 md:col-span-3 flex items-center gap-2 justify-end flex-wrap">
              <!-- Test result inline badge -->
              <span v-if="testResults.has(p.id)" :class="['badge text-[10px]', testResults.get(p.id).ok ? 'badge-success' : 'badge-error']">
                {{ testResults.get(p.id).ok ? 'connected' : testResults.get(p.id).message || 'failed' }}
              </span>
              <button @click="testProvider(p.id)" :disabled="testLoading.has(p.id)" class="btn btn-secondary text-xs px-2 py-1.5 disabled:opacity-50">
                <svg v-if="testLoading.has(p.id)" class="animate-spin w-3 h-3" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
                <svg v-else class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                Test
              </button>
              <button @click="openPanel(p)" class="btn btn-ghost text-xs px-2 py-1.5">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                Edit
              </button>
              <button @click="deleteProvider(p.id, p.displayName || p.id)" class="btn btn-ghost text-xs px-2 py-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Slide-in panel -->
    <Transition
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="opacity-0 translate-x-8"
      enter-to-class="opacity-100 translate-x-0"
      leave-active-class="transition-all duration-200 ease-in"
      leave-from-class="opacity-100 translate-x-0"
      leave-to-class="opacity-0 translate-x-8"
    >
      <div v-if="showPanel" class="fixed inset-y-0 right-0 w-[28rem] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-xl z-50 flex flex-col">
        <div class="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-slate-900 dark:text-white">{{ editingId ? 'Edit Provider' : 'Register Provider' }}</h2>
          <button @click="closePanel" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <!-- Core fields -->
          <div class="grid grid-cols-2 gap-4">
            <div class="col-span-2">
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Provider ID (slug) <span class="text-red-400">*</span></label>
              <input v-model="pf.id" type="text" class="input text-sm" :disabled="!!editingId" placeholder="e.g. prod-kagent" />
            </div>
            <div class="col-span-2">
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Display Name</label>
              <input v-model="pf.displayName" type="text" class="input text-sm" placeholder="e.g. Production Cluster" />
            </div>
            <div class="col-span-2">
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Type</label>
              <select v-model="pf.type" class="input text-sm">
                <option value="kagent">kagent</option>
                <option value="aws-bedrock">AWS Bedrock</option>
                <option value="gcp-vertex">GCP Vertex AI</option>
                <option value="azure-ai">Azure AI</option>
              </select>
            </div>
          </div>

          <!-- Conditional connection fields -->
          <div class="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Connection</p>
            <!-- kagent -->
            <template v-if="pf.type === 'kagent'">
              <div>
                <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">KubeConfig Secret Ref</label>
                <input v-model="pf.connection.kubeConfigSecretRef" type="text" class="input text-sm font-mono" placeholder="e.g. kubeconfig-prod" />
              </div>
            </template>
            <!-- aws-bedrock -->
            <template v-else-if="pf.type === 'aws-bedrock'">
              <div>
                <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Region</label>
                <input v-model="pf.connection.region" type="text" class="input text-sm" placeholder="e.g. us-east-1" />
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Crossplane XRD</label>
                <input v-model="pf.connection.crossplaneXRD" type="text" class="input text-sm font-mono" placeholder="e.g. xbedrockagents.platform.io" />
              </div>
            </template>
            <!-- gcp-vertex -->
            <template v-else-if="pf.type === 'gcp-vertex'">
              <div>
                <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Project</label>
                <input v-model="pf.connection.project" type="text" class="input text-sm" placeholder="e.g. my-gcp-project" />
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Location</label>
                <input v-model="pf.connection.location" type="text" class="input text-sm" placeholder="e.g. us-central1" />
              </div>
            </template>
            <!-- azure-ai -->
            <template v-else-if="pf.type === 'azure-ai'">
              <div>
                <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Subscription ID</label>
                <input v-model="pf.connection.subscriptionId" type="text" class="input text-sm font-mono" placeholder="e.g. 00000000-0000-0000-0000-000000000000" />
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Resource Group</label>
                <input v-model="pf.connection.resourceGroup" type="text" class="input text-sm" placeholder="e.g. my-rg" />
              </div>
            </template>
          </div>

          <!-- Git section -->
          <div class="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Git (optional)</p>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Repo URL</label>
              <input v-model="pf.git.repoUrl" type="text" class="input text-sm font-mono" placeholder="https://github.com/org/repo" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Branch</label>
                <input v-model="pf.git.branch" type="text" class="input text-sm" placeholder="main" />
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">kagent Base Path</label>
                <input v-model="pf.git.kagentBasePath" type="text" class="input text-sm font-mono" placeholder="agents/" />
              </div>
            </div>
          </div>

          <!-- ArgoCD section -->
          <div class="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">ArgoCD (optional)</p>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">App Name Template</label>
              <input v-model="pf.argocd.appNameTemplate" type="text" class="input text-sm font-mono" placeholder="e.g. agent-{{.AgentID}}" />
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">ArgoCD Project</label>
              <input v-model="pf.argocd.project" type="text" class="input text-sm" placeholder="e.g. default" />
            </div>
          </div>

          <div v-if="panelError" class="alert alert-error">
            <svg class="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01"/></svg>
            <p class="text-sm text-red-700 dark:text-red-300">{{ panelError }}</p>
          </div>
        </div>

        <div class="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex gap-3">
          <button @click="saveProvider" :disabled="saving" class="btn btn-primary text-sm flex-1 disabled:opacity-50">
            <svg v-if="saving" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
            {{ editingId ? 'Update' : 'Register' }}
          </button>
          <button @click="closePanel" class="btn btn-secondary text-sm">Cancel</button>
        </div>
      </div>
    </Transition>

    <!-- Overlay -->
    <Transition enter-active-class="transition-opacity duration-300" enter-from-class="opacity-0" enter-to-class="opacity-30"
      leave-active-class="transition-opacity duration-200" leave-from-class="opacity-30" leave-to-class="opacity-0">
      <div v-if="showPanel" class="fixed inset-0 bg-black z-40" @click="closePanel"></div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useProvidersApi } from '../composables/useApi.js'

const providersApi = useProvidersApi()

const providers = ref([])
const loading = ref(true)
const error = ref(null)
const showPanel = ref(false)
const saving = ref(false)
const editingId = ref(null)
const panelError = ref(null)
const testLoading = reactive(new Set())
const testResults = reactive(new Map())

function blankForm() {
  return {
    id: '',
    displayName: '',
    type: 'kagent',
    connection: { kubeConfigSecretRef: '', region: '', crossplaneXRD: '', project: '', location: '', subscriptionId: '', resourceGroup: '' },
    git: { repoUrl: '', branch: 'main', kagentBasePath: '' },
    argocd: { appNameTemplate: '', project: 'default' },
  }
}

const pf = ref(blankForm())

onMounted(() => loadProviders())

async function loadProviders() {
  loading.value = true
  error.value = null
  try {
    const r = await providersApi.listProviders()
    providers.value = r?.providers || r || []
  } catch (e) {
    error.value = e.message || 'Failed to load providers'
  } finally {
    loading.value = false
  }
}

function openPanel(provider = null) {
  panelError.value = null
  if (provider) {
    editingId.value = provider.id
    pf.value = {
      id: provider.id,
      displayName: provider.displayName || '',
      type: provider.type || 'kagent',
      connection: { ...blankForm().connection, ...(provider.connection || {}) },
      git: { ...blankForm().git, ...(provider.git || {}) },
      argocd: { ...blankForm().argocd, ...(provider.argocd || {}) },
    }
  } else {
    editingId.value = null
    pf.value = blankForm()
  }
  showPanel.value = true
}

function closePanel() {
  showPanel.value = false
  editingId.value = null
  panelError.value = null
}

async function saveProvider() {
  panelError.value = null
  if (!pf.value.id.trim()) {
    panelError.value = 'Provider ID is required.'
    return
  }
  saving.value = true
  try {
    const body = {
      id: pf.value.id,
      displayName: pf.value.displayName,
      type: pf.value.type,
      connection: pf.value.connection,
      git: pf.value.git,
      argocd: pf.value.argocd,
    }
    if (editingId.value) {
      await providersApi.updateProvider(editingId.value, body)
    } else {
      await providersApi.createProvider(body)
    }
    closePanel()
    await loadProviders()
  } catch (e) {
    panelError.value = e.message || 'Failed to save provider'
  } finally {
    saving.value = false
  }
}

async function deleteProvider(id, name) {
  if (!confirm(`Delete provider "${name}"?`)) return
  try {
    await providersApi.deleteProvider(id)
    providers.value = providers.value.filter(p => p.id !== id)
    testResults.delete(id)
  } catch (e) {
    error.value = e.message || 'Failed to delete provider'
  }
}

async function testProvider(id) {
  testLoading.add(id)
  testResults.delete(id)
  try {
    await providersApi.testProvider(id)
    testResults.set(id, { ok: true })
  } catch (e) {
    testResults.set(id, { ok: false, message: e.message || 'failed' })
  } finally {
    testLoading.delete(id)
  }
}

function typeBadge(type) {
  return { kagent: 'badge-indigo', 'aws-bedrock': 'badge-warning', 'gcp-vertex': 'badge-info', 'azure-ai': 'badge-purple' }[type] || 'badge-neutral'
}
</script>
