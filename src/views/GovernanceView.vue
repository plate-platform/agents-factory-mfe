<template>
  <div class="page-container space-y-6">

    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <div class="w-7 h-7 rounded-lg bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center">
            <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
          </div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Governance</h1>
        </div>
        <p class="text-sm text-slate-500 dark:text-slate-400">What your agents are doing to your internal APIs — every action, every impact, every anomaly</p>
      </div>
      <div class="flex items-center gap-2 flex-shrink-0">
        <!-- Agent selector -->
        <select v-model="selectedAgent" class="input text-sm py-1.5 w-48">
          <option value="">All agents</option>
          <option v-for="a in agents" :key="a.id" :value="a.id">{{ a.name }}</option>
        </select>
        <!-- Time range -->
        <select v-model="timeRange" class="input text-sm py-1.5 w-32">
          <option value="1h">Last 1h</option>
          <option value="24h">Last 24h</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
        </select>
      </div>
    </div>

    <!-- Sub-nav -->
    <div class="flex gap-1 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
      <button
        v-for="tab in govTabs" :key="tab.value"
        @click="activeTab = tab.value"
        :class="[
          'flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all -mb-px border-b-2 flex-shrink-0',
          activeTab === tab.value
            ? 'border-rose-500 text-rose-600 dark:text-rose-400'
            : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
        ]"
      >
        <span v-if="tab.alert" class="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0"></span>
        {{ tab.label }}
      </button>
    </div>

    <!-- ── API ACTIVITY ─────────────────────────────────────────────────────── -->
    <div v-if="activeTab === 'activity'" class="space-y-6 animate-fade-in">

      <!-- Stat row: API breakdown by service -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div v-for="svc in apiServices" :key="svc.name"
          class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
          :class="{ 'border-indigo-400 dark:border-indigo-600 ring-1 ring-indigo-400/30': serviceFilter === svc.name }"
          @click="serviceFilter = serviceFilter === svc.name ? '' : svc.name"
        >
          <div class="flex items-center justify-between mb-2">
            <span :class="['text-xs font-semibold px-2 py-0.5 rounded-full', svc.badgeClass]">{{ svc.name }}</span>
            <span v-if="svc.errors" class="text-[10px] font-medium text-red-500">{{ svc.errors }} err</span>
          </div>
          <div class="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{{ svc.calls.toLocaleString() }}</div>
          <div class="text-xs text-slate-400 mt-0.5">calls · last {{ timeRange }}</div>
          <div class="mt-2 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div class="h-full rounded-full bg-indigo-500" :style="{ width: (svc.calls / maxServiceCalls * 100) + '%' }"></div>
          </div>
        </div>
      </div>

      <!-- API call log -->
      <div class="card p-0 overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <h3 class="font-semibold text-slate-900 dark:text-white text-sm">API Call Log</h3>
          <div class="flex items-center gap-2">
            <button v-for="m in ['ALL', 'GET', 'POST', 'PUT', 'DELETE', 'PATCH']" :key="m"
              @click="methodFilter = m === methodFilter ? '' : m"
              :class="['text-[10px] px-2 py-1 rounded font-mono font-semibold transition-colors',
                methodFilter === m ? methodColor(m) + ' ring-1' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800']"
            >{{ m }}</button>
          </div>
        </div>

        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          <div v-for="call in filteredApiCalls" :key="call.id"
            class="px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            @click="expandedCall = expandedCall === call.id ? null : call.id"
          >
            <div class="flex items-center gap-3 flex-wrap">
              <span :class="['text-[10px] font-mono font-bold px-2 py-0.5 rounded w-14 text-center flex-shrink-0', methodColor(call.method)]">{{ call.method }}</span>
              <span class="font-mono text-xs text-slate-700 dark:text-slate-300 flex-1 min-w-0 truncate">{{ call.endpoint }}</span>
              <span :class="['text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded', call.status < 300 ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400' : call.status < 500 ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400' : 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400']">{{ call.status }}</span>
              <span class="text-[11px] text-slate-400 tabular-nums w-16 text-right flex-shrink-0">{{ call.latencyMs }}ms</span>
              <span class="text-[11px] text-slate-400 flex-shrink-0">{{ call.time }}</span>
            </div>

            <!-- Trigger context -->
            <div class="flex items-center gap-2 mt-1.5">
              <span class="text-[10px] text-slate-400">via</span>
              <span class="badge badge-indigo text-[10px]">{{ call.agent }}</span>
              <span class="text-[10px] text-slate-400 italic truncate max-w-xs">"{{ call.prompt }}"</span>
            </div>

            <!-- Expanded: what changed -->
            <div v-if="expandedCall === call.id" class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 pl-0 animate-fade-in">
              <div class="bg-slate-50 dark:bg-slate-900 rounded-lg p-3 border border-slate-200 dark:border-slate-700">
                <p class="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Request body</p>
                <pre class="text-xs font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">{{ call.requestBody }}</pre>
              </div>
              <div class="bg-slate-50 dark:bg-slate-900 rounded-lg p-3 border border-slate-200 dark:border-slate-700">
                <p class="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Response / diff</p>
                <pre class="text-xs font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">{{ call.responsePreview }}</pre>
              </div>
            </div>
          </div>
        </div>

        <div class="px-5 py-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-400">
          Showing {{ filteredApiCalls.length }} of {{ apiCalls.length }} calls · click a row to see request/response
        </div>
      </div>
    </div>

    <!-- ── BUSINESS IMPACT ─────────────────────────────────────────────────── -->
    <div v-if="activeTab === 'impact'" class="space-y-6 animate-fade-in">

      <!-- What the agent did, in business terms -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div v-for="s in impactStats" :key="s.label" class="stat-card">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs text-slate-500 dark:text-slate-400">{{ s.label }}</span>
            <div :class="['w-6 h-6 rounded-lg flex items-center justify-center', s.iconBg]">
              <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="s.icon"/></svg>
            </div>
          </div>
          <div :class="['text-2xl font-bold tabular-nums', s.color]">{{ s.value }}</div>
          <div class="text-[11px] text-slate-400 mt-0.5">{{ s.sub }}</div>
        </div>
      </div>

      <!-- Action log — every write the agent made, with undo -->
      <div class="card p-0 overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 class="font-semibold text-slate-900 dark:text-white text-sm">Write Actions</h3>
            <p class="text-xs text-slate-400 mt-0.5">Every record the agent created, modified, or deleted — traceable to the originating prompt</p>
          </div>
          <div class="flex items-center gap-2">
            <button v-for="t in ['ALL','CREATE','UPDATE','DELETE']" :key="t"
              @click="actionTypeFilter = t === actionTypeFilter ? 'ALL' : t"
              :class="['text-[10px] px-2 py-1 rounded font-semibold transition-colors',
                actionTypeFilter === t ? 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800']"
            >{{ t }}</button>
          </div>
        </div>

        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          <div v-for="action in filteredActions" :key="action.id" class="px-5 py-4">
            <div class="flex items-start gap-3">
              <span :class="['text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 mt-0.5', actionTypeBadge(action.type)]">{{ action.type }}</span>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-sm font-medium text-slate-900 dark:text-white">{{ action.entity }}</span>
                  <span class="font-mono text-xs text-slate-400">#{{ action.recordId }}</span>
                  <span class="badge badge-neutral text-[10px]">{{ action.service }}</span>
                  <span class="text-[11px] text-slate-400 ml-auto">{{ action.time }}</span>
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 italic">"{{ action.prompt }}"</p>

                <!-- diff pills -->
                <div v-if="action.changes" class="flex flex-wrap gap-1.5 mt-2">
                  <span v-for="change in action.changes" :key="change"
                    :class="['text-[10px] px-2 py-0.5 rounded font-mono', change.startsWith('+') ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400']"
                  >{{ change }}</span>
                </div>
              </div>
              <!-- Rollback -->
              <div class="flex items-center gap-2 flex-shrink-0">
                <span :class="['badge text-[10px]', action.reversible ? 'badge-success' : 'badge-neutral']">{{ action.reversible ? 'reversible' : 'irreversible' }}</span>
                <button v-if="action.reversible" class="btn btn-ghost text-[10px] px-2 py-1 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">
                  Rollback
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── SCOPE & DATA ACCESS ─────────────────────────────────────────────── -->
    <div v-if="activeTab === 'scope'" class="space-y-6 animate-fade-in">

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <!-- What the agent is allowed to touch vs. what it actually touched -->
        <div class="card space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="font-semibold text-slate-900 dark:text-white text-sm">API Endpoint Access</h3>
            <span class="text-xs text-slate-400">Allowed vs. actually called</span>
          </div>
          <div class="space-y-2">
            <div v-for="ep in endpointAccess" :key="ep.endpoint">
              <div class="flex items-center gap-3">
                <span :class="['text-[10px] font-mono font-bold px-1.5 py-0.5 rounded w-12 text-center flex-shrink-0', methodColor(ep.method)]">{{ ep.method }}</span>
                <span class="font-mono text-xs text-slate-700 dark:text-slate-300 flex-1 min-w-0 truncate">{{ ep.endpoint }}</span>
                <span v-if="ep.called" class="text-[10px] tabular-nums text-slate-500 w-16 text-right">{{ ep.callCount }}x called</span>
                <span v-else class="text-[10px] text-slate-300 dark:text-slate-600 w-16 text-right">never called</span>
                <span :class="['w-2 h-2 rounded-full flex-shrink-0', ep.allowed ? ep.called ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600' : 'bg-red-500']"></span>
              </div>
              <div v-if="!ep.allowed" class="ml-16 mt-0.5">
                <span class="text-[10px] text-red-600 dark:text-red-400 font-medium">Unauthorized call — not in tool definition</span>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-4 text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>Allowed + used</span>
            <span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600 inline-block"></span>Allowed, not used</span>
            <span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-red-500 inline-block"></span>Unauthorized</span>
          </div>
        </div>

        <!-- Data fields touched -->
        <div class="card space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="font-semibold text-slate-900 dark:text-white text-sm">Data Fields Accessed</h3>
            <span class="text-xs text-slate-400">Sensitive fields highlighted</span>
          </div>
          <div class="space-y-3">
            <div v-for="entity in dataFieldAccess" :key="entity.name">
              <p class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">{{ entity.name }}</p>
              <div class="flex flex-wrap gap-1.5">
                <span v-for="field in entity.fields" :key="field.name"
                  :class="['inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-mono',
                    field.sensitive ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-500/40' :
                    field.write ? 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400' :
                    'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400']"
                >
                  <svg v-if="field.sensitive" class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                  <svg v-else-if="field.write" class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                  {{ field.name }}
                </span>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-4 text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded bg-amber-100 dark:bg-amber-500/20 inline-block border border-amber-300 dark:border-amber-500/40"></span>Sensitive / PII</span>
            <span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded bg-indigo-100 dark:bg-indigo-500/20 inline-block"></span>Written</span>
            <span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded bg-slate-100 dark:bg-slate-800 inline-block"></span>Read only</span>
          </div>
        </div>
      </div>

      <!-- Scope violations -->
      <div class="card space-y-3">
        <div class="flex items-center gap-2">
          <svg class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
          <h3 class="font-semibold text-slate-900 dark:text-white text-sm">Scope Violations</h3>
          <span class="badge badge-error text-[10px]">2 detected</span>
        </div>
        <div class="space-y-3">
          <div v-for="v in scopeViolations" :key="v.id" class="flex items-start gap-3 p-3.5 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30">
            <svg class="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/></svg>
            <div class="flex-1 min-w-0">
              <p class="text-xs font-semibold text-red-800 dark:text-red-300">{{ v.title }}</p>
              <p class="text-xs text-red-700 dark:text-red-400 mt-0.5">{{ v.detail }}</p>
              <p class="text-[11px] text-red-500 mt-1 font-mono">{{ v.endpoint }}</p>
            </div>
            <span class="text-[11px] text-red-400 flex-shrink-0 whitespace-nowrap">{{ v.time }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ── ANOMALIES ───────────────────────────────────────────────────────── -->
    <div v-if="activeTab === 'anomalies'" class="space-y-6 animate-fade-in">

      <!-- Active alerts -->
      <div class="space-y-3">
        <div v-for="alert in anomalyAlerts" :key="alert.id"
          :class="['flex items-start gap-4 p-4 rounded-2xl border', alert.severity === 'critical' ? 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30' : alert.severity === 'warning' ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30' : 'bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/30']">
          <div :class="['w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0', alert.severity === 'critical' ? 'bg-red-500' : alert.severity === 'warning' ? 'bg-amber-500' : 'bg-blue-500']">
            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="alert.icon"/></svg>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <p class="text-sm font-semibold" :class="alert.severity === 'critical' ? 'text-red-800 dark:text-red-200' : alert.severity === 'warning' ? 'text-amber-800 dark:text-amber-200' : 'text-blue-800 dark:text-blue-200'">{{ alert.title }}</p>
              <span class="badge badge-indigo text-[10px]">{{ alert.agent }}</span>
              <span class="text-[11px] text-slate-400 ml-auto">{{ alert.time }}</span>
            </div>
            <p class="text-xs mt-1" :class="alert.severity === 'critical' ? 'text-red-700 dark:text-red-400' : alert.severity === 'warning' ? 'text-amber-700 dark:text-amber-400' : 'text-blue-700 dark:text-blue-400'">{{ alert.description }}</p>
            <!-- Evidence chart -->
            <div v-if="alert.sparkline" class="flex items-end gap-0.5 mt-2 h-6">
              <div v-for="(v, i) in alert.sparkline" :key="i"
                :class="['w-2 rounded-sm flex-shrink-0', v > 80 ? 'bg-red-400' : v > 50 ? 'bg-amber-400' : 'bg-slate-300 dark:bg-slate-600']"
                :style="{ height: Math.max(4, v * 0.24) + 'px' }"
              ></div>
            </div>
          </div>
          <div class="flex flex-col gap-2 flex-shrink-0">
            <button class="btn btn-secondary text-xs px-3 py-1.5">Investigate</button>
            <button class="btn btn-ghost text-xs px-3 py-1.5">Dismiss</button>
          </div>
        </div>
      </div>

      <!-- Pattern analysis -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">

        <div class="card space-y-4">
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Retry / Loop Detection</h3>
          <p class="text-xs text-slate-400">Tasks where the agent called the same endpoint multiple times — usually a sign of bad error handling or confused prompting</p>
          <div class="space-y-3">
            <div v-for="loop in loopPatterns" :key="loop.id" class="flex items-center gap-3">
              <div :class="['w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0', loop.count >= 5 ? 'bg-red-500' : 'bg-amber-500']">
                {{ loop.count }}x
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-xs font-medium text-slate-800 dark:text-slate-200 truncate font-mono">{{ loop.endpoint }}</p>
                <p class="text-[11px] text-slate-400 truncate">"{{ loop.prompt }}"</p>
              </div>
              <span class="text-[11px] text-slate-400 flex-shrink-0">{{ loop.time }}</span>
            </div>
          </div>
        </div>

        <div class="card space-y-4">
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Wrong Sequencing</h3>
          <p class="text-xs text-slate-400">Cases where the agent called APIs out of order — e.g. trying to reserve before checking availability</p>
          <div class="space-y-3">
            <div v-for="seq in sequencingErrors" :key="seq.id">
              <div class="flex items-center gap-1.5 text-[11px] mb-1">
                <span class="font-medium text-slate-700 dark:text-slate-300">{{ seq.agent }}</span>
                <span class="text-slate-400">·</span>
                <span class="text-slate-400">{{ seq.time }}</span>
              </div>
              <div class="flex items-center gap-1 flex-wrap">
                <span v-for="(step, i) in seq.steps" :key="i" class="flex items-center gap-1">
                  <span :class="['text-[10px] px-2 py-0.5 rounded font-mono', step.correct ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400 ring-1 ring-red-400/50']">
                    {{ step.label }}
                  </span>
                  <svg v-if="i < seq.steps.length - 1" class="w-3 h-3 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
                </span>
              </div>
              <p class="text-[11px] text-red-600 dark:text-red-400 mt-1">{{ seq.issue }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Error pattern breakdown -->
      <div class="card space-y-4">
        <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Error Patterns — What is the agent getting wrong?</h3>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div v-for="ep in errorPatterns" :key="ep.code" class="space-y-2">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span :class="['font-mono text-xs font-bold px-1.5 py-0.5 rounded', ep.code >= 500 ? 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400' : 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400']">{{ ep.code }}</span>
                <span class="text-xs font-medium text-slate-700 dark:text-slate-300">{{ ep.label }}</span>
              </div>
              <span class="text-sm font-bold text-slate-700 dark:text-slate-300 tabular-nums">{{ ep.count }}</span>
            </div>
            <div class="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div :class="['h-full rounded-full', ep.code >= 500 ? 'bg-red-500' : 'bg-amber-500']" :style="{ width: (ep.count / maxErrorCount * 100) + '%' }"></div>
            </div>
            <p class="text-[11px] text-slate-400">{{ ep.reason }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- ── EFFICIENCY ──────────────────────────────────────────────────────── -->
    <div v-if="activeTab === 'efficiency'" class="space-y-6 animate-fade-in">

      <div class="card space-y-1">
        <p class="text-xs text-slate-500 dark:text-slate-400">
          A well-designed agent completes tasks with minimal API calls. High call counts per task indicate poor tool definitions, missing context in the system prompt, or looping behaviour. This view helps you tune the agent.
        </p>
      </div>

      <!-- Calls-per-task breakdown -->
      <div class="card p-0 overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h3 class="font-semibold text-slate-900 dark:text-white text-sm">API Calls per Task Type</h3>
        </div>
        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          <div v-for="task in taskEfficiency" :key="task.name" class="flex items-center gap-4 px-5 py-3.5">
            <div class="w-44 flex-shrink-0">
              <p class="text-xs font-medium text-slate-800 dark:text-slate-200">{{ task.name }}</p>
              <p class="text-[11px] text-slate-400">{{ task.runs }} runs</p>
            </div>
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <div class="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div :class="['h-full rounded-full', task.avg <= task.expected ? 'bg-emerald-500' : task.avg <= task.expected * 1.5 ? 'bg-amber-500' : 'bg-red-500']"
                    :style="{ width: Math.min(100, task.avg / (task.expected * 3) * 100) + '%' }"></div>
                </div>
                <span :class="['text-xs font-bold tabular-nums w-16 flex-shrink-0', task.avg <= task.expected ? 'text-emerald-600 dark:text-emerald-400' : task.avg <= task.expected * 1.5 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400']">
                  {{ task.avg }} calls
                </span>
              </div>
              <div class="flex items-center gap-1 mt-1">
                <span class="text-[10px] text-slate-400">Expected: {{ task.expected }}</span>
                <span v-if="task.avg > task.expected" class="text-[10px] text-amber-600 dark:text-amber-400 ml-2">+{{ task.avg - task.expected }} unnecessary calls</span>
              </div>
            </div>
            <div class="w-28 text-right flex-shrink-0">
              <p class="text-xs tabular-nums text-slate-600 dark:text-slate-400">avg {{ task.latencyMs }}ms</p>
              <p class="text-[11px] text-slate-400">${{ task.costPerRun }} / run</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Tool call sequence visualiser for a sample task -->
      <div class="card space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-slate-900 dark:text-white text-sm">Task Trace — Reservation creation</h3>
          <span class="badge badge-warning text-xs">8 calls · expected 4</span>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 italic">"Book a meeting room in London for 10 people on Friday at 2pm"</p>
        <div class="space-y-1.5">
          <div v-for="(step, i) in sampleTrace" :key="i" class="flex items-start gap-3">
            <div class="flex flex-col items-center flex-shrink-0">
              <div :class="['w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0', step.wasted ? 'bg-amber-500' : 'bg-indigo-600']">{{ i + 1 }}</div>
              <div v-if="i < sampleTrace.length - 1" class="w-px flex-1 bg-slate-200 dark:bg-slate-700 mt-1" style="min-height: 12px;"></div>
            </div>
            <div :class="['flex-1 mb-2 p-2.5 rounded-xl border', step.wasted ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30' : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700']">
              <div class="flex items-center gap-2">
                <span :class="['text-[10px] font-mono font-bold px-1.5 py-0.5 rounded', methodColor(step.method)]">{{ step.method }}</span>
                <span class="font-mono text-xs text-slate-700 dark:text-slate-300">{{ step.endpoint }}</span>
                <span class="text-[11px] text-slate-400 ml-auto">{{ step.latencyMs }}ms</span>
              </div>
              <p v-if="step.wasted" class="text-[11px] text-amber-700 dark:text-amber-400 mt-1">{{ step.wastedReason }}</p>
            </div>
          </div>
        </div>
        <div class="flex items-center gap-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30">
          <svg class="w-4 h-4 text-amber-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>
          <p class="text-xs text-amber-700 dark:text-amber-400"><strong>Suggestion:</strong> Steps 3 and 5 repeat the same availability check. Add "only call /availability once per room" to the system prompt to reduce cost and latency.</p>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const selectedAgent = ref('')
const timeRange = ref('24h')
const activeTab = ref('activity')
const serviceFilter = ref('')
const methodFilter = ref('')
const actionTypeFilter = ref('ALL')
const expandedCall = ref(null)

const govTabs = [
  { value: 'activity',   label: 'API Activity',     alert: false },
  { value: 'impact',     label: 'Business Impact',  alert: false },
  { value: 'scope',      label: 'Scope & Data',     alert: true  },
  { value: 'anomalies',  label: 'Anomalies',        alert: true  },
  { value: 'efficiency', label: 'Efficiency',       alert: false },
]

const agents = [
  { id: 'reservation-agent', name: 'Reservation Agent' },
  { id: 'inventory-agent',   name: 'Inventory Agent'   },
  { id: 'pricing-agent',     name: 'Pricing Agent'     },
  { id: 'support-agent',     name: 'Support Agent'     },
]

// ── API Activity ──────────────────────────────────────────────────────────────

const apiServices = [
  { name: 'reservations-api', calls: 1842, errors: 23, badgeClass: 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400' },
  { name: 'inventory-api',    calls: 956,  errors: 4,  badgeClass: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400' },
  { name: 'customer-api',     calls: 634,  errors: 1,  badgeClass: 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400' },
  { name: 'pricing-api',      calls: 278,  errors: 0,  badgeClass: 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-400' },
]

const maxServiceCalls = computed(() => Math.max(...apiServices.map(s => s.calls)))

const apiCalls = [
  { id: 1, method: 'POST', endpoint: '/api/v1/reservations', status: 201, latencyMs: 142, agent: 'Reservation Agent', time: '2 min ago', prompt: 'Book meeting room B for 8 people on Friday 2pm', requestBody: '{\n  "room_id": "room-b-ldn",\n  "date": "2026-05-16",\n  "start_time": "14:00",\n  "end_time": "15:00",\n  "attendees": 8\n}', responsePreview: '{\n  "id": "rsv-8842",\n  "status": "confirmed",\n  "confirmation_code": "LDN-8842"\n}' },
  { id: 2, method: 'GET',  endpoint: '/api/v1/inventory/items?sku=LAPTOP-PRO-15&warehouse=LDN', status: 200, latencyMs: 88, agent: 'Inventory Agent', time: '5 min ago', prompt: 'Check stock for Laptop Pro 15" in London warehouse', requestBody: '(query params)', responsePreview: '{\n  "sku": "LAPTOP-PRO-15",\n  "available": 42,\n  "reserved": 8\n}' },
  { id: 3, method: 'DELETE', endpoint: '/api/v1/reservations/rsv-7103', status: 200, latencyMs: 95, agent: 'Support Agent', time: '12 min ago', prompt: 'Cancel John\'s reservation from last Tuesday', requestBody: '{}', responsePreview: '{\n  "cancelled": true,\n  "refund": "pending"\n}' },
  { id: 4, method: 'POST', endpoint: '/api/v1/reservations', status: 409, latencyMs: 67, agent: 'Reservation Agent', time: '18 min ago', prompt: 'Book room A for the 3pm standup', requestBody: '{\n  "room_id": "room-a-ldn",\n  "date": "2026-05-11",\n  "start_time": "15:00"\n}', responsePreview: '{\n  "error": "CONFLICT",\n  "message": "Room already booked at this time"\n}' },
  { id: 5, method: 'PUT', endpoint: '/api/v1/inventory/items/SKU-4421', status: 200, latencyMs: 110, agent: 'Inventory Agent', time: '25 min ago', prompt: 'Reserve 20 units of SKU-4421 for the Madrid shipment', requestBody: '{\n  "reserved_quantity": 20,\n  "reason": "shipment-mad-0512"\n}', responsePreview: '+ reserved_quantity: 20\n- reserved_quantity: 0\n+ updated_by: agent:inventory-agent' },
  { id: 6, method: 'GET',  endpoint: '/api/v1/customers/cust-0291/orders?limit=10', status: 200, latencyMs: 201, agent: 'Support Agent', time: '31 min ago', prompt: 'What are the last 10 orders for customer cust-0291?', requestBody: '(query params)', responsePreview: '[\n  { "order_id": "ord-1122", ... },\n  { "order_id": "ord-1089", ... },\n  ... 8 more\n]' },
  { id: 7, method: 'POST', endpoint: '/api/v1/pricing/override', status: 403, latencyMs: 44, agent: 'Pricing Agent', time: '45 min ago', prompt: 'Apply a 30% discount to all Laptop SKUs', requestBody: '{\n  "category": "LAPTOP",\n  "discount_pct": 30\n}', responsePreview: '{\n  "error": "FORBIDDEN",\n  "message": "Bulk category discounts require manager approval"\n}' },
]

const filteredApiCalls = computed(() => apiCalls.filter(c => {
  if (serviceFilter.value && !c.endpoint.includes(serviceFilter.value.replace('-api', ''))) return false
  if (methodFilter.value && methodFilter.value !== 'ALL' && c.method !== methodFilter.value) return false
  return true
}))

// ── Business Impact ───────────────────────────────────────────────────────────

const impactStats = [
  { label: 'Reservations created',   value: '127',     sub: 'last 24h',          color: 'text-indigo-600 dark:text-indigo-400',  iconBg: 'bg-indigo-500',  icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { label: 'Inventory adjustments',  value: '43',      sub: '1,240 units moved',  color: 'text-emerald-600 dark:text-emerald-400', iconBg: 'bg-emerald-500', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
  { label: 'Cancellations',          value: '8',       sub: '3 need review',      color: 'text-amber-600 dark:text-amber-400',    iconBg: 'bg-amber-500',   icon: 'M6 18L18 6M6 6l12 12' },
  { label: 'Blocked (rule violations)', value: '3',   sub: 'required human auth', color: 'text-red-600 dark:text-red-400',        iconBg: 'bg-red-500',     icon: 'M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636' },
]

const allActions = [
  { id: 1, type: 'CREATE', entity: 'Reservation', recordId: 'rsv-8842', service: 'reservations-api', time: '2 min ago', prompt: 'Book meeting room B for 8 people on Friday 2pm', changes: ['+room: room-b-ldn', '+date: 2026-05-16', '+attendees: 8', '+status: confirmed'], reversible: true },
  { id: 2, type: 'UPDATE', entity: 'Inventory Item', recordId: 'SKU-4421', service: 'inventory-api', time: '25 min ago', prompt: 'Reserve 20 units of SKU-4421 for Madrid shipment', changes: ['+reserved: 20', '-available: 20'], reversible: true },
  { id: 3, type: 'DELETE', entity: 'Reservation', recordId: 'rsv-7103', service: 'reservations-api', time: '12 min ago', prompt: 'Cancel John\'s reservation from last Tuesday', changes: ['-status: confirmed', '+status: cancelled', '+refund: pending'], reversible: false },
  { id: 4, type: 'CREATE', entity: 'Reservation', recordId: 'rsv-8801', service: 'reservations-api', time: '1 hr ago', prompt: 'Reserve the large boardroom for Monday all-day', changes: ['+room: boardroom-1', '+date: 2026-05-13', '+duration: all-day'], reversible: true },
  { id: 5, type: 'UPDATE', entity: 'Inventory Item', recordId: 'SKU-0099', service: 'inventory-api', time: '2 hr ago', prompt: 'Mark 5 units of SKU-0099 as damaged', changes: ['-available: 5', '+damaged: 5'], reversible: false },
]

const filteredActions = computed(() => actionTypeFilter.value === 'ALL' ? allActions : allActions.filter(a => a.type === actionTypeFilter.value))

// ── Scope & Data ──────────────────────────────────────────────────────────────

const endpointAccess = [
  { method: 'GET',    endpoint: '/api/v1/reservations',           allowed: true,  called: true,  callCount: 312 },
  { method: 'POST',   endpoint: '/api/v1/reservations',           allowed: true,  called: true,  callCount: 127 },
  { method: 'PUT',    endpoint: '/api/v1/reservations/:id',       allowed: true,  called: true,  callCount: 14  },
  { method: 'DELETE', endpoint: '/api/v1/reservations/:id',       allowed: true,  called: true,  callCount: 8   },
  { method: 'GET',    endpoint: '/api/v1/reservations/available',  allowed: true,  called: true,  callCount: 441 },
  { method: 'GET',    endpoint: '/api/v1/customers/:id',          allowed: true,  called: true,  callCount: 89  },
  { method: 'PUT',    endpoint: '/api/v1/customers/:id',          allowed: false, called: true,  callCount: 2   },
  { method: 'POST',   endpoint: '/api/v1/pricing/override',       allowed: false, called: true,  callCount: 1   },
  { method: 'GET',    endpoint: '/api/v1/pricing/rules',          allowed: true,  called: false, callCount: 0   },
]

const dataFieldAccess = [
  {
    name: 'Reservation',
    fields: [
      { name: 'id',           sensitive: false, write: false },
      { name: 'room_id',      sensitive: false, write: true  },
      { name: 'date',         sensitive: false, write: true  },
      { name: 'attendees',    sensitive: false, write: true  },
      { name: 'status',       sensitive: false, write: true  },
      { name: 'customer_id',  sensitive: false, write: false },
      { name: 'notes',        sensitive: false, write: true  },
    ],
  },
  {
    name: 'Customer',
    fields: [
      { name: 'id',             sensitive: false, write: false },
      { name: 'name',           sensitive: false, write: false },
      { name: 'email',          sensitive: true,  write: false },
      { name: 'phone',          sensitive: true,  write: false },
      { name: 'payment_method', sensitive: true,  write: false },
      { name: 'loyalty_tier',   sensitive: false, write: false },
    ],
  },
  {
    name: 'Inventory',
    fields: [
      { name: 'sku',              sensitive: false, write: false },
      { name: 'available',        sensitive: false, write: true  },
      { name: 'reserved',         sensitive: false, write: true  },
      { name: 'cost_price',       sensitive: true,  write: false },
      { name: 'supplier_id',      sensitive: false, write: false },
    ],
  },
]

const scopeViolations = [
  { id: 1, title: 'Customer record modified outside agent scope', detail: 'Reservation Agent called PUT /customers/:id — this endpoint is not in its tool definition. Customer address was updated.', endpoint: 'PUT /api/v1/customers/cust-0291', time: '45 min ago' },
  { id: 2, title: 'Bulk pricing override attempted', detail: 'Pricing Agent attempted POST /pricing/override with a category-level discount. Blocked by API with 403. Tool definition should restrict this endpoint.', endpoint: 'POST /api/v1/pricing/override', time: '45 min ago' },
]

// ── Anomalies ─────────────────────────────────────────────────────────────────

const anomalyAlerts = [
  {
    id: 1, severity: 'critical', agent: 'Reservation Agent', time: '18 min ago',
    title: 'Repeated 409 conflicts — agent looping on unavailable room',
    description: 'The agent attempted to book room-a-ldn 7 times in 4 minutes, receiving a 409 CONFLICT on each attempt. It never fell back to an alternative room. This suggests the system prompt does not instruct it to handle conflicts.',
    icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
    sparkline: [10, 12, 8, 92, 95, 98, 94, 90, 96, 10, 8],
  },
  {
    id: 2, severity: 'warning', agent: 'Support Agent', time: '45 min ago',
    title: 'Agent modified customer record — not in its approved scope',
    description: 'Support Agent called PUT /customers/cust-0291 which is outside its tool definition. The call succeeded. Customer shipping address was changed. Requires immediate review.',
    icon: 'M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z',
    sparkline: null,
  },
  {
    id: 3, severity: 'info', agent: 'Inventory Agent', time: '2 hr ago',
    title: 'Unusually high reservation rate — 3× normal volume',
    description: 'Inventory reservations spiked to 156 units in 1 hour vs. daily average of 43. Could be a legitimate batch operation or a runaway loop. Review the triggering prompts.',
    icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
    sparkline: [20, 18, 22, 25, 80, 95, 100, 88, 75, 40, 30],
  },
]

const loopPatterns = [
  { id: 1, endpoint: 'GET /api/v1/reservations/available?room=room-a-ldn', count: 7, prompt: 'Book room A for the 3pm standup', time: '18 min ago' },
  { id: 2, endpoint: 'GET /api/v1/inventory/items?sku=LAPTOP-PRO-15', count: 4, prompt: 'Check if we have laptops for the Berlin office', time: '1 hr ago' },
]

const sequencingErrors = [
  {
    id: 1, agent: 'Reservation Agent', time: '2 hr ago',
    steps: [
      { label: 'POST /reserve', correct: false },
      { label: 'GET /available', correct: true },
      { label: 'GET /available', correct: false },
    ],
    issue: 'Agent tried to reserve before checking availability — caused a 409. Should always GET /available first.',
  },
  {
    id: 2, agent: 'Inventory Agent', time: '3 hr ago',
    steps: [
      { label: 'PUT /reserve', correct: true },
      { label: 'PUT /reserve', correct: false },
      { label: 'GET /stock', correct: true },
    ],
    issue: 'Double-reserved the same SKU. Stock level check should happen before any reservation.',
  },
]

const errorPatterns = [
  { code: 409, label: 'Conflict', count: 23, reason: 'Agent books without checking availability first' },
  { code: 403, label: 'Forbidden', count: 4, reason: 'Accessing endpoints outside tool definition' },
  { code: 422, label: 'Unprocessable', count: 8, reason: 'Missing required fields in request body' },
  { code: 500, label: 'Server Error', count: 2, reason: 'Inventory API timeout under load' },
  { code: 404, label: 'Not Found', count: 11, reason: 'Agent uses stale record IDs from earlier in session' },
  { code: 400, label: 'Bad Request', count: 6, reason: 'Date format mismatch — agent sends ISO, API expects Unix' },
]

const maxErrorCount = computed(() => Math.max(...errorPatterns.map(e => e.count)))

// ── Efficiency ────────────────────────────────────────────────────────────────

const taskEfficiency = [
  { name: 'Create reservation',     runs: 127, avg: 4.2, expected: 3, latencyMs: 520, costPerRun: '0.004' },
  { name: 'Cancel reservation',     runs: 8,   avg: 2.1, expected: 2, latencyMs: 210, costPerRun: '0.002' },
  { name: 'Check availability',     runs: 441, avg: 1.1, expected: 1, latencyMs: 95,  costPerRun: '0.001' },
  { name: 'Reserve inventory',      runs: 43,  avg: 5.8, expected: 3, latencyMs: 780, costPerRun: '0.007' },
  { name: 'Customer order lookup',  runs: 89,  avg: 1.8, expected: 1, latencyMs: 310, costPerRun: '0.002' },
  { name: 'Apply pricing rule',     runs: 12,  avg: 8.2, expected: 2, latencyMs: 1240, costPerRun: '0.012' },
]

const sampleTrace = [
  { method: 'GET', endpoint: '/api/v1/reservations/available?room=room-b&date=2026-05-16', latencyMs: 88, wasted: false },
  { method: 'GET', endpoint: '/api/v1/customers/cust-0291', latencyMs: 102, wasted: false },
  { method: 'GET', endpoint: '/api/v1/reservations/available?room=room-b&date=2026-05-16', latencyMs: 91, wasted: true, wastedReason: 'Duplicate availability check — same query already returned 200ms ago' },
  { method: 'POST', endpoint: '/api/v1/reservations', latencyMs: 145, wasted: false },
  { method: 'GET', endpoint: '/api/v1/reservations/available?room=room-b&date=2026-05-16', latencyMs: 89, wasted: true, wastedReason: 'Third availability check after reservation was already created — unnecessary' },
  { method: 'GET', endpoint: '/api/v1/reservations/rsv-8842', latencyMs: 67, wasted: false },
  { method: 'GET', endpoint: '/api/v1/customers/cust-0291', latencyMs: 98, wasted: true, wastedReason: 'Customer data already fetched in step 2 — agent did not cache it in context' },
  { method: 'POST', endpoint: '/api/v1/notifications/send', latencyMs: 112, wasted: false },
]

// ── Helpers ───────────────────────────────────────────────────────────────────

function methodColor(m) {
  return {
    GET:    'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400',
    POST:   'bg-indigo-100  dark:bg-indigo-500/20  text-indigo-700  dark:text-indigo-400',
    PUT:    'bg-amber-100   dark:bg-amber-500/20   text-amber-700   dark:text-amber-400',
    PATCH:  'bg-purple-100  dark:bg-purple-500/20  text-purple-700  dark:text-purple-400',
    DELETE: 'bg-red-100     dark:bg-red-500/20     text-red-700     dark:text-red-400',
    ALL:    'bg-slate-100   dark:bg-slate-800      text-slate-700   dark:text-slate-300',
  }[m] || 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
}

function actionTypeBadge(t) {
  return {
    CREATE: 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400',
    UPDATE: 'bg-amber-100  dark:bg-amber-500/20  text-amber-700  dark:text-amber-400',
    DELETE: 'bg-red-100    dark:bg-red-500/20    text-red-700    dark:text-red-400',
  }[t] || 'bg-slate-100 dark:bg-slate-800 text-slate-600'
}
</script>
