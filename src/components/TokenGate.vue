<template>
  <div v-if="!hasToken" class="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 p-4">
    <div class="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 space-y-6 shadow-xl">
      <div class="text-center">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg mb-4">
          <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-1">Agent Factory</h1>
        <p class="text-slate-500 dark:text-slate-400 text-sm">Standalone Mode — Authentication Required</p>
      </div>

      <div v-if="error" class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
        <p class="text-sm text-red-800 dark:text-red-300">{{ error }}</p>
      </div>

      <div v-if="loading" class="text-center py-8">
        <div class="inline-flex items-center gap-3">
          <svg class="animate-spin h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span class="text-slate-600 dark:text-slate-300 font-medium">{{ loadingMessage }}</span>
        </div>
      </div>

      <div v-else>
        <button @click="handleOAuthLogin" class="btn btn-primary w-full py-3 text-base">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
          </svg>
          Login with Authentik
        </button>
      </div>

      <p class="text-xs text-slate-400 dark:text-slate-500 text-center border-t border-slate-100 dark:border-slate-800 pt-4">
        When embedded in the Shell, authentication is automatic
      </p>
    </div>
  </div>

  <slot v-else></slot>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const error = ref('')
const loading = ref(false)
const loadingMessage = ref('')
const hasToken = ref(false)

const emit = defineEmits(['token-set'])

const getConfig = () => window.__PLATE_CONFIG__ || {}

onMounted(() => {
  window.addEventListener('message', handleTokenMessage)
  const config = getConfig()
  // If auth is disabled globally, allow access without token
  if (!config.AUTH_ENABLED) {
    hasToken.value = true
    return
  }
  if (checkExistingToken()) return
  handleOAuthCallback()
})

function handleTokenMessage(event) {
  if (!event.origin.includes('localhost')) return

  if (event.data?.type === 'plate:auth:token' && event.data?.token) {
    hasToken.value = true
    window.__PLATE_AUTH_TOKEN__ = event.data.token
    localStorage.setItem('plate_auth_token', event.data.token)
    emit('token-set', event.data.token)
  }

  if (event.data?.type === 'plate:theme:changed') {
    if (event.data.theme === 'dark') document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
  }
}

function checkExistingToken() {
  if (window.__PLATE_AUTH_TOKEN__) {
    hasToken.value = true
    emit('token-set', window.__PLATE_AUTH_TOKEN__)
    return true
  }
  const stored = localStorage.getItem('plate_auth_token')
  if (stored) {
    hasToken.value = true
    window.__PLATE_AUTH_TOKEN__ = stored
    emit('token-set', stored)
    return true
  }
  return false
}

function generateCodeVerifier() {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return btoa(String.fromCharCode(...array)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

async function generateCodeChallenge(verifier) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return btoa(String.fromCharCode(...new Uint8Array(hash))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

async function handleOAuthLogin() {
  try {
    error.value = ''
    const config = getConfig()
    const codeVerifier = generateCodeVerifier()
    const codeChallenge = await generateCodeChallenge(codeVerifier)
    const state = Math.random().toString(36).substring(7)
    sessionStorage.setItem('oauth_code_verifier', codeVerifier)
    sessionStorage.setItem('oauth_state', state)
    const authUrl = new URL(`${config.AUTH_AUTHORITY}authorize/`)
    authUrl.searchParams.set('client_id', config.AUTH_CLIENT_ID)
    authUrl.searchParams.set('redirect_uri', config.AUTH_REDIRECT_URI)
    authUrl.searchParams.set('response_type', 'code')
    authUrl.searchParams.set('scope', config.AUTH_SCOPE || 'openid profile email')
    authUrl.searchParams.set('state', state)
    authUrl.searchParams.set('code_challenge', codeChallenge)
    authUrl.searchParams.set('code_challenge_method', 'S256')
    window.location.href = authUrl.toString()
  } catch (err) {
    error.value = 'Failed to initiate login: ' + err.message
  }
}

async function handleOAuthCallback() {
  const code = route.query.code
  const state = route.query.state
  if (!code || !state) return
  try {
    loading.value = true
    loadingMessage.value = 'Completing login...'
    const config = getConfig()
    if (state !== sessionStorage.getItem('oauth_state')) throw new Error('Invalid state parameter')
    const codeVerifier = sessionStorage.getItem('oauth_code_verifier')
    if (!codeVerifier) throw new Error('Missing code verifier')
    const response = await fetch(`${config.AUTH_AUTHORITY}token/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code, redirect_uri: config.AUTH_REDIRECT_URI,
        client_id: config.AUTH_CLIENT_ID, code_verifier: codeVerifier,
      })
    })
    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      throw new Error(err.error_description || 'Token exchange failed')
    }
    const tokenData = await response.json()
    localStorage.setItem('plate_auth_token', tokenData.access_token)
    if (tokenData.refresh_token) localStorage.setItem('plate_refresh_token', tokenData.refresh_token)
    sessionStorage.removeItem('oauth_code_verifier')
    sessionStorage.removeItem('oauth_state')
    router.replace({ query: {} })
    hasToken.value = true
    emit('token-set', tokenData.access_token)
  } catch (err) {
    error.value = 'Login failed: ' + err.message
    sessionStorage.removeItem('oauth_code_verifier')
    sessionStorage.removeItem('oauth_state')
    router.replace({ query: {} })
  } finally {
    loading.value = false
    loadingMessage.value = ''
  }
}

defineExpose({
  clearToken() {
    localStorage.removeItem('plate_auth_token')
    localStorage.removeItem('plate_refresh_token')
    hasToken.value = false
    error.value = ''
  }
})
</script>
