<!--
  야드 한 장면 (정지 그림) — 문제 인식 슬라이드에서 애니메이션 대신 장면을 나란히 보여 줄 때 사용
  사용: <YardFrame :stacks="[[9,6],[1,7,8],[5,4],[],[10,3,2]]" :top="[{ col: 4, num: 9, kind: 'new' }]" :mark="['1-2']" />
    stacks : 줄마다 컨테이너 번호 (아래 → 위)
    top    : 야드 위쪽 칸에 띄울 컨테이너 (kind: 'new' = 들어올 것(노랑), 'out' = 나간 것(흐리게))
    mark   : 강조 테두리를 칠 칸 ['줄-층'] (0부터), 방금 옮긴 컨테이너 표시용
    focus  : 굵은 테두리로 가리킬 칸 ['줄-층']
  색: 문제없음 = 파랑, 오배치 = 빨강 (자기 아래에 더 먼저 나갈 번호가 있으면), 들어올 것 = 노랑
-->
<script setup>
import { computed } from 'vue'

const props = defineProps({
  stacks: { type: Array, required: true },
  top: { type: Array, default: () => [] },
  mark: { type: Array, default: () => [] },
  focus: { type: Array, default: () => [] },
  levels: { type: Number, default: 3 },
})

const cells = computed(() => props.stacks.map((st, s) => {
  let low = Infinity
  return st.map((n, l) => {
    const bad = low < n
    low = Math.min(low, n)
    const k = `${s}-${l}`
    return { n, bad, mark: props.mark.includes(k), focus: props.focus.includes(k) }
  })
}))
const topAt = (s) => props.top.find(t => t.col === s)
</script>

<template>
  <div class="yf">
    <div class="yf-cols">
      <div v-for="(col, s) in cells" :key="s" class="yf-col">
        <div class="yf-top">
          <template v-if="topAt(s)">
            <div class="yf-box" :class="topAt(s).kind">{{ topAt(s).num }}</div>
            <span class="yf-arrow" :class="topAt(s).kind">{{ topAt(s).kind === 'out' ? '↑' : '↓' }}</span>
          </template>
        </div>
        <div class="yf-stack" :style="{ height: levels * 30 + 'px' }">
          <div v-for="(c, l) in col" :key="l" class="yf-box" :class="{ bad: c.bad, mark: c.mark, focus: c.focus }">{{ c.n }}</div>
        </div>
      </div>
    </div>
    <div class="yf-labels"><span v-for="(_, s) in cells" :key="s">{{ s + 1 }}줄</span></div>
  </div>
</template>

<style scoped>
.yf { display: inline-flex; flex-direction: column; }
.yf-cols { display: flex; gap: 6px; border-bottom: 2px solid var(--gray); padding: 0 6px; }
.yf-col { width: 38px; display: flex; flex-direction: column; }
.yf-top { height: 44px; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; }
.yf-stack { display: flex; flex-direction: column-reverse; }
.yf-box {
  width: 38px; height: 27px; margin-top: 3px; border-radius: 5px; background: var(--blue); color: #fff;
  font-weight: 800; font-size: .8rem; display: flex; align-items: center; justify-content: center; flex: none;
}
.yf-box.bad { background: var(--red); }
.yf-box.new { background: var(--amber); color: var(--navy); margin-top: 0; }
.yf-box.out { background: #fff; color: var(--gray); border: 2px dashed #cbd5e1; margin-top: 0; }
.yf-box.mark { box-shadow: 0 0 0 2.5px #fff, 0 0 0 5px var(--amber); }
.yf-box.focus { box-shadow: 0 0 0 2.5px #fff, 0 0 0 5px var(--navy); }
.yf-arrow { font-size: .7rem; line-height: 1; margin-top: 1px; font-weight: 800; color: #b7791f; }
.yf-arrow.out { color: var(--gray); }
.yf-labels { display: flex; gap: 6px; padding: 3px 6px 0; }
.yf-labels span { width: 38px; text-align: center; font-size: .6rem; color: var(--gray); }
</style>
