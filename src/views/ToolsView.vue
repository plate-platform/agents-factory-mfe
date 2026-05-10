<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Tool Catalog</h1>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Tools attached to agents. Built-in tools are read-only — register external tools to extend agent capabilities.
        </p>
      </div>
      <button @click="openPanel()" class="btn btn-primary text-sm flex-shrink-0">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
        Register Tool
      </button>
    </div>

    <!-- Error alert -->
    <div v-if="error" class="alert alert-error mb-6">
      <svg class="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
      <p class="text-sm text-red-700 dark:text-red-300">{{ error }}</p>
    </div>

    <!-- Filter bar -->
    <div class="flex flex-wrap items-center gap-3 mb-6">
      <div class="flex items-center gap-1">
        <button
          v-for="tab in typeTabs"
          :key="tab.value"
          @click="typeFilter = tab.value"
          :class="[
            'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
            typeFilter === tab.value
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600'
          ]"
        >{{ tab.label }}</button>
      </div>
      <input v-model="search" type="text" class="input text-sm py-1.5 w-64 ml-auto" placeholder="Search tools…" />
    </div>

    <!-- Loading skeletons -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="i in 6" :key="i" class="card space-y-3">
        <div class="flex items-center gap-3">
          <div class="skeleton w-10 h-10 rounded-xl"></div>
          <div class="flex-1 space-y-2">
            <div class="skeleton h-4 w-32 rounded"></div>
            <div class="skeleton h-3 w-20 rounded"></div>
          </div>
        </div>
        <div class="skeleton h-3 w-full rounded"></div>
        <div class="skeleton h-8 w-full rounded-lg"></div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="!filteredTools.length" class="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
      <div class="text-4xl mb-4">🔌</div>
      <p class="text-slate-600 dark:text-slate-400 font-medium mb-1">No tools found</p>
      <p class="text-slate-400 dark:text-slate-500 text-sm mb-5">Try adjusting filters or register a new tool</p>
      <button @click="openPanel()" class="btn btn-primary text-sm">Register Tool</button>
    </div>

    <!-- Tool grid -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
      <div v-for="tool in filteredTools" :key="tool.id" class="card group flex flex-col gap-3 relative">
        <!-- Lock icon for built-in -->
        <div v-if="tool.builtin" class="absolute top-3 right-3 text-slate-300 dark:text-slate-600">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
        </div>

        <!-- Tool header -->
        <div class="flex items-start gap-3 pr-6">
          <div class="text-2xl">{{ typeIcon(tool.type) }}</div>
          <div class="flex-1 min-w-0">
            <h3 class="font-semibold text-slate-900 dark:text-white text-sm leading-tight">{{ tool.displayName || tool.id }}</h3>
            <p class="text-xs text-slate-400 font-mono mt-0.5">{{ tool.id }}</p>
          </div>
        </div>

        <!-- Badges row -->
        <div class="flex flex-wrap gap-1.5">
          <span :class="['badge text-[10px]', typeBadge(tool.type)]">{{ tool.type }}</span>
          <span v-if="tool.category" class="badge badge-neutral text-[10px]">{{ tool.category }}</span>
          <span :class="['badge text-[10px]', riskBadge(tool.risk)]">{{ tool.risk || 'low' }} risk</span>
          <!-- Health dot -->
          <span class="flex items-center gap-1 badge badge-neutral text-[10px]">
            <span :class="['w-1.5 h-1.5 rounded-full', healthDot(tool.health)]"></span>
            {{ tool.health || 'unknown' }}
          </span>
        </div>

        <!-- URL -->
        <p v-if="tool.url || tool.baseUrl" class="text-xs text-slate-500 dark:text-slate-400 font-mono truncate">{{ tool.url || tool.baseUrl }}</p>

        <!-- Description -->
        <p v-if="tool.description" class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">{{ tool.description }}</p>

        <!-- Actions -->
        <div class="flex items-center gap-2 mt-auto pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            @click="probeTool(tool.id)"
            :disabled="probeLoading.has(tool.id)"
            class="btn btn-secondary text-xs px-2.5 py-1.5 disabled:opacity-50 flex items-center gap-1"
          >
            <svg v-if="probeLoading.has(tool.id)" class="animate-spin w-3 h-3" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
            <svg v-else class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            Probe
          </button>
          <button
            @click="openPanel(tool)"
            :disabled="tool.builtin"
            :class="['btn btn-ghost text-xs px-2.5 py-1.5', tool.builtin ? 'opacity-30 cursor-not-allowed' : '']"
          >Edit</button>
          <button
            @click="deleteTool(tool.id, tool.displayName || tool.id)"
            :disabled="tool.builtin"
            :class="['btn btn-ghost text-xs px-2.5 py-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 ml-auto', tool.builtin ? 'opacity-30 cursor-not-allowed' : '']"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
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
          <h2 class="text-lg font-semibold text-slate-900 dark:text-white">{{ editingId ? 'Edit Tool' : 'Register Tool' }}</h2>
          <button @click="closePanel" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="col-span-2">
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Tool ID <span class="text-red-400">*</span></label>
              <input v-model="tf.id" type="text" class="input text-sm font-mono" :disabled="!!editingId" placeholder="e.g. query-db" />
            </div>
            <div class="col-span-2">
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Display Name</label>
              <input v-model="tf.displayName" type="text" class="input text-sm" placeholder="e.g. Query Database" />
            </div>
            <div class="col-span-2">
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Description</label>
              <textarea v-model="tf.description" class="input text-sm resize-none" rows="2" placeholder="What does this tool do?"></textarea>
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Type</label>
              <select v-model="tf.type" class="input text-sm">
                <option value="mcp-server">mcp-server</option>
                <option value="rest-api">rest-api</option>
                <option value="built-in">built-in</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Category</label>
              <input v-model="tf.category" type="text" class="input text-sm" placeholder="e.g. Database" />
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Risk</label>
              <select v-model="tf.risk" class="input text-sm">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <!-- MCP Server fields -->
          <div v-if="tf.type === 'mcp-server'" class="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">MCP Server</p>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">URL</label>
              <input v-model="tf.url" type="text" class="input text-sm font-mono" placeholder="http://localhost:8092/sse" />
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Transport</label>
              <select v-model="tf.transport" class="input text-sm">
                <option value="sse">SSE</option>
              </select>
            </div>
          </div>

          <!-- REST API fields -->
          <div v-else-if="tf.type === 'rest-api'" class="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">REST API</p>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Base URL</label>
              <input v-model="tf.baseUrl" type="text" class="input text-sm font-mono" placeholder="https://api.example.com" />
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Auth Type</label>
              <select v-model="tf.authType" class="input text-sm">
                <option value="bearer">Bearer Token</option>
                <option value="apikey">API Key</option>
                <option value="none">None</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Secret Ref</label>
              <input v-model="tf.secretRef" type="text" class="input text-sm font-mono" placeholder="e.g. api-key-secret" />
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">OpenAPI URL</label>
              <input v-model="tf.openApiUrl" type="text" class="input text-sm font-mono" placeholder="https://api.example.com/openapi.json" />
            </div>
          </div>

          <!-- Built-in fields -->
          <div v-else-if="tf.type === 'built-in'" class="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Built-in Handler</p>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Handler</label>
              <select v-model="tf.handler" class="input text-sm">
                <option value="web-search">web-search</option>
                <option value="code-interpreter">code-interpreter</option>
                <option value="file-read">file-read</option>
              </select>
            </div>
          </div>

          <div v-if="panelError" class="alert alert-error">
            <svg class="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01"/></svg>
            <p class="text-sm text-red-700 dark:text-red-300">{{ panelError }}</p>
          </div>
        </div>

        <div class="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex gap-3">
          <button @click="saveTool" :disabled="saving" class="btn btn-primary text-sm flex-1 disabled:opacity-50">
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
import { ref, computed, reactive, onMounted } from 'vue'
import { useToolsApi } from '../composables/useApi.js'

const toolsApi = useToolsApi()

const tools = ref([])
const loading = ref(true)
const error = ref(null)
const showPanel = ref(false)
const saving = ref(false)
const editingId = ref(null)
const panelError = ref(null)
const typeFilter = ref('all')
const search = ref('')
const probeLoading = reactive(new Set())

const typeTabs = [
  { value: 'all', label: 'All' },
  { value: 'mcp-server', label: 'MCP Server' },
  { value: 'rest-api', label: 'REST API' },
  { value: 'built-in', label: 'Built-in' },
]

function blankForm() {
  return {
    id: '', displayName: '', description: '', type: 'mcp-server', category: '', risk: 'low',
    url: '', transport: 'sse',
    baseUrl: '', authType: 'bearer', secretRef: '', openApiUrl: '',
    handler: 'web-search',
  }
}

const tf = ref(blankForm())

const filteredTools = computed(() => {
  return tools.value.filter(t => {
    if (typeFilter.value !== 'all' && t.type !== typeFilter.value) return false
    if (search.value) {
      const q = search.value.toLowerCase()
      return (t.displayName || t.id || '').toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q)
    }
    return true
  })
})

onMounted(() => loadTools())

async function loadTools() {
  loading.value = true
  error.value = null
  try {
    const r = await toolsApi.listTools()
    tools.value = r?.tools || r || []
  } catch (e) {
    error.value = e.message || 'Failed to load tools'
  } finally {
    loading.value = false
  }
}

function openPanel(tool = null) {
  panelError.value = null
  if (tool) {
    editingId.value = tool.id
    tf.value = { ...blankForm(), ...tool }
  } else {
    editingId.value = null
    tf.value = blankForm()
  }
  showPanel.value = true
}

function closePanel() {
  showPanel.value = false
  editingId.value = null
  panelError.value = null
}

async function saveTool() {
  panelError.value = null
  if (!tf.value.id.trim()) {
    panelError.value = 'Tool ID is required.'
    return
  }
  saving.value = true
  try {
    if (editingId.value) {
      const updated = await toolsApi.updateTool(editingId.value, tf.value)
      const idx = tools.value.findIndex(t => t.id === editingId.value)
      if (idx !== -1) tools.value[idx] = updated || { ...tools.value[idx], ...tf.value }
    } else {
      const created = await toolsApi.createTool(tf.value)
      tools.value = [...tools.value, created || tf.value]
    }
    closePanel()
  } catch (e) {
    panelError.value = e.message || 'Failed to save tool'
  } finally {
    saving.value = false
  }
}

async function deleteTool(id, name) {
  if (!confirm(`Delete tool "${name}"?`)) return
  try {
    await toolsApi.deleteTool(id)
    tools.value = tools.value.filter(t => t.id !== id)
  } catch (e) {
    error.value = e.message || 'Failed to delete tool'
  }
}

async function probeTool(id) {
  probeLoading.add(id)
  try {
    const result = await toolsApi.probeTool(id)
    const idx = tools.value.findIndex(t => t.id === id)
    if (idx !== -1) {
      tools.value[idx] = { ...tools.value[idx], health: result?.health || 'healthy' }
    }
  } catch {
    const idx = tools.value.findIndex(t => t.id === id)
    if (idx !== -1) {
      tools.value[idx] = { ...tools.value[idx], health: 'unhealthy' }
    }
  } finally {
    probeLoading.delete(id)
  }
}

function typeIcon(type) {
  return { 'mcp-server': '🔌', 'rest-api': '🌐', 'built-in': '⚡' }[type] || '🔧'
}

function typeBadge(type) {
  return { 'mcp-server': 'badge-indigo', 'rest-api': 'badge-info', 'built-in': 'badge-neutral' }[type] || 'badge-neutral'
}

function riskBadge(risk) {
  return { high: 'badge-error', medium: 'badge-warning', low: 'badge-success' }[risk] || 'badge-neutral'
}

function healthDot(health) {
  return { healthy: 'bg-emerald-500', unhealthy: 'bg-red-500' }[health] || 'bg-slate-400'
}
</script>
