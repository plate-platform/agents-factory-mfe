import { createRouter, createWebHistory } from 'vue-router'

const isEmbedded = window.self !== window.top || window.__PLATE_SHELL__ === true
const base = isEmbedded ? '/agents' : '/'

const router = createRouter({
  history: createWebHistory(base),
  routes: [
    {
      path: '/',
      redirect: '/dashboard'
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('../views/DashboardView.vue'),
      meta: { title: 'Agent Factory' }
    },
    {
      path: '/catalog',
      name: 'catalog',
      component: () => import('../views/CatalogView.vue'),
      meta: { title: 'Agent Templates' }
    },
    {
      path: '/create',
      name: 'create',
      component: () => import('../views/CreateWizardView.vue'),
      meta: { title: 'Create Agent' }
    },
    {
      path: '/agents/:id',
      name: 'agent-detail',
      component: () => import('../views/AgentDetailView.vue'),
      meta: { title: 'Agent Detail' }
    },
    {
      path: '/observability',
      name: 'observability',
      component: () => import('../views/ObservabilityView.vue'),
      meta: { title: 'Observability' }
    },
  ]
})

router.afterEach((to) => {
  if (isEmbedded && window.parent !== window) {
    window.parent.postMessage({
      type: 'plate:mfe:route-change',
      mfe: 'agents',
      path: base.replace(/\/$/, '') + to.fullPath
    }, '*')
  }
})

export default router
