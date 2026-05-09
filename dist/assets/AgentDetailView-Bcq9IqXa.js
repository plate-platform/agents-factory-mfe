import { importShared } from './__federation_fn_import-DyQoIDrM.js';
import { M as MOCK_AGENTS, d as MOCK_TRACE_LOGS } from './mockAgents-CC8XQzOB.js';

const {createElementVNode:_createElementVNode,openBlock:_openBlock,createElementBlock:_createElementBlock,createCommentVNode:_createCommentVNode,createTextVNode:_createTextVNode,unref:_unref,withCtx:_withCtx,createVNode:_createVNode,toDisplayString:_toDisplayString,normalizeClass:_normalizeClass,normalizeStyle:_normalizeStyle,renderList:_renderList,Fragment:_Fragment} = await importShared('vue');


const _hoisted_1 = { class: "page-container" };
const _hoisted_2 = { key: 0 };
const _hoisted_3 = { class: "flex items-center gap-2 mb-6" };
const _hoisted_4 = { class: "text-sm font-medium text-slate-700 dark:text-slate-300" };
const _hoisted_5 = { class: "flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8" };
const _hoisted_6 = { class: "flex items-center gap-4" };
const _hoisted_7 = { class: "flex items-center gap-2" };
const _hoisted_8 = { class: "text-2xl font-bold text-slate-900 dark:text-white" };
const _hoisted_9 = { class: "text-sm text-slate-500 dark:text-slate-400 mt-0.5" };
const _hoisted_10 = { class: "flex items-center gap-2 flex-shrink-0" };
const _hoisted_11 = { class: "grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children" };
const _hoisted_12 = { class: "stat-card text-indigo-600 dark:text-indigo-400" };
const _hoisted_13 = { class: "stat-value tabular-nums" };
const _hoisted_14 = { class: "stat-card text-emerald-600 dark:text-emerald-400" };
const _hoisted_15 = { class: "stat-value tabular-nums" };
const _hoisted_16 = { class: "stat-value tabular-nums" };
const _hoisted_17 = { class: "text-xs text-slate-400 mt-1" };
const _hoisted_18 = { class: "mt-2 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden" };
const _hoisted_19 = { class: "stat-value tabular-nums" };
const _hoisted_20 = { class: "grid grid-cols-1 lg:grid-cols-3 gap-6" };
const _hoisted_21 = { class: "lg:col-span-1 space-y-4" };
const _hoisted_22 = { class: "card space-y-4" };
const _hoisted_23 = { class: "badge badge-neutral font-mono" };
const _hoisted_24 = { class: "font-mono text-sm text-slate-700 dark:text-slate-300" };
const _hoisted_25 = { class: "badge badge-neutral" };
const _hoisted_26 = { class: "text-sm font-semibold text-slate-700 dark:text-slate-300" };
const _hoisted_27 = { class: "card space-y-3" };
const _hoisted_28 = { class: "text-base font-semibold text-slate-900 dark:text-white" };
const _hoisted_29 = { class: "flex flex-wrap gap-1.5" };
const _hoisted_30 = { class: "card space-y-3" };
const _hoisted_31 = { class: "text-base font-semibold text-slate-900 dark:text-white" };
const _hoisted_32 = { class: "flex flex-wrap gap-1.5" };
const _hoisted_33 = { class: "card space-y-3" };
const _hoisted_34 = { class: "flex flex-wrap gap-1.5" };
const _hoisted_35 = { class: "lg:col-span-2 card p-0 overflow-hidden" };
const _hoisted_36 = { class: "divide-y divide-slate-100 dark:divide-slate-800" };
const _hoisted_37 = { class: "flex items-start justify-between gap-4" };
const _hoisted_38 = { class: "flex-1 min-w-0" };
const _hoisted_39 = { class: "flex items-center gap-2 mb-1" };
const _hoisted_40 = { class: "text-xs text-slate-400 font-mono" };
const _hoisted_41 = { class: "text-xs text-slate-400" };
const _hoisted_42 = { class: "text-sm text-slate-700 dark:text-slate-300 italic" };
const _hoisted_43 = { class: "text-right flex-shrink-0" };
const _hoisted_44 = { class: "text-xs text-slate-400" };
const _hoisted_45 = { class: "text-xs text-slate-400" };
const _hoisted_46 = { class: "space-y-2 pl-2 border-l-2 border-slate-100 dark:border-slate-800 ml-2" };
const _hoisted_47 = { class: "flex-1 min-w-0" };
const _hoisted_48 = { class: "flex items-center gap-2" };
const _hoisted_49 = {
  key: 0,
  class: "badge badge-info text-[10px]"
};
const _hoisted_50 = { class: "text-[10px] text-slate-400 ml-auto" };
const _hoisted_51 = { class: "text-xs text-slate-600 dark:text-slate-400 mt-0.5 truncate" };
const _hoisted_52 = { class: "px-6 py-3 border-t border-slate-100 dark:border-slate-800" };

const {computed} = await importShared('vue');

const {useRoute,RouterLink} = await importShared('vue-router');


const _sfc_main = {
  __name: 'AgentDetailView',
  setup(__props) {

const route = useRoute();

const agent = computed(() => MOCK_AGENTS.find(a => a.id === route.params.id));
const agentTraces = computed(() => MOCK_TRACE_LOGS.filter(t => t.agentId === agent.value?.id));

function statusBadge(s) {
  return { active: 'badge-success', inactive: 'badge-neutral', draft: 'badge-warning' }[s] || 'badge-neutral'
}

function envBadge(e) {
  return { production: 'badge-error', staging: 'badge-warning', development: 'badge-info' }[e] || 'badge-neutral'
}

function costPct(a) { return a.costCap ? Math.min(100, (a.costMtd / a.costCap) * 100) : 0 }
function costColor(a) {
  const p = costPct(a);
  if (p >= 90) return 'text-red-600 dark:text-red-400'
  if (p >= 70) return 'text-amber-600 dark:text-amber-400'
  return 'text-slate-600 dark:text-slate-400'
}
function costBarColor(a) {
  const p = costPct(a);
  if (p >= 90) return 'bg-red-500'
  if (p >= 70) return 'bg-amber-500'
  return 'bg-emerald-500'
}

function stepDot(type) {
  return { tool_call: 'bg-indigo-500', reasoning: 'bg-slate-400', response: 'bg-emerald-500', error: 'bg-red-500' }[type] || 'bg-slate-400'
}
function stepLabel(type) {
  return { tool_call: 'text-indigo-600 dark:text-indigo-400', reasoning: 'text-slate-500', response: 'text-emerald-600 dark:text-emerald-400', error: 'text-red-600 dark:text-red-400' }[type] || 'text-slate-500'
}

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function toggleStatus() {
  // Demo only — mutating mock in a real app would go through an API call
}

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    (!agent.value)
      ? (_openBlock(), _createElementBlock("div", _hoisted_2, [...(_cache[0] || (_cache[0] = [
          _createElementVNode("p", { class: "text-slate-500" }, "Agent not found.", -1)
        ]))]))
      : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
          _createElementVNode("div", _hoisted_3, [
            _createVNode(_unref(RouterLink), {
              to: "/dashboard",
              class: "text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }, {
              default: _withCtx(() => [...(_cache[1] || (_cache[1] = [
                _createTextVNode("Dashboard", -1)
              ]))]),
              _: 1
            }),
            _cache[2] || (_cache[2] = _createElementVNode("span", { class: "text-slate-300 dark:text-slate-600" }, "/", -1)),
            _createElementVNode("span", _hoisted_4, _toDisplayString(agent.value.name), 1)
          ]),
          _createElementVNode("div", _hoisted_5, [
            _createElementVNode("div", _hoisted_6, [
              _cache[3] || (_cache[3] = _createElementVNode("div", { class: "w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0" }, [
                _createElementVNode("svg", {
                  class: "w-6 h-6 text-white",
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
              ], -1)),
              _createElementVNode("div", null, [
                _createElementVNode("div", _hoisted_7, [
                  _createElementVNode("h1", _hoisted_8, _toDisplayString(agent.value.name), 1),
                  _createElementVNode("span", {
                    class: _normalizeClass(['badge', statusBadge(agent.value.status)])
                  }, _toDisplayString(agent.value.status), 3)
                ]),
                _createElementVNode("p", _hoisted_9, _toDisplayString(agent.value.description), 1)
              ])
            ]),
            _createElementVNode("div", _hoisted_10, [
              _createElementVNode("button", {
                onClick: toggleStatus,
                class: _normalizeClass(['btn btn-secondary text-sm', agent.value.status === 'active' ? '' : 'btn-primary'])
              }, _toDisplayString(agent.value.status === 'active' ? 'Deactivate' : 'Activate'), 3),
              _cache[4] || (_cache[4] = _createElementVNode("button", { class: "btn btn-ghost text-sm" }, "Edit", -1))
            ])
          ]),
          _createElementVNode("div", _hoisted_11, [
            _createElementVNode("div", _hoisted_12, [
              _cache[5] || (_cache[5] = _createElementVNode("div", { class: "stat-label" }, "Total Invocations", -1)),
              _createElementVNode("div", _hoisted_13, _toDisplayString(agent.value.invocations.toLocaleString()), 1)
            ]),
            _createElementVNode("div", _hoisted_14, [
              _cache[6] || (_cache[6] = _createElementVNode("div", { class: "stat-label" }, "Avg Latency", -1)),
              _createElementVNode("div", _hoisted_15, _toDisplayString(agent.value.avgLatencyMs) + "ms", 1)
            ]),
            _createElementVNode("div", {
              class: _normalizeClass(["stat-card", costColor(agent.value)])
            }, [
              _cache[7] || (_cache[7] = _createElementVNode("div", { class: "stat-label" }, "Cost MTD", -1)),
              _createElementVNode("div", _hoisted_16, "$" + _toDisplayString(agent.value.costMtd.toFixed(2)), 1),
              _createElementVNode("div", _hoisted_17, "of $" + _toDisplayString(agent.value.costCap) + " cap", 1),
              _createElementVNode("div", _hoisted_18, [
                _createElementVNode("div", {
                  style: _normalizeStyle({ width: costPct(agent.value) + '%' }),
                  class: _normalizeClass(['h-full rounded-full', costBarColor(agent.value)])
                }, null, 6)
              ])
            ], 2),
            _createElementVNode("div", {
              class: _normalizeClass(["stat-card", agent.value.errorRate > 1 ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'])
            }, [
              _cache[8] || (_cache[8] = _createElementVNode("div", { class: "stat-label" }, "Error Rate", -1)),
              _createElementVNode("div", _hoisted_19, _toDisplayString(agent.value.errorRate) + "%", 1)
            ], 2)
          ]),
          _createElementVNode("div", _hoisted_20, [
            _createElementVNode("div", _hoisted_21, [
              _createElementVNode("div", _hoisted_22, [
                _cache[14] || (_cache[14] = _createElementVNode("h2", { class: "text-base font-semibold text-slate-900 dark:text-white" }, "Configuration", -1)),
                _createElementVNode("div", null, [
                  _cache[9] || (_cache[9] = _createElementVNode("p", { class: "text-xs text-slate-400 uppercase tracking-wider mb-1" }, "Base Model", -1)),
                  _createElementVNode("span", _hoisted_23, _toDisplayString(agent.value.baseModel), 1)
                ]),
                _createElementVNode("div", null, [
                  _cache[10] || (_cache[10] = _createElementVNode("p", { class: "text-xs text-slate-400 uppercase tracking-wider mb-1" }, "Alias", -1)),
                  _createElementVNode("span", _hoisted_24, _toDisplayString(agent.value.alias), 1)
                ]),
                _createElementVNode("div", null, [
                  _cache[11] || (_cache[11] = _createElementVNode("p", { class: "text-xs text-slate-400 uppercase tracking-wider mb-1" }, "Team", -1)),
                  _createElementVNode("span", _hoisted_25, _toDisplayString(agent.value.team), 1)
                ]),
                _createElementVNode("div", null, [
                  _cache[12] || (_cache[12] = _createElementVNode("p", { class: "text-xs text-slate-400 uppercase tracking-wider mb-1" }, "Environment", -1)),
                  _createElementVNode("span", {
                    class: _normalizeClass(['badge', envBadge(agent.value.environment)])
                  }, _toDisplayString(agent.value.environment), 3)
                ]),
                _createElementVNode("div", null, [
                  _cache[13] || (_cache[13] = _createElementVNode("p", { class: "text-xs text-slate-400 uppercase tracking-wider mb-1" }, "Max Steps", -1)),
                  _createElementVNode("span", _hoisted_26, _toDisplayString(agent.value.maxSteps), 1)
                ])
              ]),
              _createElementVNode("div", _hoisted_27, [
                _createElementVNode("h2", _hoisted_28, "Tools (" + _toDisplayString(agent.value.tools.length) + ")", 1),
                _createElementVNode("div", _hoisted_29, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(agent.value.tools, (t) => {
                    return (_openBlock(), _createElementBlock("span", {
                      key: t,
                      class: "badge badge-info text-[10px]"
                    }, _toDisplayString(t), 1))
                  }), 128))
                ])
              ]),
              _createElementVNode("div", _hoisted_30, [
                _createElementVNode("h2", _hoisted_31, "Guardrails (" + _toDisplayString(agent.value.guardrails.length) + ")", 1),
                _createElementVNode("div", _hoisted_32, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(agent.value.guardrails, (g) => {
                    return (_openBlock(), _createElementBlock("span", {
                      key: g,
                      class: "badge badge-warning text-[10px]"
                    }, _toDisplayString(g), 1))
                  }), 128))
                ])
              ]),
              _createElementVNode("div", _hoisted_33, [
                _cache[15] || (_cache[15] = _createElementVNode("h2", { class: "text-base font-semibold text-slate-900 dark:text-white" }, "Knowledge Bases", -1)),
                _createElementVNode("div", _hoisted_34, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(agent.value.knowledgeBases, (kb) => {
                    return (_openBlock(), _createElementBlock("span", {
                      key: kb,
                      class: "badge badge-purple text-[10px]"
                    }, _toDisplayString(kb), 1))
                  }), 128))
                ])
              ])
            ]),
            _createElementVNode("div", _hoisted_35, [
              _cache[17] || (_cache[17] = _createElementVNode("div", { class: "px-6 py-4 border-b border-slate-100 dark:border-slate-800" }, [
                _createElementVNode("h2", { class: "text-base font-semibold text-slate-900 dark:text-white" }, "Recent Invocations"),
                _createElementVNode("p", { class: "text-xs text-slate-500 dark:text-slate-400 mt-0.5" }, "Chain-of-thought traces for the last 2 sessions")
              ], -1)),
              _createElementVNode("div", _hoisted_36, [
                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(agentTraces.value, (trace) => {
                  return (_openBlock(), _createElementBlock("div", {
                    key: trace.id,
                    class: "p-5 space-y-3"
                  }, [
                    _createElementVNode("div", _hoisted_37, [
                      _createElementVNode("div", _hoisted_38, [
                        _createElementVNode("div", _hoisted_39, [
                          _createElementVNode("span", {
                            class: _normalizeClass(['badge text-[10px]', trace.status === 'success' ? 'badge-success' : 'badge-error'])
                          }, _toDisplayString(trace.status), 3),
                          _createElementVNode("span", _hoisted_40, _toDisplayString(trace.sessionId), 1),
                          _createElementVNode("span", _hoisted_41, _toDisplayString(formatDate(trace.timestamp)), 1)
                        ]),
                        _createElementVNode("p", _hoisted_42, "\"" + _toDisplayString(trace.userPrompt) + "\"", 1)
                      ]),
                      _createElementVNode("div", _hoisted_43, [
                        _createElementVNode("p", _hoisted_44, _toDisplayString(trace.latencyMs) + "ms", 1),
                        _createElementVNode("p", _hoisted_45, "$" + _toDisplayString(trace.costUsd.toFixed(4)), 1)
                      ])
                    ]),
                    _createElementVNode("div", _hoisted_46, [
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(trace.steps_detail, (step) => {
                        return (_openBlock(), _createElementBlock("div", {
                          key: step.step,
                          class: "flex items-start gap-3"
                        }, [
                          _createElementVNode("div", {
                            class: _normalizeClass(['w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 -ml-[5px]', stepDot(step.type)])
                          }, null, 2),
                          _createElementVNode("div", _hoisted_47, [
                            _createElementVNode("div", _hoisted_48, [
                              _createElementVNode("span", {
                                class: _normalizeClass(["text-[10px] font-semibold uppercase tracking-wide", stepLabel(step.type)])
                              }, _toDisplayString(step.type), 3),
                              (step.tool)
                                ? (_openBlock(), _createElementBlock("span", _hoisted_49, _toDisplayString(step.tool), 1))
                                : _createCommentVNode("", true),
                              _createElementVNode("span", _hoisted_50, _toDisplayString(step.latencyMs) + "ms", 1)
                            ]),
                            _createElementVNode("p", _hoisted_51, _toDisplayString(step.outputPreview || step.content), 1)
                          ])
                        ]))
                      }), 128))
                    ])
                  ]))
                }), 128))
              ]),
              _createElementVNode("div", _hoisted_52, [
                _createVNode(_unref(RouterLink), {
                  to: "/observability",
                  class: "text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                }, {
                  default: _withCtx(() => [...(_cache[16] || (_cache[16] = [
                    _createTextVNode(" View all traces in Observability → ", -1)
                  ]))]),
                  _: 1
                })
              ])
            ])
          ])
        ], 64))
  ]))
}
}

};

export { _sfc_main as default };
