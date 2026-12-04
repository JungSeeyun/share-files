<!--
  연습 문제(데이터) 만드는 방식 — 노드 도식
  문제 생성기 → 무작위형 / 시나리오형 → 연습 · 모의고사 · 시험
  노드는 왼쪽부터 차례로 나타남 (CSS 애니메이션)
-->
<script setup>
import { computed, ref, unref, watch } from 'vue'
import { useSlideContext } from '@slidev/client'

// 슬라이드에 들어올 때마다 다시 나타나게 (미리 불러온 슬라이드에서 애니메이션이 먼저 끝나 버리지 않도록)
const { $page, $nav, $renderContext } = useSlideContext()
const go = ref(false)
const active = computed(() => {
  if (unref($nav?.value?.isPrintMode)) return true
  const ctx = unref($renderContext)
  return (ctx === 'slide' || ctx === 'presenter') && unref($nav?.value?.currentPage) === unref($page)
})
watch(active, a => { go.value = false; if (a) setTimeout(() => { go.value = true }, 30) }, { immediate: true })

const W = 900, H = 330
const N = {
  root: { x: 0, y: 125, w: 150, h: 84 },
  rand: { x: 196, y: 28, w: 150, h: 66 },
  scen: { x: 196, y: 228, w: 150, h: 66 },
  randLeaf: { x: 392, y: 28, w: 372, h: 66 },
  scenOut: { x: 654, y: 206, w: 110, h: 76 },
  out1: { x: 800, y: 20, w: 100, h: 58 },
  out2: { x: 800, y: 136, w: 100, h: 58 },
  out3: { x: 800, y: 252, w: 100, h: 58 },
}
const CHIPS = [
  ['쌓인 모양', 3], ['정렬 정도', 3], ['번호 분포', 5],
  ['기존 : 새', 2], ['도착 순서', 3], ['새 번호 분포', 5],
]
const chipPos = (k) => ({ x: 392 + (k % 3) * 86, y: 206 + Math.floor(k / 3) * 40, w: 80, h: 34 })
const mid = (n, side) => side === 'l' ? [n.x, n.y + n.h / 2] : [n.x + n.w, n.y + n.h / 2]
const curve = ([x1, y1], [x2, y2]) => `M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`
const BX = 782
const paths = [
  curve(mid(N.root, 'r'), mid(N.rand, 'l')),
  curve(mid(N.root, 'r'), mid(N.scen, 'l')),
  curve(mid(N.rand, 'r'), mid(N.randLeaf, 'l')),
  curve(mid(N.scen, 'r'), [392, 244]),
  curve([644, 244], mid(N.scenOut, 'l')),
  `M${N.randLeaf.x + N.randLeaf.w},${N.randLeaf.y + N.randLeaf.h / 2} H${BX}`,
  `M${N.scenOut.x + N.scenOut.w},${N.scenOut.y + N.scenOut.h / 2} H${BX}`,
  `M${BX},${N.out1.y + N.out1.h / 2} V${N.out3.y + N.out3.h / 2}`,
  ...[N.out1, N.out2, N.out3].map(o => `M${BX},${o.y + o.h / 2} H${o.x - 2}`),
]
const box = (n) => ({ left: n.x + 'px', top: n.y + 'px', width: n.w + 'px', height: n.h + 'px' })
</script>

<template>
  <div class="dt" :class="{ go }" :style="{ width: W + 'px', height: H + 'px' }">
    <svg :width="W" :height="H" class="dt-svg">
      <defs>
        <marker id="dt-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="#94a3b8" />
        </marker>
      </defs>
      <path v-for="(d, k) in paths" :key="k" :d="d" fill="none" stroke="#cbd5e1" stroke-width="2"
            :marker-end="k < 5 || k >= 8 ? 'url(#dt-arrow)' : undefined" class="dt-line" :style="{ animationDelay: (k < 2 ? .25 : k < 5 ? .6 : 1.0) + 's' }" />
    </svg>

    <div class="dt-node root" :style="{ ...box(N.root), animationDelay: '0s' }"><b>문제 생성기</b><small>줄 10개 × 6층<br>다 쌓으면 80%</small></div>
    <div class="dt-node rand" :style="{ ...box(N.rand), animationDelay: '.3s' }"><b>무작위형</b><small>하나하나 무작위</small></div>
    <div class="dt-node scen" :style="{ ...box(N.scen), animationDelay: '.3s' }"><b>시나리오형</b><small>여러 시나리오를 조합</small></div>
    <div class="dt-node leaf" :style="{ ...box(N.randLeaf), animationDelay: '.65s' }"><b>컨테이너마다 번호 · 자리를 무작위로</b><small>평균이 늘 비슷 → '평범한' 야드 위주 (비교 기준)</small></div>
    <div v-for="(c, k) in CHIPS" :key="k" class="dt-chip" :style="{ ...box(chipPos(k)), animationDelay: (.65 + k * .05) + 's' }">{{ c[0] }}<i>{{ c[1] }}</i></div>
    <div class="dt-node scenout" :style="{ ...box(N.scenOut), animationDelay: '.95s' }"><b>1,350가지</b><small>시나리오 조합<br>10%는 시험 전용</small></div>
    <div class="dt-node out" :style="{ ...box(N.out1), animationDelay: '1.15s' }"><b>연습</b><small>매 판 새 문제</small></div>
    <div class="dt-node out" :style="{ ...box(N.out2), animationDelay: '1.2s' }"><b>모의고사</b><small>100 + 100</small></div>
    <div class="dt-node out" :style="{ ...box(N.out3), animationDelay: '1.25s' }"><b>시험</b><small>1,000 + 6,750</small></div>
  </div>
</template>

<style scoped>
.dt { position: relative; margin: 0 auto; }
.dt-svg { position: absolute; inset: 0; }
.dt-line { opacity: 0; }
.dt.go .dt-line { animation: dt-fade .5s ease forwards; }
.dt-node, .dt-chip { position: absolute; opacity: 0; }
.dt.go .dt-node, .dt.go .dt-chip { animation: dt-pop .45s cubic-bezier(.3, 1.3, .6, 1) forwards; }
.dt-node { border-radius: 14px; display: flex; flex-direction: column; justify-content: center; padding: 0 12px; background: #fff; border: 1.5px solid #e2e8f0; box-shadow: 0 2px 8px rgba(15, 23, 42, .05); }
.dt-node b { font-size: .88rem; color: var(--navy); }
.dt-node small { font-size: .68rem; color: #64748b; line-height: 1.35; margin-top: 2px; word-break: keep-all; }
.dt-node.root { background: var(--navy); border-color: var(--navy); }
.dt-node.root b, .dt-node.root small { color: #fff; }
.dt-node.root small { color: #cadce8; }
.dt-node.rand { border-color: #94a3b8; }
.dt-node.scen { border-color: var(--teal); background: var(--teal-tint); }
.dt-node.scen b { color: #1f7a6f; }
.dt-node.leaf { background: #f8fafc; }
.dt-node.scenout { border-color: var(--teal); text-align: center; align-items: center; }
.dt-node.scenout b { color: #1f7a6f; font-size: 1rem; }
.dt-node.out { background: var(--blue-tint); border-color: #bfd3f6; text-align: center; align-items: center; }
.dt-node.out b { color: var(--blue); }
.dt-chip { border-radius: 999px; background: var(--teal-tint); color: #1f6f66; font-size: .62rem; white-space: nowrap; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 5px; }
.dt-chip i { font-style: normal; background: #fff; border-radius: 99px; padding: 0 6px; font-size: .62rem; color: var(--teal); }
@keyframes dt-pop { from { opacity: 0; transform: translateY(8px) scale(.94); } to { opacity: 1; transform: none; } }
@keyframes dt-fade { to { opacity: 1; } }
</style>
