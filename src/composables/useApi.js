function getBaseUrl() {
  const config = window.__PLATE_CONFIG__ || {}
  return config.AGENTS_FACTORY_API_URL || 'http://localhost:8089/api/v1'
}

function getToken() {
  return window.__PLATE_AUTH_TOKEN__ || localStorage.getItem('plate_auth_token') || ''
}

async function request(method, path, body = null) {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${getBaseUrl()}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  })

  if (!res.ok) {
    let msg = `HTTP ${res.status}`
    try {
      const err = await res.json()
      msg = err.detail || err.message || msg
    } catch {}
    throw new Error(msg)
  }

  if (res.status === 204) return null
  return res.json()
}

// ── Teams ─────────────────────────────────────────────────────────────────────
export function useTeamsApi() {
  return {
    listTeams:   ()     => request('GET',    '/teams'),
    getTeam:     (id)   => request('GET',    `/teams/${id}`),
    createTeam:  (body) => request('POST',   '/teams', body),
    deleteTeam:  (id)   => request('DELETE', `/teams/${id}`),
  }
}

// ── Providers ─────────────────────────────────────────────────────────────────
export function useProvidersApi() {
  return {
    listProviders:  ()         => request('GET',    '/providers'),
    getProvider:    (id)       => request('GET',    `/providers/${id}`),
    createProvider: (body)     => request('POST',   '/providers', body),
    updateProvider: (id, body) => request('PUT',    `/providers/${id}`, body),
    deleteProvider: (id)       => request('DELETE', `/providers/${id}`),
    testProvider:   (id)       => request('POST',   `/providers/${id}/test`),
  }
}

// ── Tools ─────────────────────────────────────────────────────────────────────
export function useToolsApi() {
  return {
    listTools:  (params = {}) => {
      const q = new URLSearchParams(params).toString()
      return request('GET', `/tools${q ? '?' + q : ''}`)
    },
    getTool:    (id)       => request('GET',    `/tools/${id}`),
    createTool: (body)     => request('POST',   '/tools', body),
    updateTool: (id, body) => request('PUT',    `/tools/${id}`, body),
    deleteTool: (id)       => request('DELETE', `/tools/${id}`),
    probeTool:  (id)       => request('POST',   `/tools/${id}/probe`),
  }
}

// ── Agents ────────────────────────────────────────────────────────────────────

function normalizeAgent(a) {
  if (!a) return a
  a.metrics = {
    invocationCount: parseFloat(a.invocationCount) || 0,
    costMtd:         parseFloat(a.costMtd)         || 0,
    errorRate:       parseFloat(a.errorRate)        || 0,
    avgLatencyMs:    parseFloat(a.avgLatencyMs)     || 0,
  }
  return a
}

export function useAgentsApi() {
  return {
    listAgents: async (params = {}) => {
      const q = new URLSearchParams(params).toString()
      const r = await request('GET', `/agents${q ? '?' + q : ''}`)
      if (r?.agents) r.agents = r.agents.map(normalizeAgent)
      return r
    },
    getAgent: async (id) => {
      const a = await request('GET', `/agents/${id}`)
      return normalizeAgent(a)
    },
    createAgent:    (body)     => request('POST',   '/agents', body),
    updateAgent:    (id, body) => request('PUT',    `/agents/${id}`, body),
    deleteAgent:    (id)       => request('DELETE', `/agents/${id}`),
    activateAgent:  (id)       => request('POST',   `/agents/${id}/activate`),
    deactivateAgent:(id)       => request('POST',   `/agents/${id}/deactivate`),
    promoteAgent:   (id, body) => request('POST',   `/agents/${id}/promote`, body),
    invokeAgent:    (id, body) => request('POST',   `/agents/${id}/invoke`, body),
  }
}

// ── Runs ──────────────────────────────────────────────────────────────────────
export function useRunsApi() {
  return {
    listAllRuns:   (params = {}) => {
      const q = new URLSearchParams(params).toString()
      return request('GET', `/runs${q ? '?' + q : ''}`)
    },
    listAgentRuns: (agentId, params = {}) => {
      const q = new URLSearchParams(params).toString()
      return request('GET', `/agents/${agentId}/runs${q ? '?' + q : ''}`)
    },
    getRun:        (agentId, runId) => request('GET', `/agents/${agentId}/runs/${runId}`),
  }
}

// ── Evals ─────────────────────────────────────────────────────────────────────
export function useEvalsApi() {
  return {
    listEvals:  (agentId)         => request('GET',    `/agents/${agentId}/evals`),
    createEval: (agentId, body)   => request('POST',   `/agents/${agentId}/evals`, body),
    getEval:    (agentId, evalId) => request('GET',    `/agents/${agentId}/evals/${evalId}`),
    deleteEval: (agentId, evalId) => request('DELETE', `/agents/${agentId}/evals/${evalId}`),
  }
}
