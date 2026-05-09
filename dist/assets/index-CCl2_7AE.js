import { importShared } from './__federation_fn_import-DyQoIDrM.js';
import _sfc_main from './__federation_expose_AgentsApp-DMrDThEZ.js';

const scriptRel = /* @__PURE__ */ (function detectScriptRel() {
	const relList = typeof document !== "undefined" && document.createElement("link").relList;
	return relList && relList.supports && relList.supports("modulepreload") ? "modulepreload" : "preload";
})();const assetsURL = function(dep) { return "/"+dep };const seen = {};const __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (true               && deps && deps.length > 0) {
		document.getElementsByTagName("link");
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises$2) {
			return Promise.all(promises$2.map((p) => Promise.resolve(p).then((value$1) => ({
				status: "fulfilled",
				value: value$1
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		promise = allSettled(deps.map((dep) => {
			dep = assetsURL(dep);
			if (dep in seen) return;
			seen[dep] = true;
			const isCss = dep.endsWith(".css");
			const cssSelector = isCss ? "[rel=\"stylesheet\"]" : "";
			if (document.querySelector(`link[href="${dep}"]${cssSelector}`)) return;
			const link = document.createElement("link");
			link.rel = isCss ? "stylesheet" : scriptRel;
			if (!isCss) link.as = "script";
			link.crossOrigin = "";
			link.href = dep;
			if (cspNonce) link.setAttribute("nonce", cspNonce);
			document.head.appendChild(link);
			if (isCss) return new Promise((res, rej) => {
				link.addEventListener("load", res);
				link.addEventListener("error", () => rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`)));
			});
		}));
	}
	function handlePreloadError(err$2) {
		const e$1 = new Event("vite:preloadError", { cancelable: true });
		e$1.payload = err$2;
		window.dispatchEvent(e$1);
		if (!e$1.defaultPrevented) throw err$2;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};

const {createRouter,createWebHistory} = await importShared('vue-router');


const isEmbedded = window.self !== window.top || window.__PLATE_SHELL__ === true;
const base = isEmbedded ? '/agents' : '/';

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
      component: () => __vitePreload(() => import('./DashboardView-B9Da8yJ0.js'),true              ?[]:void 0),
      meta: { title: 'Agent Factory' }
    },
    {
      path: '/catalog',
      name: 'catalog',
      component: () => __vitePreload(() => import('./CatalogView-Di8IHs4g.js'),true              ?[]:void 0),
      meta: { title: 'Agent Templates' }
    },
    {
      path: '/create',
      name: 'create',
      component: () => __vitePreload(() => import('./CreateWizardView-DqLzNAeH.js'),true              ?[]:void 0),
      meta: { title: 'Create Agent' }
    },
    {
      path: '/agents/:id',
      name: 'agent-detail',
      component: () => __vitePreload(() => import('./AgentDetailView-Bcq9IqXa.js'),true              ?[]:void 0),
      meta: { title: 'Agent Detail' }
    },
    {
      path: '/observability',
      name: 'observability',
      component: () => __vitePreload(() => import('./ObservabilityView-CEs2v_gt.js'),true              ?[]:void 0),
      meta: { title: 'Observability' }
    },
  ]
});

router.afterEach((to) => {
  if (isEmbedded && window.parent !== window) {
    window.parent.postMessage({
      type: 'plate:mfe:route-change',
      mfe: 'agents',
      path: base.replace(/\/$/, '') + to.fullPath
    }, '*');
  }
});

const {ref,computed} = await importShared('vue');


const isDark = ref(false);

function useDarkMode() {
  const config = window.__PLATE_CONFIG__ || {};
  const isFeatureEnabled = computed(() => config.ENABLE_DARK_MODE !== false);

  function init() {
    if (!isFeatureEnabled.value) return
    const stored = localStorage.getItem('plate_theme');
    if (stored === 'light') {
      isDark.value = false;
      document.documentElement.classList.remove('dark');
    } else if (stored === 'system') {
      isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (isDark.value) document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    } else {
      isDark.value = true;
      document.documentElement.classList.add('dark');
    }
  }

  function toggle() {
    isDark.value = !isDark.value;
    if (isDark.value) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('plate_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('plate_theme', 'light');
    }
  }

  return { isDark, isFeatureEnabled, init, toggle }
}

const {createApp} = await importShared('vue');

const { init: initDarkMode } = useDarkMode();
initDarkMode();

window.addEventListener('message', (event) => {
  if (!event.origin.includes('localhost')) return

  if (event.data?.type === 'plate:permissions:changed') {
    window.__PLATE_USER_PERMISSIONS__ = event.data.permissions;
    window.dispatchEvent(new CustomEvent('plate:permissions:updated', { detail: event.data.permissions }));
  }

  if (event.data?.type === 'plate:auth:token') {
    window.__PLATE_AUTH_TOKEN__ = event.data.token;
    localStorage.setItem('plate_auth_token', event.data.token);
  }
});

const app = createApp(_sfc_main);
app.use(router);
app.mount('#app');
