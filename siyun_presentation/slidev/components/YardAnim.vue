<!--
  컨테이너 야드 애니메이션 — 슬라이드에 들어오면 처음부터 끝까지 한 번 재생하고 마지막 장면에서 멈춤
  사용: <YardAnim scenario="retrieve" />  또는  <YardAnim scenario="arrival" />

  - 색: 문제없음 = 파랑, 잘못 쌓임 = 빨강 (장면마다 실제 규칙으로 계산), 들어올 새 컨테이너 = 노랑
  - 잘못 쌓임: 자기 아래에 번호가 더 작은(먼저 나갈) 컨테이너가 하나라도 있으면
  - 옮길 때는 크레인처럼 "위로 들기 → 옆으로 → 내려놓기"
  - 다시 들어오면 처음부터 다시 재생. PDF·미리보기에서는 마지막 장면(결론)을 보여 줌
-->
<script setup>
import { computed, nextTick, onUnmounted, ref, unref, watch } from 'vue'
import { useSlideContext } from '@slidev/client'

const props = defineProps({ scenario: { type: String, required: true } })
const { $page, $nav, $renderContext } = useSlideContext()

// ------------------------------------------------------------------ 장면 데이터 (hold = 그 장면에 머무는 시간, ms)
const SCENARIOS = {
  retrieve: {
    num: { a: 9, b: 6, c: 1, d: 7, e: 8, f: 5, g: 4, h: 10, i: 3, j: 2 },
    frames: [
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g'], [], ['h', 'i', 'j']], focus: 'c', moves: 0, hold: 1700,
        caption: '1번 컨테이너가 나갈 차례예요. 그런데 위에 7번과 8번이 막고 있어요.' },
      { stacks: [['a', 'b'], ['c', 'd'], ['f', 'g'], ['e'], ['h', 'i', 'j']], focus: 'c', moves: 1,
        caption: '크레인은 맨 위만 들 수 있어요. 8번을 먼저 빈 줄로 옮겨요. (헛수고 1번)' },
      { stacks: [['a', 'b'], ['c'], ['f', 'g'], ['e', 'd'], ['h', 'i', 'j']], focus: 'c', moves: 2,
        caption: '7번도 치워요. (헛수고 2번)' },
      { stacks: [['a', 'b'], [], ['f', 'g'], ['e', 'd'], ['h', 'i', 'j']], out: ['c'], moves: 2,
        caption: '이제야 1번이 나가요. 1개를 꺼내려고 2번이나 옮겼어요.' },
      { stacks: [['a', 'b'], [], ['f', 'g'], ['e', 'd'], ['h', 'i', 'j']], out: ['c'], moves: 2, lesson: true, hold: 0,
        caption: "먼저 나갈 컨테이너 위에 늦게 나갈 컨테이너가 있으면 = '잘못 쌓인 컨테이너(오배치)' → 꺼낼 때마다 헛수고" },
    ],
  },
  arrival: {
    num: { a: 6, b: 3, c: 8, d: 5, e: 2, f: 7, g: 4, h: 9, i: 8, j: 1, k: 10, l: 3, n: 9 },
    frames: [
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g'], ['h', 'i', 'j'], ['k', 'l']], queue: ['n'], moves: 0, hold: 1900,
        caption: '곧 9번(늦게 나감)이 들어와요. 지금은 어느 줄 위에 놓아도 더 일찍 나갈 컨테이너를 깔고 앉아요.' },
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g', 'n'], ['h', 'i', 'j'], ['k', 'l']], moves: 0, tag: '그냥 두면', hold: 1700,
        caption: '그냥 두면: 자동 규칙이 3줄(맨 위 4번) 위에 놓아요 → 9번이 잘못 쌓여요.' },
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g'], ['h', 'i', 'j'], ['k', 'l']], queue: ['n'], moves: 0, tag: '다시!',
        caption: '다시! 9번이 오기 전에 미리 한 번 옮겨 두면 어떨까요?' },
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g', 'l'], ['h', 'i', 'j'], ['k']], queue: ['n'], moves: 1, tag: '미리 정리',
        caption: '5줄 맨 위 3번을 3줄로 옮겨요. (이동 1번 = −0.1점)' },
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g', 'l'], ['h', 'i', 'j'], ['k', 'n']], moves: 1, tag: '미리 정리', hold: 1700,
        caption: '이제 9번은 10번 위에 안전하게! 잘못 쌓임 1개를 막았으니 점수 = 1 − 0.1 = +0.9' },
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g', 'l'], ['h', 'i', 'j'], ['k', 'n']], moves: 1, tag: '미리 정리', lesson: true, hold: 0,
        caption: '이게 우리가 풀 문제예요: 새 컨테이너가 오기 전에, 몇 번 어떻게 옮겨 둘지 정하기' },
    ],
  },
}

const S = computed(() => SCENARIOS[props.scenario])
const step = ref(0)
const frame = computed(() => S.value.frames[step.value])

// ------------------------------------------------------------------ 위치
const BW = 62, BH = 36, PITCH = 76, X0 = 24, GROUND = 300, RAIL = 22, LIFT = 46, MOVE_MS = 750, HOLD_MS = 1300
const nStacks = computed(() => S.value.frames[0].stacks.length)
const sideX = computed(() => X0 + nStacks.value * PITCH + 34)
const width = computed(() => sideX.value + BW + 40)
const ids = computed(() => Object.keys(S.value.num))

function posOf(f, id) {
  for (let s = 0; s < f.stacks.length; s++) {
    const l = f.stacks[s].indexOf(id)
    if (l >= 0) return { x: X0 + s * PITCH, y: GROUND - (l + 1) * BH, o: 1 }
  }
  const q = (f.queue || []).indexOf(id)
  if (q >= 0) return { x: sideX.value, y: 92 + q * (BH + 6), o: 1 }
  const out = (f.out || []).indexOf(id)
  if (out >= 0) return { x: sideX.value, y: GROUND - BH, o: 0.3 }
  return { x: sideX.value, y: 92, o: 0 }
}
const pos = computed(() => Object.fromEntries(ids.value.map(id => [id, posOf(frame.value, id)])))

const bad = computed(() => {
  const set = new Set()
  for (const st of frame.value.stacks) {
    let low = Infinity
    for (const id of st) {
      const p = S.value.num[id]
      if (low < p) set.add(id)
      low = Math.min(low, p)
    }
  }
  return set
})
const inQueue = computed(() => new Set(frame.value.queue || []))

// 크레인 이동대: 이번 장면에서 처음 움직인 컨테이너 위에
const trolleyX = computed(() => {
  if (step.value === 0) return X0
  const from = S.value.frames[step.value - 1], to = frame.value
  for (const id of ids.value) {
    const a = posOf(from, id), b = posOf(to, id)
    if (a.x !== b.x || a.y !== b.y) return b.x
  }
  return X0
})

// ------------------------------------------------------------------ 움직임
const els = {}
const setEl = id => el => { if (el) els[id] = el }
const trolley = ref(null)
let skipAnim = false

watch(step, (cur, prev) => {
  if (skipAnim || prev === undefined || cur !== prev + 1) return
  const from = S.value.frames[prev], to = S.value.frames[cur]
  let craneDone = false
  for (const id of ids.value) {
    const a = posOf(from, id), b = posOf(to, id)
    if (a.x === b.x && a.y === b.y && a.o === b.o) continue
    const el = els[id]
    if (!el?.animate) continue
    el.animate([
      { left: `${a.x}px`, top: `${a.y}px`, opacity: a.o },
      { left: `${a.x}px`, top: `${LIFT}px`, opacity: a.o, offset: 0.3 },
      { left: `${b.x}px`, top: `${LIFT}px`, opacity: a.o, offset: 0.7 },
      { left: `${b.x}px`, top: `${b.y}px`, opacity: b.o },
    ], { duration: MOVE_MS, easing: 'ease-in-out', fill: 'backwards' })
    if (!craneDone && trolley.value?.animate) {
      trolley.value.animate([
        { left: `${a.x}px` }, { left: `${a.x}px`, offset: 0.3 }, { left: `${b.x}px`, offset: 0.7 }, { left: `${b.x}px` },
      ], { duration: MOVE_MS, easing: 'ease-in-out', fill: 'backwards' })
      craneDone = true
    }
  }
})

// ------------------------------------------------------------------ 재생: 슬라이드에 들어오면 한 번
const active = computed(() => {
  const ctx = unref($renderContext)
  if (unref($nav?.value?.isPrintMode)) return false   // PDF 로 뽑을 때는 결론 장면
  return (ctx === 'slide' || ctx === 'presenter') && unref($nav?.value?.currentPage) === unref($page)
})
const last = computed(() => S.value.frames.length - 1)
let timer = null

function next() {
  if (!active.value || step.value >= last.value) return
  step.value++
  if (step.value < last.value) timer = setTimeout(next, (frame.value.hold || HOLD_MS) + MOVE_MS)
}
watch(active, a => {
  clearTimeout(timer)
  skipAnim = true
  step.value = a ? 0 : last.value          // 안 보일 때(PDF·미리보기)는 결론 장면
  nextTick(() => { skipAnim = false })
  if (a) timer = setTimeout(next, frame.value.hold || HOLD_MS)
}, { immediate: true })
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div class="ya-wrap">
    <div class="ya-canvas" :style="{ width: width + 'px', height: GROUND + 34 + 'px' }">
      <div class="ya-rail" :style="{ top: RAIL + 'px', width: width - 10 + 'px' }" />
      <div ref="trolley" class="ya-trolley" :style="{ left: trolleyX + 'px', top: RAIL - 7 + 'px', width: BW + 'px' }">크레인</div>
      <div class="ya-max" :style="{ top: GROUND - 6 * BH - 2 + 'px', left: X0 - 8 + 'px', width: nStacks * PITCH + 2 + 'px' }"><span>최대 6층</span></div>
      <div class="ya-ground" :style="{ top: GROUND + 'px', left: X0 - 8 + 'px', width: nStacks * PITCH + 2 + 'px' }" />
      <div v-for="s in nStacks" :key="'l' + s" class="ya-label" :style="{ left: X0 + (s - 1) * PITCH + 'px', top: GROUND + 6 + 'px', width: BW + 'px' }">{{ s }}줄</div>
      <div v-if="props.scenario === 'arrival'" class="ya-side" :style="{ left: sideX - 6 + 'px', top: 46 + 'px' }">들어올<br>컨테이너</div>
      <div v-if="props.scenario === 'retrieve'" class="ya-side" :style="{ left: sideX - 6 + 'px', top: GROUND - BH - 30 + 'px' }">나가는 곳 →</div>
      <div v-for="id in ids" :key="id" :ref="setEl(id)" class="ya-box"
           :class="{ bad: bad.has(id), new: inQueue.has(id), focus: frame.focus === id }"
           :style="{ left: pos[id].x + 'px', top: pos[id].y + 'px', opacity: pos[id].o, width: BW + 'px', height: BH - 3 + 'px' }">
        {{ S.num[id] }}
      </div>
    </div>
    <div class="ya-side-panel">
      <div class="ya-tag" :style="{ visibility: frame.tag ? 'visible' : 'hidden' }">{{ frame.tag || '-' }}</div>
      <div class="ya-stat"><span>옮긴 횟수</span><b>{{ frame.moves }}번</b></div>
      <div class="ya-stat"><span>잘못 쌓인 컨테이너</span><b :class="{ red: bad.size > 0 }">{{ bad.size }}개</b></div>
      <div class="ya-legend">
        <span><i class="ok" />문제없음</span><span><i class="r" />잘못 쌓임</span>
        <span v-if="props.scenario === 'arrival'"><i class="n" />들어올 새 컨테이너</span>
        <span v-if="props.scenario === 'retrieve'"><i class="f" />지금 나갈 컨테이너</span>
      </div>
      <p class="ya-hint">번호가 작을수록 먼저 나가요 · 크레인은 맨 위만 들 수 있어요</p>
      <div class="ya-dots"><i v-for="(f, k) in S.frames" :key="k" :class="{ on: k === step }" /></div>
    </div>
  </div>
  <div class="ya-caption" :class="{ lesson: frame.lesson }">{{ frame.caption }}</div>
</template>

<style scoped>
.ya-wrap { display: flex; gap: 22px; align-items: flex-start; }
.ya-canvas { position: relative; flex: none; }
.ya-rail { position: absolute; left: 4px; height: 4px; background: #9fb0c4; border-radius: 2px; }
.ya-trolley { position: absolute; height: 18px; background: #2b3a55; color: #fff; font-size: 10px; text-align: center; line-height: 18px; border-radius: 4px; }
.ya-max { position: absolute; border-top: 1.5px dashed #cbd5e1; }
.ya-max span { position: absolute; right: 0; top: -16px; font-size: 11px; color: #94a3b8; }
.ya-ground { position: absolute; height: 3px; background: #6b7a90; }
.ya-label { position: absolute; text-align: center; font-size: 12px; color: #6b7a90; }
.ya-side { position: absolute; font-size: 12px; color: #b7791f; font-weight: 700; line-height: 1.2; }
.ya-box {
  position: absolute; border-radius: 6px; background: #2f6fdb; color: #fff; font-weight: 800; font-size: 17px;
  display: flex; align-items: center; justify-content: center; transition: background-color 0.4s, box-shadow 0.3s;
}
.ya-box.bad { background: #d64545; }
.ya-box.new { background: #f2b134; color: #17212f; }
.ya-box.focus { box-shadow: 0 0 0 3px #17212f; }
.ya-side-panel { flex: 1; display: flex; flex-direction: column; gap: 10px; padding-top: 30px; }
.ya-tag { align-self: flex-start; background: #17212f; color: #fff; font-weight: 700; font-size: 14px; border-radius: 6px; padding: 3px 10px; }
.ya-stat { background: #fff; border: 1px solid #e2e8f0; box-shadow: 0 1px 3px rgba(15,23,42,.06); border-radius: 12px; padding: 8px 14px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: #475569; }
.ya-stat b { font-size: 20px; color: #17212f; }
.ya-stat b.red { color: #d64545; }
.ya-legend { display: flex; flex-wrap: wrap; gap: 10px; font-size: 12px; color: #2b3a55; }
.ya-legend i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 4px; vertical-align: -1px; }
.ya-legend i.ok { background: #2f6fdb; } .ya-legend i.r { background: #d64545; } .ya-legend i.n { background: #f2b134; }
.ya-legend i.f { background: #fff; box-shadow: 0 0 0 2px #17212f inset; }
.ya-hint { font-size: 11.5px; color: #6b7a90; margin: 0; line-height: 1.4; }
.ya-dots { display: flex; gap: 6px; }
.ya-dots i { width: 8px; height: 8px; border-radius: 99px; background: #cbd5e1; display: inline-block; }
.ya-dots i.on { background: #17212f; }
.ya-caption { margin-top: 4px; display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #2b3a55;
  background: #f1f5f9; border-radius: 999px; padding: 7px 16px; word-break: keep-all; }
.ya-caption::before { content: ''; width: 8px; height: 8px; border-radius: 99px; background: #2f6fdb; flex: none; }
.ya-caption.lesson { background: #fdecec; color: #b42323; }
.ya-caption.lesson::before { background: #d64545; }
</style>
