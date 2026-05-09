import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { useDarkMode } from './composables/useDarkMode'

const { init: initDarkMode } = useDarkMode()
initDarkMode()

window.addEventListener('message', (event) => {
  if (!event.origin.includes('localhost')) return

  if (event.data?.type === 'plate:permissions:changed') {
    window.__PLATE_USER_PERMISSIONS__ = event.data.permissions
    window.dispatchEvent(new CustomEvent('plate:permissions:updated', { detail: event.data.permissions }))
  }

  if (event.data?.type === 'plate:auth:token') {
    window.__PLATE_AUTH_TOKEN__ = event.data.token
    localStorage.setItem('plate_auth_token', event.data.token)
  }
})

const app = createApp(App)
app.use(router)
app.mount('#app')
