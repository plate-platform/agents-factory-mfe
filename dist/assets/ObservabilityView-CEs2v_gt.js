import { importShared } from './__federation_fn_import-DyQoIDrM.js';
import { M as MOCK_AGENTS, d as MOCK_TRACE_LOGS } from './mockAgents-CC8XQzOB.js';

const {createElementVNode:_createElementVNode,vModelText:_vModelText,withDirectives:_withDirectives,unref:_unref,renderList:_renderList,Fragment:_Fragment,openBlock:_openBlock,createElementBlock:_createElementBlock,toDisplayString:_toDisplayString,vModelSelect:_vModelSelect,normalizeClass:_normalizeClass,normalizeStyle:_normalizeStyle,createCommentVNode:_createCommentVNode,createStaticVNode:_createStaticVNode} = await importShared('vue');


const _hoisted_1 = { class: "page-container" };
const _hoisted_2 = { class: "card mb-6 p-4 flex flex-wrap items-center gap-3" };
const _hoisted_3 = { class: "flex-1 min-w-48" };
const _hoisted_4 = ["value"];
const _hoisted_5 = { class: "card mb-6 space-y-4" };
const _hoisted_6 = { class: "space-y-3" };
const _hoisted_7 = { class: "w-36 text-sm text-slate-700 dark:text-slate-300 truncate" };
const _hoisted_8 = { class: "flex-1 h-5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden" };
const _hoisted_9 = { class: "w-20 text-right" };
const _hoisted_10 = { class: "text-xs text-slate-400 ml-1" };
const _hoisted_11 = { class: "card p-0 overflow-hidden" };
const _hoisted_12 = { class: "px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between" };
const _hoisted_13 = { class: "text-xs text-slate-400" };
const _hoisted_14 = { class: "divide-y divide-slate-100 dark:divide-slate-800" };
const _hoisted_15 = ["onClick"];
const _hoisted_16 = { class: "hidden md:grid grid-cols-12 items-center gap-2" };
const _hoisted_17 = { class: "col-span-2 text-xs text-slate-500 dark:text-slate-400" };
const _hoisted_18 = { class: "col-span-2" };
const _hoisted_19 = { class: "text-xs font-medium text-slate-700 dark:text-slate-300" };
const _hoisted_20 = { class: "col-span-4 text-xs text-slate-600 dark:text-slate-400 italic truncate" };
const _hoisted_21 = { class: "col-span-1 text-center" };
const _hoisted_22 = { class: "col-span-1 text-right text-xs tabular-nums text-slate-600 dark:text-slate-400" };
const _hoisted_23 = { class: "col-span-1 text-right text-xs tabular-nums text-slate-600 dark:text-slate-400" };
const _hoisted_24 = { class: "col-span-1 text-right text-xs tabular-nums text-slate-600 dark:text-slate-400" };
const _hoisted_25 = { class: "md:hidden flex items-center justify-between gap-3" };
const _hoisted_26 = { class: "flex-1 min-w-0" };
const _hoisted_27 = { class: "flex items-center gap-2 mb-0.5" };
const _hoisted_28 = { class: "text-xs text-slate-500" };
const _hoisted_29 = { class: "text-xs text-slate-600 dark:text-slate-400 italic truncate" };
const _hoisted_30 = { class: "text-right flex-shrink-0" };
const _hoisted_31 = { class: "text-xs text-slate-500" };
const _hoisted_32 = { class: "text-xs text-slate-400" };
const _hoisted_33 = {
  key: 0,
  class: "mt-3 pl-4 space-y-2 border-l-2 border-indigo-100 dark:border-indigo-800 animate-fade-in"
};
const _hoisted_34 = {
  key: 0,
  class: "badge badge-info text-[10px] mr-2"
};
const _hoisted_35 = { class: "text-xs text-slate-600 dark:text-slate-400" };
const _hoisted_36 = { class: "text-[10px] text-slate-400 ml-2" };
const _hoisted_37 = {
  key: 0,
  class: "px-6 py-12 text-center text-slate-400 text-sm"
};

const {ref,computed} = await importShared('vue');


const _sfc_main = {
  __name: 'ObservabilityView',
  setup(__props) {

const search = ref('');
const filterAgent = ref('');
const filterStatus = ref('');
const expandedTrace = ref(null);

const maxCostAgent = computed(() => Math.max(...MOCK_AGENTS.map(a => a.costMtd), 1));

const filteredTraces = computed(() => {
  return MOCK_TRACE_LOGS.filter(t => {
    if (filterAgent.value && t.agentId !== filterAgent.value) return false
    if (filterStatus.value && t.status !== filterStatus.value) return false
    if (search.value) {
      const q = search.value.toLowerCase();
      return t.userPrompt.toLowerCase().includes(q) || t.sessionId.toLowerCase().includes(q)
    }
    return true
  })
});

function agentName(id) {
  return MOCK_AGENTS.find(a => a.id === id)?.name || id
}

function costPct(a) { return a.costCap ? Math.min(100, (a.costMtd / a.costCap) * 100) : 0 }
function costBarColor(a) {
  const p = costPct(a);
  if (p >= 90) return 'bg-red-500'
  if (p >= 70) return 'bg-amber-500'
  return 'bg-emerald-500'
}
function costTextColor(a) {
  const p = costPct(a);
  if (p >= 90) return 'text-red-600 dark:text-red-400'
  if (p >= 70) return 'text-amber-600 dark:text-amber-400'
  return 'text-slate-700 dark:text-slate-300'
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

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _cache[8] || (_cache[8] = _createStaticVNode("<div class=\"mb-8\"><h1 class=\"text-2xl font-bold text-slate-900 dark:text-white\">Observability</h1><p class=\"mt-1 text-sm text-slate-500 dark:text-slate-400\">Unified trace log — every agent invocation, every step, every cost event</p></div><div class=\"grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children\"><div class=\"stat-card text-indigo-600 dark:text-indigo-400\"><div class=\"stat-label\">Total Traces (MTD)</div><div class=\"stat-value tabular-nums\">16,236</div></div><div class=\"stat-card text-emerald-600 dark:text-emerald-400\"><div class=\"stat-label\">Success Rate</div><div class=\"stat-value tabular-nums\">99.2%</div></div><div class=\"stat-card text-amber-600 dark:text-amber-400\"><div class=\"stat-label\">Avg Latency</div><div class=\"stat-value tabular-nums\">1,420ms</div></div><div class=\"stat-card text-purple-600 dark:text-purple-400\"><div class=\"stat-label\">Total Cost (MTD)</div><div class=\"stat-value tabular-nums\">$112.10</div></div></div>", 2)),
    _createElementVNode("div", _hoisted_2, [
      _createElementVNode("div", _hoisted_3, [
        _withDirectives(_createElementVNode("input", {
          "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((search).value = $event)),
          type: "text",
          class: "input text-sm py-2",
          placeholder: "Search by prompt or session ID…"
        }, null, 512), [
          [_vModelText, search.value]
        ])
      ]),
      _withDirectives(_createElementVNode("select", {
        "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => ((filterAgent).value = $event)),
        class: "input text-sm py-2 w-48"
      }, [
        _cache[3] || (_cache[3] = _createElementVNode("option", { value: "" }, "All Agents", -1)),
        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_unref(MOCK_AGENTS), (a) => {
          return (_openBlock(), _createElementBlock("option", {
            key: a.id,
            value: a.id
          }, _toDisplayString(a.name), 9, _hoisted_4))
        }), 128))
      ], 512), [
        [_vModelSelect, filterAgent.value]
      ]),
      _withDirectives(_createElementVNode("select", {
        "onUpdate:modelValue": _cache[2] || (_cache[2] = $event => ((filterStatus).value = $event)),
        class: "input text-sm py-2 w-36"
      }, [...(_cache[4] || (_cache[4] = [
        _createElementVNode("option", { value: "" }, "All Status", -1),
        _createElementVNode("option", { value: "success" }, "Success", -1),
        _createElementVNode("option", { value: "error" }, "Error", -1)
      ]))], 512), [
        [_vModelSelect, filterStatus.value]
      ])
    ]),
    _createElementVNode("div", _hoisted_5, [
      _cache[5] || (_cache[5] = _createElementVNode("h2", { class: "text-base font-semibold text-slate-900 dark:text-white" }, "Cost by Agent (MTD)", -1)),
      _createElementVNode("div", _hoisted_6, [
        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_unref(MOCK_AGENTS).filter(a => a.costMtd > 0), (agent) => {
          return (_openBlock(), _createElementBlock("div", {
            key: agent.id,
            class: "flex items-center gap-3"
          }, [
            _createElementVNode("div", _hoisted_7, _toDisplayString(agent.name), 1),
            _createElementVNode("div", _hoisted_8, [
              _createElementVNode("div", {
                style: _normalizeStyle({ width: (agent.costMtd / maxCostAgent.value * 100) + '%' }),
                class: _normalizeClass(['h-full rounded-full transition-all duration-700', costBarColor(agent)])
              }, null, 6)
            ]),
            _createElementVNode("div", _hoisted_9, [
              _createElementVNode("span", {
                class: _normalizeClass(["text-sm font-semibold tabular-nums", costTextColor(agent)])
              }, "$" + _toDisplayString(agent.costMtd.toFixed(2)), 3),
              _createElementVNode("span", _hoisted_10, "/ $" + _toDisplayString(agent.costCap), 1)
            ])
          ]))
        }), 128))
      ])
    ]),
    _createElementVNode("div", _hoisted_11, [
      _createElementVNode("div", _hoisted_12, [
        _cache[6] || (_cache[6] = _createElementVNode("h2", { class: "text-base font-semibold text-slate-900 dark:text-white" }, "Invocation Traces", -1)),
        _createElementVNode("span", _hoisted_13, _toDisplayString(filteredTraces.value.length) + " traces", 1)
      ]),
      _cache[7] || (_cache[7] = _createStaticVNode("<div class=\"hidden md:grid grid-cols-12 px-6 py-2 border-b border-slate-100 dark:border-slate-800 text-[10px] font-semibold uppercase tracking-wider text-slate-400\"><div class=\"col-span-2\">Time</div><div class=\"col-span-2\">Agent</div><div class=\"col-span-4\">Prompt</div><div class=\"col-span-1 text-center\">Status</div><div class=\"col-span-1 text-right\">Steps</div><div class=\"col-span-1 text-right\">Latency</div><div class=\"col-span-1 text-right\">Cost</div></div>", 1)),
      _createElementVNode("div", _hoisted_14, [
        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(filteredTraces.value, (trace) => {
          return (_openBlock(), _createElementBlock("div", {
            key: trace.id,
            class: "table-row px-6 py-3 cursor-pointer",
            onClick: $event => (expandedTrace.value = expandedTrace.value === trace.id ? null : trace.id)
          }, [
            _createElementVNode("div", _hoisted_16, [
              _createElementVNode("div", _hoisted_17, _toDisplayString(formatDate(trace.timestamp)), 1),
              _createElementVNode("div", _hoisted_18, [
                _createElementVNode("span", _hoisted_19, _toDisplayString(agentName(trace.agentId)), 1)
              ]),
              _createElementVNode("div", _hoisted_20, "\"" + _toDisplayString(trace.userPrompt) + "\"", 1),
              _createElementVNode("div", _hoisted_21, [
                _createElementVNode("span", {
                  class: _normalizeClass(['badge text-[10px]', trace.status === 'success' ? 'badge-success' : 'badge-error'])
                }, _toDisplayString(trace.status), 3)
              ]),
              _createElementVNode("div", _hoisted_22, _toDisplayString(trace.steps), 1),
              _createElementVNode("div", _hoisted_23, _toDisplayString(trace.latencyMs) + "ms", 1),
              _createElementVNode("div", _hoisted_24, "$" + _toDisplayString(trace.costUsd.toFixed(4)), 1)
            ]),
            _createElementVNode("div", _hoisted_25, [
              _createElementVNode("div", _hoisted_26, [
                _createElementVNode("div", _hoisted_27, [
                  _createElementVNode("span", {
                    class: _normalizeClass(['badge text-[10px]', trace.status === 'success' ? 'badge-success' : 'badge-error'])
                  }, _toDisplayString(trace.status), 3),
                  _createElementVNode("span", _hoisted_28, _toDisplayString(agentName(trace.agentId)), 1)
                ]),
                _createElementVNode("p", _hoisted_29, "\"" + _toDisplayString(trace.userPrompt) + "\"", 1)
              ]),
              _createElementVNode("div", _hoisted_30, [
                _createElementVNode("p", _hoisted_31, _toDisplayString(trace.latencyMs) + "ms", 1),
                _createElementVNode("p", _hoisted_32, "$" + _toDisplayString(trace.costUsd.toFixed(4)), 1)
              ])
            ]),
            (expandedTrace.value === trace.id)
              ? (_openBlock(), _createElementBlock("div", _hoisted_33, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(trace.steps_detail, (step) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: step.step,
                      class: "flex items-start gap-3"
                    }, [
                      _createElementVNode("div", {
                        class: _normalizeClass(['w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 -ml-[5px]', stepDot(step.type)])
                      }, null, 2),
                      _createElementVNode("div", null, [
                        _createElementVNode("span", {
                          class: _normalizeClass(["text-[10px] font-semibold uppercase tracking-wide mr-2", stepLabel(step.type)])
                        }, _toDisplayString(step.type), 3),
                        (step.tool)
                          ? (_openBlock(), _createElementBlock("span", _hoisted_34, _toDisplayString(step.tool), 1))
                          : _createCommentVNode("", true),
                        _createElementVNode("span", _hoisted_35, _toDisplayString(step.outputPreview || step.content), 1),
                        _createElementVNode("span", _hoisted_36, "(" + _toDisplayString(step.latencyMs) + "ms)", 1)
                      ])
                    ]))
                  }), 128))
                ]))
              : _createCommentVNode("", true)
          ], 8, _hoisted_15))
        }), 128))
      ]),
      (filteredTraces.value.length === 0)
        ? (_openBlock(), _createElementBlock("div", _hoisted_37, "No traces match the current filters."))
        : _createCommentVNode("", true)
    ])
  ]))
}
}

};

export { _sfc_main as default };
