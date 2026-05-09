import { importShared } from './__federation_fn_import-DyQoIDrM.js';

const {createElementVNode:_createElementVNode$1,openBlock:_openBlock$1,createElementBlock:_createElementBlock$1,toDisplayString:_toDisplayString$1,createCommentVNode:_createCommentVNode$1,createTextVNode:_createTextVNode$1,renderSlot:_renderSlot,createStaticVNode:_createStaticVNode} = await importShared('vue');


const _hoisted_1$1 = {
  key: 0,
  class: "min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 p-4"
};
const _hoisted_2$1 = { class: "max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 space-y-6 shadow-xl" };
const _hoisted_3$1 = {
  key: 0,
  class: "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4"
};
const _hoisted_4$1 = { class: "text-sm text-red-800 dark:text-red-300" };
const _hoisted_5 = {
  key: 1,
  class: "text-center py-8"
};
const _hoisted_6 = { class: "inline-flex items-center gap-3" };
const _hoisted_7 = { class: "text-slate-600 dark:text-slate-300 font-medium" };
const _hoisted_8 = { key: 2 };

const {ref: ref$1,onMounted: onMounted$1} = await importShared('vue');

const {useRoute: useRoute$1,useRouter} = await importShared('vue-router');



const _sfc_main$1 = {
  __name: 'TokenGate',
  emits: ['token-set'],
  setup(__props, { expose: __expose, emit: __emit }) {

const route = useRoute$1();
const router = useRouter();

const error = ref$1('');
const loading = ref$1(false);
const loadingMessage = ref$1('');
const hasToken = ref$1(false);

const emit = __emit;

const getConfig = () => window.__PLATE_CONFIG__ || {};

onMounted$1(() => {
  window.addEventListener('message', handleTokenMessage);
  if (checkExistingToken()) return
  handleOAuthCallback();
});

function handleTokenMessage(event) {
  if (!event.origin.includes('localhost')) return

  if (event.data?.type === 'plate:auth:token' && event.data?.token) {
    hasToken.value = true;
    window.__PLATE_AUTH_TOKEN__ = event.data.token;
    localStorage.setItem('plate_auth_token', event.data.token);
    emit('token-set', event.data.token);
  }

  if (event.data?.type === 'plate:theme:changed') {
    if (event.data.theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }
}

function checkExistingToken() {
  if (window.__PLATE_AUTH_TOKEN__) {
    hasToken.value = true;
    emit('token-set', window.__PLATE_AUTH_TOKEN__);
    return true
  }
  const stored = localStorage.getItem('plate_auth_token');
  if (stored) {
    hasToken.value = true;
    window.__PLATE_AUTH_TOKEN__ = stored;
    emit('token-set', stored);
    return true
  }
  return false
}

function generateCodeVerifier() {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return btoa(String.fromCharCode(...array)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

async function generateCodeChallenge(verifier) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return btoa(String.fromCharCode(...new Uint8Array(hash))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

async function handleOAuthLogin() {
  try {
    error.value = '';
    const config = getConfig();
    const codeVerifier = generateCodeVerifier();
    const codeChallenge = await generateCodeChallenge(codeVerifier);
    const state = Math.random().toString(36).substring(7);
    sessionStorage.setItem('oauth_code_verifier', codeVerifier);
    sessionStorage.setItem('oauth_state', state);
    const authUrl = new URL(`${config.AUTH_AUTHORITY}authorize/`);
    authUrl.searchParams.set('client_id', config.AUTH_CLIENT_ID);
    authUrl.searchParams.set('redirect_uri', config.AUTH_REDIRECT_URI);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', config.AUTH_SCOPE || 'openid profile email');
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('code_challenge', codeChallenge);
    authUrl.searchParams.set('code_challenge_method', 'S256');
    window.location.href = authUrl.toString();
  } catch (err) {
    error.value = 'Failed to initiate login: ' + err.message;
  }
}

async function handleOAuthCallback() {
  const code = route.query.code;
  const state = route.query.state;
  if (!code || !state) return
  try {
    loading.value = true;
    loadingMessage.value = 'Completing login...';
    const config = getConfig();
    if (state !== sessionStorage.getItem('oauth_state')) throw new Error('Invalid state parameter')
    const codeVerifier = sessionStorage.getItem('oauth_code_verifier');
    if (!codeVerifier) throw new Error('Missing code verifier')
    const response = await fetch(`${config.AUTH_AUTHORITY}token/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code, redirect_uri: config.AUTH_REDIRECT_URI,
        client_id: config.AUTH_CLIENT_ID, code_verifier: codeVerifier,
      })
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error_description || 'Token exchange failed')
    }
    const tokenData = await response.json();
    localStorage.setItem('plate_auth_token', tokenData.access_token);
    if (tokenData.refresh_token) localStorage.setItem('plate_refresh_token', tokenData.refresh_token);
    sessionStorage.removeItem('oauth_code_verifier');
    sessionStorage.removeItem('oauth_state');
    router.replace({ query: {} });
    hasToken.value = true;
    emit('token-set', tokenData.access_token);
  } catch (err) {
    error.value = 'Login failed: ' + err.message;
    sessionStorage.removeItem('oauth_code_verifier');
    sessionStorage.removeItem('oauth_state');
    router.replace({ query: {} });
  } finally {
    loading.value = false;
    loadingMessage.value = '';
  }
}

__expose({
  clearToken() {
    localStorage.removeItem('plate_auth_token');
    localStorage.removeItem('plate_refresh_token');
    hasToken.value = false;
    error.value = '';
  }
});

return (_ctx, _cache) => {
  return (!hasToken.value)
    ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_1$1, [
        _createElementVNode$1("div", _hoisted_2$1, [
          _cache[2] || (_cache[2] = _createStaticVNode("<div class=\"text-center\"><div class=\"inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg mb-4\"><svg class=\"w-8 h-8 text-white\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\"><path stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2\"></path></svg></div><h1 class=\"text-2xl font-bold text-slate-900 dark:text-white mb-1\">Agent Factory</h1><p class=\"text-slate-500 dark:text-slate-400 text-sm\">Standalone Mode — Authentication Required</p></div>", 1)),
          (error.value)
            ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_3$1, [
                _createElementVNode$1("p", _hoisted_4$1, _toDisplayString$1(error.value), 1)
              ]))
            : _createCommentVNode$1("", true),
          (loading.value)
            ? (_openBlock$1(), _createElementBlock$1("div", _hoisted_5, [
                _createElementVNode$1("div", _hoisted_6, [
                  _cache[0] || (_cache[0] = _createElementVNode$1("svg", {
                    class: "animate-spin h-6 w-6 text-indigo-600",
                    fill: "none",
                    viewBox: "0 0 24 24"
                  }, [
                    _createElementVNode$1("circle", {
                      class: "opacity-25",
                      cx: "12",
                      cy: "12",
                      r: "10",
                      stroke: "currentColor",
                      "stroke-width": "4"
                    }),
                    _createElementVNode$1("path", {
                      class: "opacity-75",
                      fill: "currentColor",
                      d: "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    })
                  ], -1)),
                  _createElementVNode$1("span", _hoisted_7, _toDisplayString$1(loadingMessage.value), 1)
                ])
              ]))
            : (_openBlock$1(), _createElementBlock$1("div", _hoisted_8, [
                _createElementVNode$1("button", {
                  onClick: handleOAuthLogin,
                  class: "btn btn-primary w-full py-3 text-base"
                }, [...(_cache[1] || (_cache[1] = [
                  _createElementVNode$1("svg", {
                    class: "w-5 h-5",
                    fill: "none",
                    stroke: "currentColor",
                    viewBox: "0 0 24 24"
                  }, [
                    _createElementVNode$1("path", {
                      "stroke-linecap": "round",
                      "stroke-linejoin": "round",
                      "stroke-width": "2",
                      d: "M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                    })
                  ], -1),
                  _createTextVNode$1(" Login with Authentik ", -1)
                ]))])
              ])),
          _cache[3] || (_cache[3] = _createElementVNode$1("p", { class: "text-xs text-slate-400 dark:text-slate-500 text-center border-t border-slate-100 dark:border-slate-800 pt-4" }, " When embedded in the Shell, authentication is automatic ", -1))
        ])
      ]))
    : _renderSlot(_ctx.$slots, "default", { key: 1 })
}
}

};

const {createElementVNode:_createElementVNode,openBlock:_openBlock,createElementBlock:_createElementBlock,renderList:_renderList,Fragment:_Fragment,toDisplayString:_toDisplayString,createTextVNode:_createTextVNode,unref:_unref,normalizeClass:_normalizeClass,withCtx:_withCtx,createVNode:_createVNode,createCommentVNode:_createCommentVNode,createBlock:_createBlock} = await importShared('vue');


const _hoisted_1 = { class: "min-h-screen bg-slate-50 dark:bg-slate-950" };
const _hoisted_2 = {
  key: 0,
  class: "bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-6 py-3 flex items-center justify-between"
};
const _hoisted_3 = { class: "flex items-center gap-1" };
const _hoisted_4 = { class: "animate-fade-in" };

const {ref,computed,onMounted} = await importShared('vue');

const {RouterLink,RouterView,useRoute} = await importShared('vue-router');


const _sfc_main = {
  __name: 'App',
  setup(__props) {

useRoute();
const isEmbeddedInShell = ref(false);

onMounted(() => {
  const isInIframe = window.self !== window.top;
  const hasToken = !!window.__PLATE_AUTH_TOKEN__;
  isEmbeddedInShell.value = isInIframe || hasToken || window.__PLATE_SHELL__ === true;
});

const isStandalone = computed(() => !isEmbeddedInShell.value);

const navItems = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Catalog', path: '/catalog' },
  { label: 'Observability', path: '/observability' },
];

return (_ctx, _cache) => {
  return (_openBlock(), _createBlock(_sfc_main$1, null, {
    default: _withCtx(() => [
      _createElementVNode("div", _hoisted_1, [
        (isStandalone.value)
          ? (_openBlock(), _createElementBlock("nav", _hoisted_2, [
              _cache[0] || (_cache[0] = _createElementVNode("div", { class: "flex items-center gap-3" }, [
                _createElementVNode("div", { class: "w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center" }, [
                  _createElementVNode("svg", {
                    class: "w-4 h-4 text-white",
                    fill: "none",
                    stroke: "currentColor",
                    viewBox: "0 0 24 24"
                  }, [
                    _createElementVNode("path", {
                      "stroke-linecap": "round",
                      "stroke-linejoin": "round",
                      "stroke-width": "2",
                      d: "M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2"
                    })
                  ])
                ]),
                _createElementVNode("span", { class: "font-semibold text-slate-900 dark:text-white" }, "Agent Factory")
              ], -1)),
              _createElementVNode("div", _hoisted_3, [
                (_openBlock(), _createElementBlock(_Fragment, null, _renderList(navItems, (item) => {
                  return _createVNode(_unref(RouterLink), {
                    key: item.path,
                    to: item.path,
                    class: _normalizeClass([
              'nav-link text-sm',
              _ctx.$route.path === item.path || _ctx.$route.path.startsWith(item.path + '/') ? 'nav-link-active' : 'nav-link-inactive'
            ])
                  }, {
                    default: _withCtx(() => [
                      _createTextVNode(_toDisplayString(item.label), 1)
                    ]),
                    _: 2
                  }, 1032, ["to", "class"])
                }), 64))
              ])
            ]))
          : _createCommentVNode("", true),
        _createElementVNode("main", _hoisted_4, [
          _createVNode(_unref(RouterView))
        ])
      ])
    ]),
    _: 1
  }))
}
}

};

export { _sfc_main as default };
