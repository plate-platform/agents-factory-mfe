import { importShared } from './__federation_fn_import-DyQoIDrM.js';
import { M as MOCK_AGENTS } from './mockAgents-CC8XQzOB.js';

const {createElementVNode:_createElementVNode,openBlock:_openBlock,createElementBlock:_createElementBlock,createTextVNode:_createTextVNode,unref:_unref,withCtx:_withCtx,createVNode:_createVNode,toDisplayString:_toDisplayString,vModelSelect:_vModelSelect,withDirectives:_withDirectives,renderList:_renderList,Fragment:_Fragment,normalizeClass:_normalizeClass,normalizeStyle:_normalizeStyle,createCommentVNode:_createCommentVNode} = await importShared('vue');


const _hoisted_1 = { class: "page-container" };
const _hoisted_2 = { class: "mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" };
const _hoisted_3 = { class: "flex items-center gap-2" };
const _hoisted_4 = { class: "grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children" };
const _hoisted_5 = { class: "stat-card text-indigo-600 dark:text-indigo-400" };
const _hoisted_6 = { class: "stat-value tabular-nums" };
const _hoisted_7 = { class: "text-xs text-slate-400 mt-1" };
const _hoisted_8 = { class: "stat-card text-emerald-600 dark:text-emerald-400" };
const _hoisted_9 = { class: "stat-value tabular-nums" };
const _hoisted_10 = { class: "stat-card text-amber-600 dark:text-amber-400" };
const _hoisted_11 = { class: "stat-value tabular-nums" };
const _hoisted_12 = { class: "text-xs text-slate-400 mt-1" };
const _hoisted_13 = { class: "stat-card text-purple-600 dark:text-purple-400" };
const _hoisted_14 = { class: "stat-value tabular-nums" };
const _hoisted_15 = { class: "card p-0 overflow-hidden" };
const _hoisted_16 = { class: "px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between" };
const _hoisted_17 = { class: "flex items-center gap-2" };
const _hoisted_18 = { class: "divide-y divide-slate-100 dark:divide-slate-800" };
const _hoisted_19 = ["onClick"];
const _hoisted_20 = { class: "flex-shrink-0" };
const _hoisted_21 = { class: "flex-1 min-w-0" };
const _hoisted_22 = { class: "flex items-center gap-2 mb-0.5" };
const _hoisted_23 = { class: "font-medium text-slate-900 dark:text-white text-sm" };
const _hoisted_24 = { class: "text-xs text-slate-500 dark:text-slate-400 truncate" };
const _hoisted_25 = { class: "hidden md:block flex-shrink-0 w-40" };
const _hoisted_26 = { class: "text-sm font-mono text-slate-700 dark:text-slate-300 truncate" };
const _hoisted_27 = { class: "hidden lg:block flex-shrink-0 w-28 text-right" };
const _hoisted_28 = { class: "text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-300" };
const _hoisted_29 = { class: "hidden lg:block flex-shrink-0 w-28 text-right" };
const _hoisted_30 = { class: "flex items-center justify-end gap-1" };
const _hoisted_31 = { class: "text-xs text-slate-400" };
const _hoisted_32 = { class: "mt-1 w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden" };
const _hoisted_33 = { class: "hidden xl:block flex-shrink-0 w-28 text-right" };
const _hoisted_34 = { class: "badge badge-neutral text-[10px]" };
const _hoisted_35 = {
  key: 0,
  class: "px-6 py-12 text-center"
};

const {ref,computed} = await importShared('vue');

const {useRouter,RouterLink} = await importShared('vue-router');


const _sfc_main = {
  __name: 'DashboardView',
  setup(__props) {

const router = useRouter();
const filter = ref('all');

const filteredAgents = computed(() => {
  if (filter.value === 'all') return MOCK_AGENTS
  return MOCK_AGENTS.filter(a => a.status === filter.value)
});

const stats = computed(() => ({
  total: MOCK_AGENTS.length,
  active: MOCK_AGENTS.filter(a => a.status === 'active').length,
  invocationsMtd: MOCK_AGENTS.reduce((s, a) => s + a.invocations, 0),
  costMtd: MOCK_AGENTS.reduce((s, a) => s + a.costMtd, 0),
  costCap: MOCK_AGENTS.reduce((s, a) => s + a.costCap, 0),
  avgErrorRate: (MOCK_AGENTS.filter(a => a.status === 'active').reduce((s, a) => s + a.errorRate, 0) / Math.max(1, MOCK_AGENTS.filter(a => a.status === 'active').length)).toFixed(1),
}));

function statusDot(status) {
  return {
    active: 'bg-emerald-500',
    inactive: 'bg-slate-300 dark:bg-slate-600',
    draft: 'bg-amber-400',
  }[status] || 'bg-slate-300'
}

function statusBadge(status) {
  return {
    active: 'badge-success',
    inactive: 'badge-neutral',
    draft: 'badge-warning',
  }[status] || 'badge-neutral'
}

function costPct(agent) {
  if (!agent.costCap) return 0
  return Math.min(100, (agent.costMtd / agent.costCap) * 100)
}

function costColor(agent) {
  const pct = costPct(agent);
  if (pct >= 90) return 'text-red-600 dark:text-red-400'
  if (pct >= 70) return 'text-amber-600 dark:text-amber-400'
  return 'text-slate-700 dark:text-slate-300'
}

function costBarColor(agent) {
  const pct = costPct(agent);
  if (pct >= 90) return 'bg-red-500'
  if (pct >= 70) return 'bg-amber-500'
  return 'bg-emerald-500'
}

function goToAgent(id) {
  router.push(`/agents/${id}`);
}

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      _cache[3] || (_cache[3] = _createElementVNode("div", null, [
        _createElementVNode("h1", { class: "text-2xl font-bold text-slate-900 dark:text-white" }, "Agent Factory"),
        _createElementVNode("p", { class: "mt-1 text-sm text-slate-500 dark:text-slate-400" }, "Build, deploy, and govern AI agents without AWS cognitive load")
      ], -1)),
      _createElementVNode("div", _hoisted_3, [
        _createVNode(_unref(RouterLink), {
          to: "/catalog",
          class: "btn btn-secondary text-sm"
        }, {
          default: _withCtx(() => [...(_cache[1] || (_cache[1] = [
            _createElementVNode("svg", {
              class: "w-4 h-4",
              fill: "none",
              stroke: "currentColor",
              viewBox: "0 0 24 24"
            }, [
              _createElementVNode("path", {
                "stroke-linecap": "round",
                "stroke-linejoin": "round",
                "stroke-width": "2",
                d: "M4 6h16M4 10h16M4 14h16M4 18h16"
              })
            ], -1),
            _createTextVNode(" Browse Templates ", -1)
          ]))]),
          _: 1
        }),
        _createVNode(_unref(RouterLink), {
          to: "/create",
          class: "btn btn-primary text-sm"
        }, {
          default: _withCtx(() => [...(_cache[2] || (_cache[2] = [
            _createElementVNode("svg", {
              class: "w-4 h-4",
              fill: "none",
              stroke: "currentColor",
              viewBox: "0 0 24 24"
            }, [
              _createElementVNode("path", {
                "stroke-linecap": "round",
                "stroke-linejoin": "round",
                "stroke-width": "2",
                d: "M12 4v16m8-8H4"
              })
            ], -1),
            _createTextVNode(" New Agent ", -1)
          ]))]),
          _: 1
        })
      ])
    ]),
    _createElementVNode("div", _hoisted_4, [
      _createElementVNode("div", _hoisted_5, [
        _cache[4] || (_cache[4] = _createElementVNode("div", { class: "stat-label" }, "Total Agents", -1)),
        _createElementVNode("div", _hoisted_6, _toDisplayString(stats.value.total), 1),
        _createElementVNode("div", _hoisted_7, _toDisplayString(stats.value.active) + " active", 1)
      ]),
      _createElementVNode("div", _hoisted_8, [
        _cache[5] || (_cache[5] = _createElementVNode("div", { class: "stat-label" }, "Invocations (MTD)", -1)),
        _createElementVNode("div", _hoisted_9, _toDisplayString((stats.value.invocationsMtd / 1000).toFixed(1)) + "k", 1),
        _cache[6] || (_cache[6] = _createElementVNode("div", { class: "text-xs text-slate-400 mt-1" }, "across all agents", -1))
      ]),
      _createElementVNode("div", _hoisted_10, [
        _cache[7] || (_cache[7] = _createElementVNode("div", { class: "stat-label" }, "Cost (MTD)", -1)),
        _createElementVNode("div", _hoisted_11, "$" + _toDisplayString(stats.value.costMtd.toFixed(2)), 1),
        _createElementVNode("div", _hoisted_12, "of $" + _toDisplayString(stats.value.costCap) + " cap", 1)
      ]),
      _createElementVNode("div", _hoisted_13, [
        _cache[8] || (_cache[8] = _createElementVNode("div", { class: "stat-label" }, "Avg Error Rate", -1)),
        _createElementVNode("div", _hoisted_14, _toDisplayString(stats.value.avgErrorRate) + "%", 1),
        _cache[9] || (_cache[9] = _createElementVNode("div", { class: "text-xs text-slate-400 mt-1" }, "last 7 days", -1))
      ])
    ]),
    _createElementVNode("div", _hoisted_15, [
      _createElementVNode("div", _hoisted_16, [
        _cache[11] || (_cache[11] = _createElementVNode("h2", { class: "text-base font-semibold text-slate-900 dark:text-white" }, "My Agents", -1)),
        _createElementVNode("div", _hoisted_17, [
          _withDirectives(_createElementVNode("select", {
            "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((filter).value = $event)),
            class: "text-sm border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"
          }, [...(_cache[10] || (_cache[10] = [
            _createElementVNode("option", { value: "all" }, "All Status", -1),
            _createElementVNode("option", { value: "active" }, "Active", -1),
            _createElementVNode("option", { value: "inactive" }, "Inactive", -1),
            _createElementVNode("option", { value: "draft" }, "Draft", -1)
          ]))], 512), [
            [_vModelSelect, filter.value]
          ])
        ])
      ]),
      _createElementVNode("div", _hoisted_18, [
        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(filteredAgents.value, (agent) => {
          return (_openBlock(), _createElementBlock("div", {
            key: agent.id,
            class: "table-row px-6 py-4 flex items-center gap-4 cursor-pointer",
            onClick: $event => (goToAgent(agent.id))
          }, [
            _createElementVNode("div", _hoisted_20, [
              _createElementVNode("div", {
                class: _normalizeClass(['w-2.5 h-2.5 rounded-full', statusDot(agent.status)])
              }, null, 2)
            ]),
            _createElementVNode("div", _hoisted_21, [
              _createElementVNode("div", _hoisted_22, [
                _createElementVNode("span", _hoisted_23, _toDisplayString(agent.name), 1),
                _createElementVNode("span", {
                  class: _normalizeClass(['badge text-[10px]', statusBadge(agent.status)])
                }, _toDisplayString(agent.status), 3)
              ]),
              _createElementVNode("p", _hoisted_24, _toDisplayString(agent.description), 1)
            ]),
            _createElementVNode("div", _hoisted_25, [
              _cache[12] || (_cache[12] = _createElementVNode("div", { class: "text-xs text-slate-500 dark:text-slate-400 mb-0.5" }, "Model", -1)),
              _createElementVNode("div", _hoisted_26, _toDisplayString(agent.baseModel), 1)
            ]),
            _createElementVNode("div", _hoisted_27, [
              _cache[13] || (_cache[13] = _createElementVNode("div", { class: "text-xs text-slate-500 dark:text-slate-400 mb-0.5" }, "Invocations", -1)),
              _createElementVNode("div", _hoisted_28, _toDisplayString(agent.invocations.toLocaleString()), 1)
            ]),
            _createElementVNode("div", _hoisted_29, [
              _cache[14] || (_cache[14] = _createElementVNode("div", { class: "text-xs text-slate-500 dark:text-slate-400 mb-0.5" }, "Cost MTD", -1)),
              _createElementVNode("div", _hoisted_30, [
                _createElementVNode("span", {
                  class: _normalizeClass(["text-sm font-semibold tabular-nums", costColor(agent)])
                }, " $" + _toDisplayString(agent.costMtd.toFixed(2)), 3),
                _createElementVNode("span", _hoisted_31, "/ $" + _toDisplayString(agent.costCap), 1)
              ]),
              _createElementVNode("div", _hoisted_32, [
                _createElementVNode("div", {
                  style: _normalizeStyle({ width: costPct(agent) + '%' }),
                  class: _normalizeClass(['h-full rounded-full transition-all duration-500', costBarColor(agent)])
                }, null, 6)
              ])
            ]),
            _createElementVNode("div", _hoisted_33, [
              _createElementVNode("span", _hoisted_34, _toDisplayString(agent.team), 1)
            ]),
            _cache[15] || (_cache[15] = _createElementVNode("svg", {
              class: "w-4 h-4 text-slate-300 dark:text-slate-600 flex-shrink-0",
              fill: "none",
              stroke: "currentColor",
              viewBox: "0 0 24 24"
            }, [
              _createElementVNode("path", {
                "stroke-linecap": "round",
                "stroke-linejoin": "round",
                "stroke-width": "2",
                d: "M9 5l7 7-7 7"
              })
            ], -1))
          ], 8, _hoisted_19))
        }), 128))
      ]),
      (filteredAgents.value.length === 0)
        ? (_openBlock(), _createElementBlock("div", _hoisted_35, [...(_cache[16] || (_cache[16] = [
            _createElementVNode("div", { class: "w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3" }, [
              _createElementVNode("svg", {
                class: "w-6 h-6 text-slate-400",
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
            ], -1),
            _createElementVNode("p", { class: "text-slate-500 dark:text-slate-400 text-sm" }, "No agents match this filter", -1)
          ]))]))
        : _createCommentVNode("", true)
    ])
  ]))
}
}

};

export { _sfc_main as default };
