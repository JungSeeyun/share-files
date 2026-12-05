<!--
  강화학습 구성 5요소 오각형 (에이전트 → 행동 → 환경 → 상태 → 보상 → 에이전트 순환)
  사용:
    <RLPentagon />                       오각형만 (요소가 하나씩 나타남)
    <RLPentagon focus="reward"> ... </RLPentagon>   보상 요소로 확대해 들어간 뒤, 안의 내용(slot)을 보여 줌
    focus: reward(보상) | penalty(보상 안의 패널티) | action(행동 안의 행동 마스크)
  슬라이드에 들어올 때마다 다시 재생. PDF 로 뽑을 때는 마지막 상태.
-->
<script setup>
import { computed, nextTick, onUnmounted, ref, unref, watch } from 'vue'
import { useSlideContext } from '@slidev/client'

const props = defineProps({ focus: { type: String, default: '' }, role: { type: String, default: '' }, plain: { type: Boolean, default: false } })
const { $page, $nav, $renderContext } = useSlideContext()

const W = 600, H = 350, CX = 300, CY = 182, R = 132, D = 106
// plain: 큰 글씨 = 쉬운 말, 작은 회색 글씨 = 강화학습 용어
const PLAIN = [
  { name: 'AI (크레인)', term: '에이전트', sub: '어떤 수를 둘지 고름' },
  { name: '한 수', term: '행동', sub: '컨테이너 옮기기 또는 멈추기' },
  { name: '시뮬레이터', term: '환경', sub: '규칙대로 결과 계산' },
  { name: '바뀐 야드', term: '상태', sub: '야드 + 들어올 목록' },
  { name: '점수', term: '보상', sub: '오배치 줄인 만큼' },
]
// 시계 방향: 에이전트(위) → 행동 → 환경 → 상태 → 보상
const NODES = [
  { key: 'agent', name: '에이전트', sub: '크레인 조종 AI', color: '#17212f' },
  { key: 'action', name: '행동', sub: '무엇을 어디로 옮길지 · 멈추기', color: '#2f6fdb' },
  { key: 'env', name: '환경', sub: '야드 시뮬레이터 (10줄 × 6층)', color: '#2a9d8f' },
  { key: 'state', name: '상태', sub: '지금 야드 모습 + 들어올 컨테이너 목록', color: '#6b7a90' },
  { key: 'reward', name: '보상', sub: '그 한 수의 점수 (오배치 줄인 만큼)', color: '#e8702a' },
].map((n, k) => {
  if (props.plain) Object.assign(n, PLAIN[k])
  const a = (-90 + k * 72) * Math.PI / 180
  return { ...n, x: CX + R * Math.cos(a), y: CY + R * Math.sin(a) }
})
const FOCUS_NODE = { reward: 'reward', penalty: 'reward', action: 'action' }
const FOCUS_LABEL = { reward: '보상', penalty: '보상 › 패널티', action: '행동 › 행동 마스크' }
const fnode = computed(() => NODES.find(n => n.key === FOCUS_NODE[props.focus]))

// 변 (화살표): 꼭짓점 원 바깥에서 시작·끝
const EDGES = NODES.map((a, k) => {
  const b = NODES[(k + 1) % NODES.length]
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), r = D / 2 + 6
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, ox = mx - CX, oy = my - CY, oL = Math.hypot(ox, oy)
  return { x1: a.x + dx / L * r, y1: a.y + dy / L * r, x2: b.x - dx / L * r, y2: b.y - dy / L * r,
           lx: mx + ox / oL * 22, ly: my + oy / oL * 22 }
})
const EDGE_LABELS = props.plain ? ['한 수 둠', '결과 계산', '바뀐 야드', '점수 계산', '보고 다음 수'] : ['행동을 고름', '환경이 계산', '새 상태', '보상 계산', '다음 판단']

// ------------------------------------------------------------------ 재생 상태
const zoom = ref(false)
const show = ref(false)
const popped = ref(false)
const active = computed(() => {
  if (unref($nav?.value?.isPrintMode)) return false
  const ctx = unref($renderContext)
  return (ctx === 'slide' || ctx === 'presenter') && unref($nav?.value?.currentPage) === unref($page)
})
let timers = []
const later = (ms, fn) => timers.push(setTimeout(fn, ms))
watch(active, a => {
  timers.forEach(clearTimeout); timers = []
  if (!a) { zoom.value = !!props.focus; show.value = !!props.focus; popped.value = true; return }
  zoom.value = false; show.value = false; popped.value = false
  nextTick(() => {
    later(30, () => { popped.value = true })
    if (props.focus) {
      later(650, () => { zoom.value = true })
      later(1350, () => { show.value = true })
    }
  })
}, { immediate: true })
onUnmounted(() => timers.forEach(clearTimeout))
</script>

<template>
  <div class="rp" :class="{ focus: !!props.focus }">
    <!-- 오각형 무대 -->
    <div class="rp-stage" :class="{ zoom }" :style="{ width: W + 'px', height: H + 'px', transformOrigin: fnode ? `${fnode.x}px ${fnode.y}px` : 'center' }">
      <svg :width="W" :height="H" class="rp-svg">
        <defs>
          <marker id="rp-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="#94a3b8" />
          </marker>
        </defs>
        <g v-for="(e, k) in EDGES" :key="k">
          <line :x1="e.x1" :y1="e.y1" :x2="e.x2" :y2="e.y2" stroke="#cbd5e1" stroke-width="2.5" marker-end="url(#rp-arrow)" />
          <text :x="e.lx" :y="e.ly" class="rp-elabel" text-anchor="middle" dominant-baseline="middle">{{ EDGE_LABELS[k] }}</text>
        </g>
      </svg>
      <div v-for="(n, k) in NODES" :key="n.key" class="rp-node"
           :class="{ pop: popped, hot: fnode && fnode.key === n.key }"
           :style="{ left: n.x - D / 2 + 'px', top: n.y - D / 2 + 'px', width: D + 'px', height: D + 'px', '--c': n.color, transitionDelay: (props.focus ? 0 : k * 0.12) + 's' }">
        <b>{{ n.name }}</b>
        <small>{{ n.sub }}</small>
        <em v-if="n.term" class="rp-term">{{ n.term }}</em>
      </div>
    </div>

    <!-- 확대 후 내용 -->
    <div v-if="props.focus" class="rp-detail" :class="{ show }">
      <div class="rp-head">
        <div class="rp-crumb"><span class="dot" :style="{ background: fnode.color }" />{{ FOCUS_LABEL[props.focus] }}</div>
        <div v-if="props.role" class="rp-role"><b>학습에서 역할</b>{{ props.role }}</div>
      </div>
      <slot />
    </div>
    <!-- 작은 지도 -->
    <div v-if="props.focus" class="rp-mini" :class="{ show }">
      <svg width="120" height="80" viewBox="0 0 600 350">
        <polygon :points="NODES.map(n => `${n.x},${n.y}`).join(' ')" fill="none" stroke="#cbd5e1" stroke-width="10" />
        <circle v-for="n in NODES" :key="n.key" :cx="n.x" :cy="n.y" :r="fnode.key === n.key ? 62 : 40"
                :fill="fnode.key === n.key ? fnode.color : '#e2e8f0'" />
      </svg>
      <span>강화학습 구성</span>
    </div>
  </div>
</template>

<style scoped>
.rp { position: relative; min-height: 350px; }
.rp-stage { position: relative; margin: 0 auto; transition: transform .85s cubic-bezier(.6, 0, .4, 1), opacity .45s ease .45s; }
.rp-stage.zoom { transform: scale(3.4); opacity: 0; pointer-events: none; }
.rp-svg { position: absolute; inset: 0; }
.rp-elabel { font-size: 11px; fill: #94a3b8; font-weight: 600; paint-order: stroke; stroke: #fff; stroke-width: 5px; }
.rp-node {
  position: absolute; border-radius: 999px; background: #fff; border: 3px solid var(--c);
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 10px;
  box-shadow: 0 4px 14px rgba(15, 23, 42, .08); opacity: 0; transform: scale(.6);
  transition: opacity .35s ease, transform .35s cubic-bezier(.3, 1.4, .6, 1);
}
.rp-node.pop { opacity: 1; transform: scale(1); }
.rp-node b { font-size: 1rem; color: var(--c); }
.rp-node small { font-size: .58rem; color: #64748b; line-height: 1.3; margin-top: 3px; word-break: keep-all; }
.rp-term { font-style: normal; font-size: .55rem; font-weight: 700; color: #94a3b8; margin-top: 3px; }
.rp-node.hot { background: var(--c); }
.rp-node.hot b, .rp-node.hot small { color: #fff; }
.rp-detail { position: absolute; inset: 0; opacity: 0; transform: translateY(14px); transition: opacity .45s ease, transform .45s ease; pointer-events: none; }
.rp-detail.show { opacity: 1; transform: none; pointer-events: auto; }
.rp-head { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.rp-crumb { display: inline-flex; align-items: center; gap: 8px; font-size: .8rem; font-weight: 700; color: #475569; background: #f1f5f9; border-radius: 999px; padding: 4px 12px; flex: none; }
.rp-role { font-size: .74rem; color: #64748b; word-break: keep-all; }
.rp-role b { color: #475569; margin-right: .45rem; }
.rp-crumb .dot { width: 9px; height: 9px; border-radius: 99px; }
.rp-mini { position: absolute; top: -86px; right: 0; display: flex; flex-direction: column; align-items: center; opacity: 0; transition: opacity .4s ease .2s; }
.rp-mini.show { opacity: 1; }
.rp-mini span { font-size: .62rem; color: #94a3b8; font-weight: 700; }
</style>
