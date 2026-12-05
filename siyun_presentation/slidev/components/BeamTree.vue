<!--
  빔 탐색 나무 그림 (예시는 폭 2: 매 단계 점수 높은 2개만 남김)
  노드 안 숫자 = 지금 멈추면 받을 점수. 파랑 = 남김, 회색 = 버림, 노랑 = 최고 기록(답)
-->
<script setup>
const W = 560, H = 300, BW = 64, BH = 30
const LV = [16, 96, 176, 256]                       // 단계별 y
const N = {
  s:   { x: 248, l: 0, v: '0',    k: 'keep' },
  a:   { x: 80,  l: 1, v: '−0.1', k: 'keep' },
  b:   { x: 248, l: 1, v: '+0.9', k: 'keep' },
  c:   { x: 416, l: 1, v: '−0.1', k: 'drop' },
  a1:  { x: 20,  l: 2, v: '−0.2', k: 'drop' },
  a2:  { x: 104, l: 2, v: '−0.2', k: 'drop' },
  b1:  { x: 200, l: 2, v: '+0.8', k: 'keep' },
  b2:  { x: 296, l: 2, v: '+0.8', k: 'keep' },
  b3:  { x: 392, l: 2, v: '−0.2', k: 'drop' },
  b1a: { x: 152, l: 3, v: '+0.7', k: 'drop' },
  b1b: { x: 248, l: 3, v: '+1.7', k: 'best' },
  b2a: { x: 344, l: 3, v: '+0.7', k: 'keep' },
}
const E = [['s', 'a'], ['s', 'b'], ['s', 'c'], ['a', 'a1'], ['a', 'a2'], ['b', 'b1'], ['b', 'b2'], ['b', 'b3'],
           ['b1', 'b1a'], ['b1', 'b1b'], ['b2', 'b2a']]
const PATH = new Set(['s-b', 'b-b1', 'b1-b1b'])
const box = n => ({ left: n.x + 'px', top: LV[n.l] + 'px', width: BW + 'px', height: BH + 'px' })
const STEPS = ['시작', '1단계', '2단계', '3단계']
</script>

<template>
  <div class="bt" :style="{ width: W + 'px', height: H + 'px' }">
    <svg :width="W" :height="H" class="bt-svg">
      <line v-for="([p, c], k) in E" :key="k"
            :x1="N[p].x + BW / 2" :y1="LV[N[p].l] + BH" :x2="N[c].x + BW / 2" :y2="LV[N[c].l]"
            :stroke="PATH.has(p + '-' + c) ? '#f2b134' : '#cbd5e1'" :stroke-width="PATH.has(p + '-' + c) ? 4 : 2" />
    </svg>
    <div v-for="(s, l) in STEPS" :key="s" class="bt-step" :style="{ top: LV[l] + 6 + 'px' }">{{ s }}</div>
    <div v-for="(n, id) in N" :key="id" class="bt-node" :class="n.k" :style="box(n)">{{ n.v }}</div>
  </div>
</template>

<style scoped>
.bt { position: relative; }
.bt-svg { position: absolute; inset: 0; }
.bt-step { position: absolute; left: -58px; font-size: .7rem; font-weight: 700; color: var(--gray); }
.bt-node { position: absolute; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: .8rem; font-weight: 800; }
.bt-node.keep { background: #dbe7fb; color: #1e4fa8; }
.bt-node.drop { background: #eef1f5; color: #a3adbb; }
.bt-node.best { background: #fbd986; color: var(--navy); }
</style>
