import { createRouter, createWebHistory } from 'vue-router'

const isEmbedded = window.self !== window.top || window.__PLATE_SHELL__ === true
const base = isEmbedded ? '/agents' : '/'

export const NAV_ITEMS = [
  { label: 'Dashboard',     path: '/dashboard',     icon: 'grid' },
  { label: 'Providers',     path: '/providers',     icon: 'cloud' },
  { label: 'Teams',         path: '/teams',         icon: 'users' },
  { label: 'Tools',         path: '/tools',         icon: 'wrench' },
  { label: 'Governance',    path: '/governance',    icon: 'shield' },
  { label: 'Observability', path: '/observability', icon: 'chart' },
]

const router = createRouter({
  history: createWebHistory(base),
  routes: [
    { path: '/', redirect: '/dashboard' },

    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('../views/DashboardView.vue'),
      meta: { title: 'Agent Factory' },
    },
    {
      path: '/providers',
      name: 'providers',
      component: () => import('../views/ProvidersView.vue'),
      meta: { title: 'Providers' },
    },
    {
      path: '/teams',
      name: 'teams',
      component: () => import('../views/TeamsView.vue'),
      meta: { title: 'Teams' },
    },
    {
      path: '/tools',
      name: 'tools',
      component: () => import('../views/ToolsView.vue'),
      meta: { title: 'Tool Catalog' },
    },
    {
      path: '/catalog',
      name: 'catalog',
      component: () => import('../views/CatalogView.vue'),
      meta: { title: 'Templates' },
    },
    {
      path: '/create',
      name: 'create',
      component: () => import('../views/CreateWizardView.vue'),
      meta: { title: 'Create Agent' },
    },
    {
      path: '/agents/:id',
      name: 'agent-detail',
      component: () => import('../views/AgentDetailView.vue'),
      meta: { title: 'Agent Detail' },
    },
    {
      path: '/governance',
      name: 'governance',
      component: () => import('../views/GovernanceView.vue'),
      meta: { title: 'Governance' },
    },
    {
      path: '/governance/policies',
      name: 'governance-policies',
      component: () => import('../views/GovernancePoliciesView.vue'),
      meta: { title: 'TokenQuota & Livelocks' },
    },
    {
      path: '/observability',
      name: 'observability',
      component: () => import('../views/ObservabilityView.vue'),
      meta: { title: 'Observability' },
    },
  ],
})

router.afterEach((to) => {
  if (isEmbedded && window.parent !== window) {
    window.parent.postMessage({
      type: 'plate:mfe:route-change',
      mfe: 'agents',
      path: base.replace(/\/$/, '') + to.fullPath,
    }, '*')
  }
})

export default router
