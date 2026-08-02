<template>
  <div class="page-container">

    <!-- Loading state -->
    <div v-if="loading" class="space-y-6 animate-pulse">
      <div class="flex items-center gap-3 mb-6">
        <div class="skeleton h-4 w-20 rounded"></div>
        <div class="skeleton h-4 w-4 rounded"></div>
        <div class="skeleton h-4 w-32 rounded"></div>
      </div>
      <div class="skeleton h-10 w-64 rounded-xl"></div>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div v-for="i in 4" :key="i" class="skeleton h-28 rounded-xl"></div>
      </div>
    </div>

    <template v-else-if="agent">
      <!-- Breadcrumb -->
      <div class="flex items-center gap-2 mb-6">
        <RouterLink to="/dashboard" class="text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 flex items-center gap-1">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
          Agents
        </RouterLink>
        <span class="text-slate-300 dark:text-slate-600">/</span>
        <span class="text-sm font-medium text-slate-700 dark:text-slate-300">{{ agent.displayName || agent.id }}</span>
      </div>

      <!-- Header row -->
      <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div class="flex items-center gap-4">
          <div :class="['w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0', avatarGradient(agent.id)]">
            {{ initials(agent.displayName || agent.id) }}
          </div>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h1 class="text-2xl font-bold text-slate-900 dark:text-white">{{ agent.displayName || agent.id }}</h1>
              <span :class="['badge', statusBadgeClass(agent.status)]">{{ agent.status }}</span>
              <span :class="['badge', envBadge(agent.environment)]">{{ agent.environment }}</span>
            </div>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-mono">{{ agent.id }}</p>
          </div>
        </div>

        <!-- Action row -->
        <div class="flex items-center gap-2 flex-wrap flex-shrink-0">
          <button
            v-if="agent.status !== 'active'"
            @click="activate"
            :disabled="actionLoading.has('activate')"
            class="btn btn-primary text-sm disabled:opacity-50"
          >
            <svg v-if="actionLoading.has('activate')" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
            Activate
          </button>
          <button
            v-if="agent.status === 'active'"
            @click="deactivate"
            :disabled="actionLoading.has('deactivate')"
            class="btn btn-secondary text-sm disabled:opacity-50"
          >
            <svg v-if="actionLoading.has('deactivate')" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
            Deactivate
          </button>
          <button
            @click="promoteAgent"
            :disabled="actionLoading.has('promote')"
            class="btn btn-secondary text-sm disabled:opacity-50"
          >
            <svg v-if="actionLoading.has('promote')" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
            Promote
          </button>
          <button
            @click="deleteAgent"
            :disabled="actionLoading.has('delete')"
            class="btn btn-danger text-sm disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>

      <!-- Action alerts -->
      <div v-if="actionError" class="alert alert-error mb-4">
        <svg class="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
        <p class="text-sm text-red-700 dark:text-red-300">{{ actionError }}</p>
      </div>
      <div v-if="actionSuccess" class="alert alert-success mb-4">
        <svg class="w-5 h-5 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
        <p class="text-sm text-emerald-700 dark:text-emerald-300">{{ actionSuccess }}</p>
      </div>

      <!-- Stat cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
        <div class="stat-card text-indigo-600 dark:text-indigo-400">
          <div class="stat-label">Invocations</div>
          <div class="stat-value tabular-nums">{{ (agent.metrics?.invocationCount || 0).toLocaleString() }}</div>
        </div>
        <div class="stat-card text-emerald-600 dark:text-emerald-400">
          <div class="stat-label">Avg Latency</div>
          <div class="stat-value tabular-nums">{{ agent.metrics?.avgLatencyMs ? agent.metrics.avgLatencyMs + 'ms' : '—' }}</div>
        </div>
        <div class="stat-card" :class="costColor">
          <div class="stat-label">Cost MTD</div>
          <div class="stat-value tabular-nums">${{ (agent.metrics?.costMtd || 0).toFixed(2) }}</div>
          <div v-if="agent.guardrails?.costCapUsd" class="text-xs text-slate-400 mt-1">of ${{ agent.guardrails.costCapUsd }} cap</div>
          <div v-if="agent.guardrails?.costCapUsd" class="mt-2 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div :style="{ width: costPctVal + '%' }" :class="['h-full rounded-full', costBarColorVal]"></div>
          </div>
        </div>
        <div class="stat-card" :class="(agent.metrics?.errorRate || 0) > 1 ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'">
          <div class="stat-label">Error Rate</div>
          <div class="stat-value tabular-nums">{{ (agent.metrics?.errorRate || 0).toFixed(1) }}%</div>
        </div>
      </div>

      <!-- Tab bar -->
      <div class="flex gap-1 mb-6 border-b border-slate-200 dark:border-slate-800">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          @click="activeTab = tab.value"
          :class="[
            'px-4 py-2.5 text-sm font-medium transition-all duration-150 -mb-px border-b-2',
            activeTab === tab.value
              ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          ]"
        >{{ tab.label }}</button>
      </div>

      <!-- Config tab -->
      <div v-if="activeTab === 'config'" class="space-y-6 animate-fade-in">
        <!-- System prompt -->
        <div class="card space-y-3">
          <h3 class="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">System Prompt</h3>
          <pre class="text-xs font-mono text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4 overflow-x-auto whitespace-pre-wrap leading-relaxed">{{ agent.systemPrompt || '(none)' }}</pre>
        </div>

        <!-- Model -->
        <div class="card space-y-3">
          <h3 class="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Model</h3>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <p class="text-xs text-slate-400 mb-1">Provider</p>
              <span class="badge badge-indigo">{{ agent.providerRef || '—' }}</span>
            </div>
            <div>
              <p class="text-xs text-slate-400 mb-1">Model ID</p>
              <span class="font-mono text-slate-700 dark:text-slate-300">{{ agent.model?.id || '—' }}</span>
            </div>
            <div>
              <p class="text-xs text-slate-400 mb-1">Temperature</p>
              <span class="font-semibold text-slate-700 dark:text-slate-300">{{ agent.model?.temperature ?? '—' }}</span>
            </div>
            <div>
              <p class="text-xs text-slate-400 mb-1">Max Tokens</p>
              <span class="font-semibold text-slate-700 dark:text-slate-300">{{ agent.model?.maxTokens ?? '—' }}</span>
            </div>
          </div>
        </div>

        <!-- Tools -->
        <div class="card space-y-3">
          <h3 class="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Tools ({{ (agent.toolRefs || []).length }})</h3>
          <div class="flex flex-wrap gap-2">
            <span v-for="ref in (agent.toolRefs || [])" :key="ref" class="badge badge-info text-[11px]">{{ ref }}</span>
            <span v-if="!(agent.toolRefs || []).length" class="text-sm text-slate-400 italic">No tools attached</span>
          </div>
        </div>

        <!-- Guardrails -->
        <div class="card space-y-3">
          <h3 class="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Guardrails</h3>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <p class="text-xs text-slate-400 mb-1">PII Filter</p>
              <span :class="['badge', agent.guardrails?.piiFilter ? 'badge-success' : 'badge-neutral']">{{ agent.guardrails?.piiFilter ? 'Yes' : 'No' }}</span>
            </div>
            <div>
              <p class="text-xs text-slate-400 mb-1">Max Steps</p>
              <span class="font-semibold text-slate-700 dark:text-slate-300">{{ agent.guardrails?.maxSteps ?? '—' }}</span>
            </div>
            <div>
              <p class="text-xs text-slate-400 mb-1">Cost Cap (USD)</p>
              <span class="font-semibold text-slate-700 dark:text-slate-300">{{ agent.guardrails?.costCapUsd ? '$' + agent.guardrails.costCapUsd : '—' }}</span>
            </div>
            <div>
              <p class="text-xs text-slate-400 mb-1">Read-Only</p>
              <span :class="['badge', agent.guardrails?.readOnlyMode ? 'badge-warning' : 'badge-neutral']">{{ agent.guardrails?.readOnlyMode ? 'Yes' : 'No' }}</span>
            </div>
          </div>
        </div>

        <!-- Provider -->
        <div class="card space-y-3">
          <h3 class="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Provider & Environment</h3>
          <div class="flex items-center gap-3">
            <span class="badge badge-indigo">{{ agent.providerRef || '—' }}</span>
            <span :class="['badge', envBadge(agent.environment)]">{{ agent.environment }}</span>
          </div>
        </div>
      </div>

      <!-- Playground tab -->
      <div v-if="activeTab === 'playground'" class="animate-fade-in">
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col" style="height: 560px;">

          <!-- Toolbar -->
          <div class="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 rounded-full" :class="agent.status === 'active' ? 'bg-emerald-500' : 'bg-slate-400'"></div>
              <span class="text-xs font-medium text-slate-600 dark:text-slate-400">{{ agent.name || agent.id }}</span>
              <span class="badge badge-indigo text-[10px]">{{ agent.model?.id || 'unknown model' }}</span>
            </div>
            <button v-if="playgroundMessages.length" @click="clearPlayground" class="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              Clear
            </button>
          </div>

          <!-- Not active warning -->
          <div v-if="agent.status !== 'active'" class="flex-1 flex items-center justify-center p-8">
            <div class="text-center">
              <div class="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center mx-auto mb-3">
                <svg class="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
              </div>
              <p class="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Agent is not active</p>
              <p class="text-xs text-slate-400 mb-4">Activate this agent before sending prompts</p>
              <button @click="activate" :disabled="actionLoading.has('activate')" class="btn btn-primary text-sm">Activate Agent</button>
            </div>
          </div>

          <!-- Message thread -->
          <div v-else ref="playgroundScrollRef" class="flex-1 overflow-y-auto p-4 space-y-4">
            <!-- Empty state -->
            <div v-if="!playgroundMessages.length" class="h-full flex flex-col items-center justify-center text-center gap-3 py-8">
              <div class="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
                <svg class="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              </div>
              <div>
                <p class="text-sm font-medium text-slate-700 dark:text-slate-300">Send a prompt to test this agent</p>
                <p class="text-xs text-slate-400 mt-1">Responses are simulated — runs are recorded in the Runs tab</p>
              </div>
              <!-- Starter prompts -->
              <div class="flex flex-wrap gap-2 justify-center mt-2">
                <button
                  v-for="starter in starterPrompts"
                  :key="starter"
                  @click="playgroundInput = starter; sendPlaygroundMessage()"
                  class="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >{{ starter }}</button>
              </div>
            </div>

            <!-- Messages -->
            <div v-for="msg in playgroundMessages" :key="msg.id" :class="['flex gap-3', msg.role === 'user' ? 'justify-end' : 'justify-start']">
              <!-- Assistant / error avatar -->
              <div v-if="msg.role !== 'user'" :class="['w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5', msg.role === 'error' ? 'bg-red-100 dark:bg-red-500/20' : 'bg-indigo-100 dark:bg-indigo-500/20']">
                <svg v-if="msg.role === 'error'" class="w-3.5 h-3.5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01"/></svg>
                <svg v-else class="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2"/></svg>
              </div>

              <div :class="['max-w-[75%] space-y-1.5', msg.role === 'user' ? 'items-end' : 'items-start', 'flex flex-col']">
                <!-- Bubble -->
                <div :class="[
                  'px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap',
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-sm'
                    : msg.role === 'error'
                      ? 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-500/30 rounded-bl-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-sm'
                ]">{{ msg.text }}</div>

                <!-- Steps + usage (assistant only) -->
                <div v-if="msg.role === 'assistant' && (msg.steps?.length || msg.usage)" class="space-y-1.5 w-full">
                  <!-- Step pills -->
                  <div v-if="msg.steps?.length" class="flex flex-wrap gap-1">
                    <span v-for="(step, i) in msg.steps" :key="i"
                      :class="['inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium',
                        step.type === 'tool_call' ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' :
                        step.type === 'response' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                        'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400']">
                      <svg v-if="step.type === 'tool_call'" class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><circle cx="12" cy="12" r="3"/></svg>
                      {{ step.type === 'tool_call' ? (step.toolName || step.toolId) : step.type }}
                      <span v-if="step.latencyMs" class="opacity-60">{{ step.latencyMs }}ms</span>
                    </span>
                  </div>
                  <!-- Usage row -->
                  <div v-if="msg.usage" class="flex items-center gap-3 text-[10px] text-slate-400 dark:text-slate-500">
                    <span>{{ msg.usage.inputTokens }}↑ {{ msg.usage.outputTokens }}↓ tokens</span>
                    <span>${{ msg.usage.costUsd?.toFixed(6) }}</span>
                    <span>{{ msg.usage.latencyMs }}ms</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Thinking indicator -->
            <div v-if="playgroundSending" class="flex gap-3 justify-start">
              <div class="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg class="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
              </div>
              <div class="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-bl-sm px-4 py-2.5">
                <div class="flex gap-1 items-center h-4">
                  <span class="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style="animation-delay:0ms"></span>
                  <span class="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style="animation-delay:150ms"></span>
                  <span class="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style="animation-delay:300ms"></span>
                </div>
              </div>
            </div>
          </div>

          <!-- Input bar -->
          <div v-if="agent.status === 'active'" class="flex-shrink-0 border-t border-slate-200 dark:border-slate-800 p-3">
            <div class="flex items-end gap-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 focus-within:border-indigo-400 dark:focus-within:border-indigo-500 transition-colors">
              <textarea
                ref="playgroundInputRef"
                v-model="playgroundInput"
                @keydown.enter.exact.prevent="sendPlaygroundMessage"
                placeholder="Send a message to this agent…"
                rows="1"
                class="flex-1 resize-none bg-transparent text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 outline-none leading-relaxed"
                style="max-height: 120px; field-sizing: content;"
              ></textarea>
              <button
                @click="sendPlaygroundMessage"
                :disabled="!playgroundInput.trim() || playgroundSending"
                class="w-7 h-7 rounded-lg bg-indigo-600 disabled:bg-slate-300 dark:disabled:bg-slate-700 flex items-center justify-center flex-shrink-0 transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed mb-0.5"
              >
                <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>
            </div>
            <p class="text-[10px] text-slate-400 mt-1.5 px-1">Enter to send · Shift+Enter for newline</p>
          </div>
        </div>
      </div>

      <!-- Runs tab -->
      <div v-if="activeTab === 'runs'" class="animate-fade-in">
        <div v-if="runsLoading" class="space-y-3">
          <div v-for="i in 4" :key="i" class="skeleton h-12 rounded-lg"></div>
        </div>
        <div v-else-if="!runs.length" class="text-center py-12 text-slate-400">
          <svg class="w-10 h-10 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
          <p class="text-sm">No runs yet</p>
        </div>
        <div v-else class="card p-0 overflow-hidden">
          <div class="hidden md:grid grid-cols-12 px-6 py-2 border-b border-slate-200 dark:border-slate-800 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <div class="col-span-2">Run ID</div>
            <div class="col-span-1 text-center">Status</div>
            <div class="col-span-4">Prompt</div>
            <div class="col-span-1 text-right">Cost</div>
            <div class="col-span-2 text-right">Latency</div>
            <div class="col-span-2 text-right">Started</div>
          </div>
          <div class="divide-y divide-slate-100 dark:divide-slate-800">
            <div v-for="run in runs" :key="run.id">
              <div
                class="grid grid-cols-12 items-center px-6 py-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors gap-2"
                @click="expandedRun = expandedRun === run.id ? null : run.id"
              >
                <div class="col-span-2 font-mono text-xs text-slate-500 dark:text-slate-400 truncate">{{ run.id?.slice(0, 12) }}…</div>
                <div class="col-span-1 text-center">
                  <span :class="['badge text-[10px]', runStatusBadge(run.status)]">{{ run.status }}</span>
                </div>
                <div class="col-span-4 text-xs text-slate-600 dark:text-slate-400 truncate italic">"{{ (run.input?.prompt || run.input || '').slice(0, 60) }}{{ (run.input?.prompt || run.input || '').length > 60 ? '…' : '' }}"</div>
                <div class="col-span-1 text-right text-xs tabular-nums text-slate-600 dark:text-slate-400">${{ (run.usage?.costUsd || 0).toFixed(4) }}</div>
                <div class="col-span-2 text-right text-xs tabular-nums text-slate-600 dark:text-slate-400">{{ run.latencyMs ? run.latencyMs + 'ms' : '—' }}</div>
                <div class="col-span-2 text-right text-xs text-slate-400">{{ run.startedAt ? formatDate(run.startedAt) : '—' }}</div>
              </div>

              <!-- Expanded run detail -->
              <div v-if="expandedRun === run.id" class="px-6 py-4 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 animate-fade-in">
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <!-- Steps timeline -->
                  <div>
                    <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Steps</p>
                    <div class="space-y-2 pl-3 border-l-2 border-indigo-200 dark:border-indigo-800">
                      <div v-for="(step, idx) in (run.steps || [])" :key="idx" class="flex items-start gap-3">
                        <div :class="['w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 -ml-[5px]', stepDot(step.type)]"></div>
                        <div class="flex-1 min-w-0">
                          <div class="flex items-center gap-2 flex-wrap">
                            <span class="text-[10px] font-semibold uppercase tracking-wide" :class="stepLabel(step.type)">{{ step.type || 'step' }}</span>
                            <span v-if="step.tool" class="badge badge-info text-[10px]">{{ step.tool }}</span>
                            <span v-if="step.latencyMs" class="text-[10px] text-slate-400 ml-auto">{{ step.latencyMs }}ms</span>
                          </div>
                          <p class="text-xs text-slate-600 dark:text-slate-400 mt-0.5 truncate">{{ step.outputPreview || step.content || '' }}</p>
                        </div>
                      </div>
                      <p v-if="!(run.steps || []).length" class="text-xs text-slate-400 italic">No step data</p>
                    </div>
                  </div>
                  <!-- Usage breakdown -->
                  <div>
                    <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Usage</p>
                    <div class="space-y-2 text-sm">
                      <div class="flex justify-between">
                        <span class="text-slate-500 dark:text-slate-400">Input tokens</span>
                        <span class="tabular-nums font-medium text-slate-700 dark:text-slate-300">{{ (run.usage?.inputTokens || 0).toLocaleString() }}</span>
                      </div>
                      <div class="flex justify-between">
                        <span class="text-slate-500 dark:text-slate-400">Output tokens</span>
                        <span class="tabular-nums font-medium text-slate-700 dark:text-slate-300">{{ (run.usage?.outputTokens || 0).toLocaleString() }}</span>
                      </div>
                      <div class="flex justify-between">
                        <span class="text-slate-500 dark:text-slate-400">Total cost</span>
                        <span class="tabular-nums font-medium text-slate-700 dark:text-slate-300">${{ (run.usage?.costUsd || 0).toFixed(6) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Extension slot: enterprise tab content (Kovern, etc.) -->
      <ExtensionSlot
        name="agent-detail.tab-content"
        :context="{ agentId, activeTab, namespace: agent?.namespace || 'kagent' }"
      />

      <!-- Evals tab -->
      <div v-if="activeTab === 'evals'" class="animate-fade-in space-y-4">
        <div class="flex items-center justify-between">
          <p class="text-sm text-slate-500 dark:text-slate-400">{{ evals.length }} eval{{ evals.length !== 1 ? 's' : '' }} configured</p>
          <button @click="showEvalForm = !showEvalForm" class="btn btn-primary text-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
            Add Eval
          </button>
        </div>

        <!-- Inline add eval form -->
        <div v-if="showEvalForm" class="card space-y-4 border-indigo-200 dark:border-indigo-700 animate-fade-in">
          <h3 class="text-sm font-semibold text-slate-700 dark:text-slate-300">New Evaluation</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Name <span class="text-red-400">*</span></label>
              <input v-model="evalForm.name" type="text" class="input text-sm" placeholder="e.g. Greeting check" />
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Assertion Type</label>
              <select v-model="evalForm.assertionType" class="input text-sm">
                <option value="contains">contains</option>
                <option value="regex">regex</option>
                <option value="llm-judge">llm-judge</option>
                <option value="json-schema">json-schema</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Input Prompt</label>
            <textarea v-model="evalForm.inputPrompt" class="input text-sm resize-none" rows="3" placeholder="The input to send to the agent…"></textarea>
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">{{ evalForm.assertionType === 'llm-judge' ? 'Rubric' : 'Expected Value / Pattern' }}</label>
            <textarea v-model="evalForm.assertionValue" class="input text-sm resize-none" rows="3" placeholder="Expected output or rubric…"></textarea>
          </div>
          <div v-if="evalFormError" class="alert alert-error">
            <svg class="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01"/></svg>
            <p class="text-sm text-red-700 dark:text-red-300">{{ evalFormError }}</p>
          </div>
          <div class="flex items-center gap-3">
            <button @click="saveEval" :disabled="savingEval" class="btn btn-primary text-sm disabled:opacity-50">
              <svg v-if="savingEval" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
              Save
            </button>
            <button @click="showEvalForm = false; evalFormError = null" class="btn btn-ghost text-sm">Cancel</button>
          </div>
        </div>

        <!-- Evals list -->
        <div v-if="evalsLoading" class="space-y-3">
          <div v-for="i in 3" :key="i" class="skeleton h-16 rounded-xl"></div>
        </div>
        <div v-else-if="!evals.length && !showEvalForm" class="text-center py-12 text-slate-400">
          <svg class="w-10 h-10 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4M7 21l-4-4m0 0l4-4m-4 4h14" /></svg>
          <p class="text-sm">No evaluations defined yet</p>
        </div>
        <div v-else class="space-y-3">
          <div v-for="ev in evals" :key="ev.id" class="card flex items-center justify-between gap-4">
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-medium text-slate-900 dark:text-white text-sm">{{ ev.name }}</span>
                <span class="badge badge-indigo text-[10px]">{{ ev.assertionType }}</span>
                <span v-if="ev.passRate != null" :class="['badge text-[10px]', ev.passRate >= 80 ? 'badge-success' : ev.passRate >= 50 ? 'badge-warning' : 'badge-error']">
                  {{ ev.passRate }}% pass
                </span>
              </div>
              <p v-if="ev.lastRunAt" class="text-xs text-slate-400 mt-0.5">Last run {{ formatDate(ev.lastRunAt) }}</p>
            </div>
            <button @click="removeEval(ev.id)" class="btn btn-ghost text-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 flex-shrink-0">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Governance tab (Kovern) -->
      <div v-if="activeTab === 'governance'" class="animate-fade-in">
        <KovernGovernancePanel :agent-id="agentId" :namespace="agent?.namespace || 'kagent'" />
      </div>
    </template>

    <!-- Not found -->
    <div v-else-if="!loading" class="text-center py-16">
      <p class="text-slate-500 dark:text-slate-400 text-sm">Agent not found.</p>
      <RouterLink to="/dashboard" class="btn btn-primary text-sm mt-4">Back to Dashboard</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, nextTick } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { ExtensionSlot } from '@plate/shell-sdk'
import { useAgentsApi, useRunsApi, useEvalsApi } from '../composables/useApi.js'
import KovernGovernancePanel from '../components/KovernGovernancePanel.vue'

const route = useRoute()
const router = useRouter()
const agentsApi = useAgentsApi()
const runsApi = useRunsApi()
const evalsApi = useEvalsApi()

const agentId = route.params.id

const agent = ref(null)
const loading = ref(true)
const runs = ref([])
const runsLoading = ref(false)
const evals = ref([])
const evalsLoading = ref(false)
const activeTab = ref('config')
const expandedRun = ref(null)
const actionLoading = reactive(new Set())
const actionError = ref(null)
const actionSuccess = ref(null)
const showEvalForm = ref(false)
const savingEval = ref(false)
const evalFormError = ref(null)

const evalForm = ref({
  name: '',
  inputPrompt: '',
  assertionType: 'contains',
  assertionValue: '',
})

// ── Playground ────────────────────────────────────────────────────────────────
const playgroundMessages = ref([])
const playgroundInput = ref('')
const playgroundSending = ref(false)
const playgroundError = ref(null)
const playgroundInputRef = ref(null)
const playgroundScrollRef = ref(null)

async function sendPlaygroundMessage() {
  const prompt = playgroundInput.value.trim()
  if (!prompt || playgroundSending.value) return

  playgroundError.value = null
  playgroundMessages.value.push({ role: 'user', text: prompt, id: Date.now() })
  playgroundInput.value = ''
  playgroundSending.value = true

  try {
    const run = await agentsApi.invokeAgent(agentId, { prompt })
    const responseText = run?.output?.text || run?.body?.output?.text || JSON.stringify(run)
    const usage = run?.usage || run?.body?.usage
    playgroundMessages.value.push({
      role: 'assistant',
      text: responseText,
      usage,
      steps: run?.steps || run?.body?.steps || [],
      id: Date.now() + 1,
    })
  } catch (e) {
    playgroundError.value = e.message || 'Invocation failed'
    playgroundMessages.value.push({ role: 'error', text: playgroundError.value, id: Date.now() + 1 })
  } finally {
    playgroundSending.value = false
    await nextTick()
    playgroundInputRef.value?.focus()
    if (playgroundScrollRef.value) {
      playgroundScrollRef.value.scrollTop = playgroundScrollRef.value.scrollHeight
    }
  }
}

function clearPlayground() {
  playgroundMessages.value = []
  playgroundError.value = null
}

const tabs = [
  { value: 'config', label: 'Config' },
  { value: 'playground', label: 'Playground' },
  { value: 'runs', label: 'Runs' },
  { value: 'evals', label: 'Evals' },
  { value: 'governance', label: 'Governance' },
]

const hasGovernanceExtensions = ref(false)

onMounted(async () => {
  try {
    agent.value = await agentsApi.getAgent(agentId)
  } catch (e) {
    actionError.value = e.message
  } finally {
    loading.value = false
  }
  loadRuns()
  loadEvals()
})

async function loadRuns() {
  runsLoading.value = true
  try {
    const r = await runsApi.listAgentRuns(agentId)
    runs.value = r?.runs || r || []
  } catch {}
  finally { runsLoading.value = false }
}

async function loadEvals() {
  evalsLoading.value = true
  try {
    const r = await evalsApi.listEvals(agentId)
    evals.value = r?.evals || r || []
  } catch {}
  finally { evalsLoading.value = false }
}

function clearAlerts() {
  actionError.value = null
  actionSuccess.value = null
}

async function activate() {
  clearAlerts()
  actionLoading.add('activate')
  try {
    await agentsApi.activateAgent(agentId)
    agent.value = { ...agent.value, status: 'active' }
    actionSuccess.value = 'Agent activated successfully.'
  } catch (e) {
    actionError.value = e.message
  } finally {
    actionLoading.delete('activate')
  }
}

async function deactivate() {
  clearAlerts()
  actionLoading.add('deactivate')
  try {
    await agentsApi.deactivateAgent(agentId)
    agent.value = { ...agent.value, status: 'inactive' }
    actionSuccess.value = 'Agent deactivated.'
  } catch (e) {
    actionError.value = e.message
  } finally {
    actionLoading.delete('deactivate')
  }
}

async function promoteAgent() {
  const targetEnv = agent.value?.environment === 'staging' ? 'production' : 'staging'
  clearAlerts()
  actionLoading.add('promote')
  try {
    await agentsApi.promoteAgent(agentId, { targetEnvironment: targetEnv })
    actionSuccess.value = `Agent promoted to ${targetEnv}.`
  } catch (e) {
    actionError.value = e.message
  } finally {
    actionLoading.delete('promote')
  }
}

async function deleteAgent() {
  if (!confirm(`Delete agent "${agent.value?.displayName || agentId}"? This cannot be undone.`)) return
  clearAlerts()
  actionLoading.add('delete')
  try {
    await agentsApi.deleteAgent(agentId)
    router.push('/dashboard')
  } catch (e) {
    actionError.value = e.message
    actionLoading.delete('delete')
  }
}

async function saveEval() {
  evalFormError.value = null
  if (!evalForm.value.name.trim()) {
    evalFormError.value = 'Name is required.'
    return
  }
  savingEval.value = true
  try {
    const created = await evalsApi.createEval(agentId, {
      name: evalForm.value.name,
      inputPrompt: evalForm.value.inputPrompt,
      assertionType: evalForm.value.assertionType,
      assertionValue: evalForm.value.assertionValue,
    })
    evals.value = [...evals.value, created]
    showEvalForm.value = false
    evalForm.value = { name: '', inputPrompt: '', assertionType: 'contains', assertionValue: '' }
  } catch (e) {
    evalFormError.value = e.message
  } finally {
    savingEval.value = false
  }
}

async function removeEval(evalId) {
  if (!confirm('Delete this evaluation?')) return
  try {
    await evalsApi.deleteEval(agentId, evalId)
    evals.value = evals.value.filter(e => e.id !== evalId)
  } catch (e) {
    actionError.value = e.message
  }
}

const starterPrompts = computed(() => {
  const providerRef = agent.value?.providerRef || ''
  if (providerRef.includes('bedrock')) return ['Find high-priority leads', 'Summarise recent deal activity', 'Which accounts need follow-up?']
  if (providerRef.includes('vertex')) return ['Check pipeline status', 'Run daily aggregation job', 'Show me cost breakdown for today']
  if (providerRef.includes('azure')) return ['Draft a response for ticket #1042', 'Find open tickets for this customer', 'Suggest a KB article']
  return ['What is the cluster health?', 'List running deployments', 'Say hello']
})

// ── Computed ──────────────────────────────────────────────────────────────────
const costPctVal = computed(() => {
  const cap = agent.value?.guardrails?.costCapUsd
  const mtd = agent.value?.metrics?.costMtd || 0
  return cap ? Math.min(100, (mtd / cap) * 100) : 0
})

const costBarColorVal = computed(() => {
  const p = costPctVal.value
  if (p >= 90) return 'bg-red-500'
  if (p >= 70) return 'bg-amber-500'
  return 'bg-emerald-500'
})

const costColor = computed(() => {
  const p = costPctVal.value
  if (p >= 90) return 'text-red-600 dark:text-red-400'
  if (p >= 70) return 'text-amber-600 dark:text-amber-400'
  return 'text-slate-600 dark:text-slate-400'
})

// ── Helpers ───────────────────────────────────────────────────────────────────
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

function initials(name) {
  return (name || '?').split(/[\s-_]+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

function statusBadgeClass(s) {
  return { active: 'badge-success', inactive: 'badge-neutral', draft: 'badge-warning' }[s] || 'badge-neutral'
}

function envBadge(e) {
  return { production: 'badge-error', staging: 'badge-warning', development: 'badge-info' }[e] || 'badge-neutral'
}

function runStatusBadge(s) {
  return { success: 'badge-success', running: 'badge-indigo', error: 'badge-error', cancelled: 'badge-neutral' }[s] || 'badge-neutral'
}

function stepDot(type) {
  return { tool_call: 'bg-indigo-500', reasoning: 'bg-slate-400', response: 'bg-emerald-500', error: 'bg-red-500' }[type] || 'bg-slate-400'
}

function stepLabel(type) {
  return { tool_call: 'text-indigo-600 dark:text-indigo-400', reasoning: 'text-slate-500', response: 'text-emerald-600 dark:text-emerald-400', error: 'text-red-600 dark:text-red-400' }[type] || 'text-slate-500'
}

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}
</script>
