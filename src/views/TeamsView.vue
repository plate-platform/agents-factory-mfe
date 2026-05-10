<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Teams</h1>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage teams that own agents and share cost quotas</p>
      </div>
      <button @click="openPanel()" class="btn btn-primary text-sm flex-shrink-0">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
        New Team
      </button>
    </div>

    <!-- Error alert -->
    <div v-if="error" class="alert alert-error mb-6">
      <svg class="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
      <p class="text-sm text-red-700 dark:text-red-300">{{ error }}</p>
    </div>

    <!-- Loading skeletons -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="i in 6" :key="i" class="card space-y-4">
        <div class="skeleton h-6 w-40 rounded"></div>
        <div class="skeleton h-5 w-24 rounded-full"></div>
        <div class="flex gap-3">
          <div class="skeleton h-4 w-20 rounded"></div>
          <div class="skeleton h-4 w-24 rounded"></div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="!teams.length" class="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
      <div class="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mx-auto mb-4">
        <svg class="w-7 h-7 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
      </div>
      <p class="text-slate-600 dark:text-slate-400 font-medium mb-1">No teams yet</p>
      <p class="text-slate-400 dark:text-slate-500 text-sm mb-5">Create a team to organize your agents</p>
      <button @click="openPanel()" class="btn btn-primary text-sm">Create Team</button>
    </div>

    <!-- Teams grid -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
      <div v-for="team in teams" :key="team.id" class="card group hover:border-indigo-300 dark:hover:border-indigo-700 transition-all">
        <div class="flex items-start justify-between mb-3">
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white leading-tight">{{ team.displayName || team.id }}</h3>
          <button
            @click="deleteTeam(team.id, team.displayName || team.id)"
            class="btn btn-ghost text-sm text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>

        <div class="flex items-center gap-2 mb-4">
          <span class="badge badge-neutral font-mono text-[11px]">{{ team.namespace || team.id }}</span>
        </div>

        <div class="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
          <div class="flex items-center gap-1.5">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            <span>{{ (team.members || []).length }} member{{ (team.members || []).length !== 1 ? 's' : '' }}</span>
          </div>
          <div v-if="team.createdAt" class="flex items-center gap-1.5">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <span>{{ formatDate(team.createdAt) }}</span>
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
      <div v-if="showPanel" class="fixed inset-y-0 right-0 w-96 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-xl z-50 flex flex-col">
        <!-- Panel header -->
        <div class="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-slate-900 dark:text-white">New Team</h2>
          <button @click="closePanel" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <!-- Panel body -->
        <div class="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Team ID (slug) <span class="text-red-400">*</span></label>
            <input v-model="panelForm.id" type="text" class="input" placeholder="e.g. platform-eng" />
            <p class="text-xs text-slate-400 mt-1">Lowercase, alphanumeric, hyphens only.</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Display Name</label>
            <input v-model="panelForm.displayName" type="text" class="input" placeholder="e.g. Platform Engineering" />
          </div>

          <div v-if="panelError" class="alert alert-error">
            <svg class="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01"/></svg>
            <p class="text-sm text-red-700 dark:text-red-300">{{ panelError }}</p>
          </div>
        </div>

        <!-- Panel footer -->
        <div class="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex gap-3">
          <button @click="saveTeam" :disabled="saving" class="btn btn-primary text-sm flex-1 disabled:opacity-50">
            <svg v-if="saving" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
            Save Team
          </button>
          <button @click="closePanel" class="btn btn-secondary text-sm">Cancel</button>
        </div>
      </div>
    </Transition>

    <!-- Panel overlay -->
    <Transition enter-active-class="transition-opacity duration-300" enter-from-class="opacity-0" enter-to-class="opacity-50"
      leave-active-class="transition-opacity duration-200" leave-from-class="opacity-50" leave-to-class="opacity-0">
      <div v-if="showPanel" class="fixed inset-0 bg-black opacity-30 z-40" @click="closePanel"></div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useTeamsApi } from '../composables/useApi.js'

const teamsApi = useTeamsApi()

const teams = ref([])
const loading = ref(true)
const error = ref(null)
const showPanel = ref(false)
const saving = ref(false)
const panelError = ref(null)

const panelForm = ref({ id: '', displayName: '' })

onMounted(() => loadTeams())

async function loadTeams() {
  loading.value = true
  error.value = null
  try {
    const r = await teamsApi.listTeams()
    teams.value = r?.teams || r || []
  } catch (e) {
    error.value = e.message || 'Failed to load teams'
  } finally {
    loading.value = false
  }
}

function openPanel() {
  panelForm.value = { id: '', displayName: '' }
  panelError.value = null
  showPanel.value = true
}

function closePanel() {
  showPanel.value = false
  panelError.value = null
}

async function saveTeam() {
  panelError.value = null
  if (!panelForm.value.id.trim()) {
    panelError.value = 'Team ID is required.'
    return
  }
  saving.value = true
  try {
    await teamsApi.createTeam({
      id: panelForm.value.id.trim(),
      displayName: panelForm.value.displayName.trim() || panelForm.value.id.trim(),
    })
    closePanel()
    await loadTeams()
  } catch (e) {
    panelError.value = e.message || 'Failed to create team'
  } finally {
    saving.value = false
  }
}

async function deleteTeam(id, name) {
  if (!confirm(`Delete team "${name}"?\n\nThis will not delete the Kubernetes namespace automatically.`)) return
  try {
    await teamsApi.deleteTeam(id)
    teams.value = teams.value.filter(t => t.id !== id)
  } catch (e) {
    error.value = e.message || 'Failed to delete team'
  }
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}
</script>
