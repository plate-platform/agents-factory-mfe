import { importShared } from './__federation_fn_import-DyQoIDrM.js';
import { a as MOCK_CATALOG } from './mockAgents-CC8XQzOB.js';

const {createTextVNode:_createTextVNode,unref:_unref,withCtx:_withCtx,createVNode:_createVNode,createElementVNode:_createElementVNode,renderList:_renderList,Fragment:_Fragment,openBlock:_openBlock,createElementBlock:_createElementBlock,toDisplayString:_toDisplayString,normalizeClass:_normalizeClass,createCommentVNode:_createCommentVNode,withModifiers:_withModifiers} = await importShared('vue');


const _hoisted_1 = { class: "page-container" };
const _hoisted_2 = { class: "mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" };
const _hoisted_3 = { class: "flex items-center gap-2 mb-1" };
const _hoisted_4 = { class: "flex gap-2 mb-6 flex-wrap" };
const _hoisted_5 = ["onClick"];
const _hoisted_6 = { class: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children" };
const _hoisted_7 = ["onClick"];
const _hoisted_8 = { class: "flex items-start justify-between" };
const _hoisted_9 = { class: "flex items-center gap-3" };
const _hoisted_10 = { class: "text-3xl" };
const _hoisted_11 = { class: "flex items-center gap-2" };
const _hoisted_12 = { class: "font-semibold text-slate-900 dark:text-white text-sm" };
const _hoisted_13 = {
  key: 0,
  class: "badge badge-indigo text-[10px]"
};
const _hoisted_14 = { class: "text-[11px] text-slate-500 dark:text-slate-400 mt-0.5" };
const _hoisted_15 = { class: "text-xs text-slate-400" };
const _hoisted_16 = { class: "text-sm text-slate-600 dark:text-slate-400 flex-1" };
const _hoisted_17 = { class: "space-y-2" };
const _hoisted_18 = { class: "flex items-center gap-2" };
const _hoisted_19 = { class: "badge badge-neutral text-[10px] font-mono" };
const _hoisted_20 = { class: "flex items-center gap-2 flex-wrap" };
const _hoisted_21 = {
  key: 0,
  class: "text-[10px] text-slate-400"
};
const _hoisted_22 = {
  key: 1,
  class: "text-[10px] text-slate-400 italic"
};
const _hoisted_23 = {
  key: 0,
  class: "flex items-center gap-2 flex-wrap"
};
const _hoisted_24 = {
  key: 0,
  class: "text-[10px] text-slate-400"
};
const _hoisted_25 = { class: "pt-3 border-t border-slate-100 dark:border-slate-800" };

const {ref,computed} = await importShared('vue');

const {useRouter,RouterLink} = await importShared('vue-router');


const _sfc_main = {
  __name: 'CatalogView',
  setup(__props) {

const router = useRouter();
const activeCategory = ref('All');

const categories = computed(() => ['All', ...new Set(MOCK_CATALOG.map(t => t.category))]);

const filteredCatalog = computed(() => {
  if (activeCategory.value === 'All') return MOCK_CATALOG
  return MOCK_CATALOG.filter(t => t.category === activeCategory.value)
});

function selectTemplate(tpl) {
  router.push({ path: '/create', query: { template: tpl.id } });
}

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      _createElementVNode("div", null, [
        _createElementVNode("div", _hoisted_3, [
          _createVNode(_unref(RouterLink), {
            to: "/dashboard",
            class: "text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          }, {
            default: _withCtx(() => [...(_cache[1] || (_cache[1] = [
              _createTextVNode("Dashboard", -1)
            ]))]),
            _: 1
          }),
          _cache[2] || (_cache[2] = _createElementVNode("span", { class: "text-slate-300 dark:text-slate-600" }, "/", -1)),
          _cache[3] || (_cache[3] = _createElementVNode("span", { class: "text-sm text-slate-700 dark:text-slate-300 font-medium" }, "Catalog", -1))
        ]),
        _cache[4] || (_cache[4] = _createElementVNode("h1", { class: "text-2xl font-bold text-slate-900 dark:text-white" }, "Agent Templates", -1)),
        _cache[5] || (_cache[5] = _createElementVNode("p", { class: "mt-1 text-sm text-slate-500 dark:text-slate-400" }, "Pre-built agent blueprints for common platform use cases", -1))
      ])
    ]),
    _createElementVNode("div", _hoisted_4, [
      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(categories.value, (cat) => {
        return (_openBlock(), _createElementBlock("button", {
          key: cat,
          onClick: $event => (activeCategory.value = cat),
          class: _normalizeClass([
          'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
          activeCategory.value === cat
            ? 'bg-indigo-600 text-white'
            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600'
        ])
        }, _toDisplayString(cat), 11, _hoisted_5))
      }), 128))
    ]),
    _createElementVNode("div", _hoisted_6, [
      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(filteredCatalog.value, (tpl) => {
        return (_openBlock(), _createElementBlock("div", {
          key: tpl.id,
          class: "card-interactive flex flex-col gap-4",
          onClick: $event => (selectTemplate(tpl))
        }, [
          _createElementVNode("div", _hoisted_8, [
            _createElementVNode("div", _hoisted_9, [
              _createElementVNode("div", _hoisted_10, _toDisplayString(tpl.icon), 1),
              _createElementVNode("div", null, [
                _createElementVNode("div", _hoisted_11, [
                  _createElementVNode("h3", _hoisted_12, _toDisplayString(tpl.name), 1),
                  (tpl.recommended)
                    ? (_openBlock(), _createElementBlock("span", _hoisted_13, "Recommended"))
                    : _createCommentVNode("", true)
                ]),
                _createElementVNode("p", _hoisted_14, _toDisplayString(tpl.category), 1)
              ])
            ]),
            _createElementVNode("span", _hoisted_15, _toDisplayString(tpl.usedBy) + " teams", 1)
          ]),
          _createElementVNode("p", _hoisted_16, _toDisplayString(tpl.description), 1),
          _createElementVNode("div", _hoisted_17, [
            _createElementVNode("div", _hoisted_18, [
              _cache[6] || (_cache[6] = _createElementVNode("span", { class: "text-[10px] font-semibold text-slate-400 uppercase tracking-wide w-14" }, "Model", -1)),
              _createElementVNode("span", _hoisted_19, _toDisplayString(tpl.defaultModel), 1)
            ]),
            _createElementVNode("div", _hoisted_20, [
              _cache[7] || (_cache[7] = _createElementVNode("span", { class: "text-[10px] font-semibold text-slate-400 uppercase tracking-wide w-14" }, "Tools", -1)),
              (tpl.defaultTools.length)
                ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(tpl.defaultTools.slice(0, 3), (t) => {
                      return (_openBlock(), _createElementBlock("span", {
                        key: t,
                        class: "badge badge-info text-[10px]"
                      }, _toDisplayString(t), 1))
                    }), 128)),
                    (tpl.defaultTools.length > 3)
                      ? (_openBlock(), _createElementBlock("span", _hoisted_21, "+" + _toDisplayString(tpl.defaultTools.length - 3), 1))
                      : _createCommentVNode("", true)
                  ], 64))
                : (_openBlock(), _createElementBlock("span", _hoisted_22, "None (blank)"))
            ]),
            (tpl.defaultGuardrails.length)
              ? (_openBlock(), _createElementBlock("div", _hoisted_23, [
                  _cache[8] || (_cache[8] = _createElementVNode("span", { class: "text-[10px] font-semibold text-slate-400 uppercase tracking-wide w-14" }, "Guards", -1)),
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(tpl.defaultGuardrails.slice(0, 2), (g) => {
                    return (_openBlock(), _createElementBlock("span", {
                      key: g,
                      class: "badge badge-warning text-[10px]"
                    }, _toDisplayString(g), 1))
                  }), 128)),
                  (tpl.defaultGuardrails.length > 2)
                    ? (_openBlock(), _createElementBlock("span", _hoisted_24, "+" + _toDisplayString(tpl.defaultGuardrails.length - 2), 1))
                    : _createCommentVNode("", true)
                ]))
              : _createCommentVNode("", true)
          ]),
          _createElementVNode("div", _hoisted_25, [
            _createVNode(_unref(RouterLink), {
              to: { path: '/create', query: { template: tpl.id } },
              class: "btn btn-primary w-full text-sm py-2",
              onClick: _cache[0] || (_cache[0] = _withModifiers(() => {}, ["stop"]))
            }, {
              default: _withCtx(() => [...(_cache[9] || (_cache[9] = [
                _createTextVNode(" Use this template ", -1)
              ]))]),
              _: 1
            }, 8, ["to"])
          ])
        ], 8, _hoisted_7))
      }), 128))
    ])
  ]))
}
}

};

export { _sfc_main as default };
