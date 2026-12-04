<!--
  컨테이너 야드 애니메이션 (클릭할 때마다 한 장면씩)
  사용: <YardAnim scenario="retrieve" />  또는  <YardAnim scenario="arrival" />
  슬라이드 머리말에 clicks: (장면 수 - 1) 을 적어 둘 것 (retrieve 4, arrival 5)

  - 잘못 쌓임(빨간색)은 장면마다 실제 규칙으로 계산: 자기 아래에 번호가 더 작은 컨테이너가 하나라도 있으면 잘못 쌓임
  - 컨테이너가 옮겨질 때는 크레인처럼 "위로 들기 → 옆으로 → 내려놓기" 순서로 움직임
-->
<script setup>
import { computed, ref, watch } from 'vue'
import { useSlideContext } from '@slidev/client'

const props = defineProps({ scenario: { type: String, required: true } })
const { $clicks } = useSlideContext()

// ------------------------------------------------------------------ 장면 데이터
const SCENARIOS = {
  retrieve: {
    num: { a: 9, b: 6, c: 1, d: 7, e: 8, f: 5, g: 4, h: 10, i: 3, j: 2 },
    exitLabel: '나가는 곳 →',
    frames: [
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g'], [], ['h', 'i', 'j']], focus: 'c', moves: 0,
        caption: '1번 컨테이너가 나갈 차례예요. 그런데 위에 7번과 8번이 막고 있어요.' },
      { stacks: [['a', 'b'], ['c', 'd'], ['f', 'g'], ['e'], ['h', 'i', 'j']], focus: 'c', moves: 1,
        caption: '크레인이 맨 위 8번을 빈 줄로 옮겨요. (헛수고 1번)' },
      { stacks: [['a', 'b'], ['c'], ['f', 'g'], ['e', 'd'], ['h', 'i', 'j']], focus: 'c', moves: 2,
        caption: '7번도 8번 위로 치워요. (헛수고 2번)' },
      { stacks: [['a', 'b'], [], ['f', 'g'], ['e', 'd'], ['h', 'i', 'j']], out: ['c'], moves: 2,
        caption: '이제야 1번이 나가요. 1개를 꺼내려고 2번이나 옮겼어요.' },
      { stacks: [['a', 'b'], [], ['f', 'g'], ['e', 'd'], ['h', 'i', 'j']], out: ['c'], moves: 2, lesson: true,
        caption: "먼저 나갈 컨테이너 위에 늦게 나갈 컨테이너가 있으면 = '잘못 쌓인 컨테이너' → 꺼낼 때마다 헛수고가 생겨요." },
    ],
  },
  arrival: {
    num: { a: 6, b: 3, c: 8, d: 5, e: 2, f: 7, g: 4, h: 9, i: 8, j: 1, k: 10, l: 3, n: 9 },
    newIds: ['n'],
    frames: [
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g'], ['h', 'i', 'j'], ['k', 'l']], queue: ['n'], moves: 0,
        caption: '곧 9번(늦게 나감)이 들어와요. 지금은 어느 줄 위에 놓아도 더 일찍 나갈 컨테이너를 깔고 앉아요.' },
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g', 'n'], ['h', 'i', 'j'], ['k', 'l']], moves: 0, tag: '그냥 두면',
        caption: '그냥 두면: 자동 규칙이 3줄(맨 위 4번) 위에 놓아요 → 9번이 잘못 쌓여요.' },
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g'], ['h', 'i', 'j'], ['k', 'l']], queue: ['n'], moves: 0, tag: '다시!',
        caption: '다시! 9번이 오기 전에 미리 한 번 옮겨 두면 어떨까요?' },
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g', 'l'], ['h', 'i', 'j'], ['k']], queue: ['n'], moves: 1, tag: '미리 정리',
        caption: '5줄 맨 위 3번을 3줄로 옮겨요. (이동 1번 = −0.1점)' },
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g', 'l'], ['h', 'i', 'j'], ['k', 'n']], moves: 1, tag: '미리 정리',
        caption: '이제 9번은 10번 위에 안전하게! 잘못 쌓임 1개를 막았으니 점수 = 1 − 0.1 = +0.9' },
      { stacks: [['a', 'b'], ['c', 'd', 'e'], ['f', 'g', 'l'], ['h', 'i', 'j'], ['k', 'n']], moves: 1, tag: '미리 정리', lesson: true,
        caption: '이게 우리가 풀 문제예요: 새 컨테이너가 오기 전에, 몇 번 어떻게 옮겨 둘지 정하기.' },
    ],
  },
}

const S = computed(() => SCENARIOS[props.scenario])
const idx = computed(() => Math.max(0, Math.min($clicks.value ?? 0, S.value.frames.length - 1)))
const frame = computed(() => S.value.frames[idx.value])

// ------------------------------------------------------------------ 위치 계산
const BW = 62, BH = 36, PITCH = 76, X0 = 24, GROUND = 300, RAIL = 22, LIFT = 46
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
  if (out >= 0) return { x: sideX.value, y: GROUND - BH, o: 0.35 }
  return { x: sideX.value, y: 70, o: 0 }
}
const pos = computed(() => Object.fromEntries(ids.value.map(id => [id, posOf(frame.value, id)])))

// 잘못 쌓임: 자기 아래에 번호가 더 작은 것이 하나라도 있으면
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

// ------------------------------------------------------------------ 크레인 움직임
const els = {}
const setEl = id => el => { if (el) els[id] = el }
const trolley = ref(null)
const trolleyX = computed(() => {
  if (idx.value === 0) return X0
  const from = S.value.frames[idx.value - 1], to = frame.value
  for (const id of ids.value) {
    const a = posOf(from, id), b = posOf(to, id)
    if (a.x !== b.x || a.y !== b.y) return b.x
  }
  return X0
})

watch(idx, (cur, prev) => {
  if (prev === undefined) return
  const from = S.value.frames[prev], to = S.value.frames[cur]
  let moved = false
  for (const id of ids.value) {
    const a = posOf(from, id), b = posOf(to, id)
    if (a.x === b.x && a.y === b.y && a.o === b.o) continue
    const el = els[id]
    if (!el || !el.animate) continue
    const frames = [
      { left: `${a.x}px`, top: `${a.y}px`, opacity: a.o },
      { left: `${a.x}px`, top: `${LIFT}px`, opacity: a.o, offset: 0.3 },
      { left: `${b.x}px`, top: `${LIFT}px`, opacity: a.o, offset: 0.7 },
      { left: `${b.x}px`, top: `${b.y}px`, opacity: b.o },
    ]
    el.animate(frames, { duration: 1400, easing: 'ease-in-out', fill: 'backwards' })
    if (!moved && trolley.value?.animate) {
      trolley.value.animate([
        { left: `${a.x}px` }, { left: `${a.x}px`, offset: 0.3 }, { left: `${b.x}px`, offset: 0.7 }, { left: `${b.x}px` },
      ], { duration: 1400, easing: 'ease-in-out', fill: 'backwards' })
      moved = true
    }
  }
})
</script>

<template>
  <div class="ya-wrap">
    <div class="ya-canvas" :style="{ width: width + 'px', height: GROUND + 34 + 'px' }">
      <!-- 크레인 레일 + 이동대 -->
      <div class="ya-rail" :style="{ top: RAIL + 'px', width: width - 10 + 'px' }" />
      <div ref="trolley" class="ya-trolley" :style="{ left: trolleyX + 'px', top: RAIL - 7 + 'px', width: BW + 'px' }">크레인</div>
      <div class="ya-max" :style="{ top: GROUND - 6 * BH - 2 + 'px', left: X0 - 8 + 'px', width: nStacks * PITCH + 2 + 'px' }"><span>최대 6층</span></div>
      <!-- 바닥과 줄 번호 -->
      <div class="ya-ground" :style="{ top: GROUND + 'px', left: X0 - 8 + 'px', width: nStacks * PITCH + 2 + 'px' }" />
      <div v-for="s in nStacks" :key="'l' + s" class="ya-label" :style="{ left: X0 + (s - 1) * PITCH + 'px', top: GROUND + 6 + 'px', width: BW + 'px' }">{{ s }}줄</div>
      <!-- 오른쪽: 들어올 곳 / 나가는 곳 -->
      <div v-if="props.scenario === 'arrival'" class="ya-side" :style="{ left: sideX - 6 + 'px', top: 46 + 'px' }">들어올<br>컨테이너</div>
      <div v-if="props.scenario === 'retrieve'" class="ya-side" :style="{ left: sideX - 6 + 'px', top: GROUND - BH - 30 + 'px' }">{{ S.exitLabel }}</div>
      <!-- 컨테이너 -->
      <div v-for="id in ids" :key="id" :ref="setEl(id)" class="ya-box"
           :class="{ bad: bad.has(id), new: inQueue.has(id), focus: frame.focus === id }"
           :style="{ left: pos[id].x + 'px', top: pos[id].y + 'px', opacity: pos[id].o, width: BW + 'px', height: BH - 3 + 'px' }">
        {{ S.num[id] }}
      </div>
    </div>
    <div class="ya-side-panel">
      <div v-if="frame.tag" class="ya-tag">{{ frame.tag }}</div>
      <div class="ya-stat"><span>옮긴 횟수</span><b>{{ frame.moves }}번</b></div>
      <div class="ya-stat"><span>잘못 쌓인 컨테이너</span><b :class="{ red: bad.size > 0 }">{{ bad.size }}개</b></div>
      <div class="ya-legend">
        <span><i class="o" />제자리</span><span><i class="r" />잘못 쌓임</span><span v-if="props.scenario === 'arrival'"><i class="t" />새 컨테이너</span><span v-if="props.scenario === 'retrieve'"><i class="y" />지금 나갈 컨테이너</span>
      </div>
      <p class="ya-hint">번호가 작을수록 먼저 나가요 · 크레인은 맨 위만 들 수 있어요</p>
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
.ya-side { position: absolute; font-size: 12px; color: #2a9d8f; font-weight: 700; line-height: 1.2; }
.ya-box {
  position: absolute; border-radius: 6px; background: #e8702a; color: #fff; font-weight: 800; font-size: 17px;
  display: flex; align-items: center; justify-content: center; transition: background-color 0.4s, box-shadow 0.3s;
}
.ya-box.bad { background: #d64545; }
.ya-box.new { background: #2a9d8f; }
.ya-box.focus { box-shadow: 0 0 0 3px #f2b134; }
.ya-focus { position: absolute; left: 110%; white-space: nowrap; font-size: 12px; color: #b7791f; font-weight: 700; }
.ya-side-panel { flex: 1; display: flex; flex-direction: column; gap: 10px; padding-top: 30px; }
.ya-tag { align-self: flex-start; background: #17212f; color: #fff; font-weight: 700; font-size: 14px; border-radius: 6px; padding: 3px 10px; }
.ya-stat { background: #eef2f6; border-radius: 10px; padding: 8px 12px; display: flex; justify-content: space-between; align-items: baseline; font-size: 14px; color: #2b3a55; }
.ya-stat b { font-size: 22px; color: #17212f; }
.ya-stat b.red { color: #d64545; }
.ya-legend { display: flex; flex-wrap: wrap; gap: 10px; font-size: 12px; color: #2b3a55; }
.ya-legend i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 4px; vertical-align: -1px; }
.ya-legend i.y { background: #fff; box-shadow: 0 0 0 2px #f2b134 inset; }
.ya-legend i.o { background: #e8702a; } .ya-legend i.r { background: #d64545; } .ya-legend i.t { background: #2a9d8f; }
.ya-hint { font-size: 12px; color: #6b7a90; margin: 0; line-height: 1.4; }
.ya-caption { margin-top: 6px; font-size: 18px; font-weight: 700; color: #17212f; min-height: 2.6em; word-break: keep-all; }
.ya-caption.lesson { color: #e8702a; }
</style>
