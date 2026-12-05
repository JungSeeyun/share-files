<!--
  팀 실험 지도: 팀원별 가로줄 × 시기별 세로칸, 실험마다 카드, 팀원 사이에 넘겨준 것은 화살표
-->
<script setup>
const PHASES = [
  { t: '기반', d: '11-15 ~ 16' },
  { t: 'PPO 개선', d: '11-19 ~ 24' },
  { t: '모방학습 도입', d: '11-25 ~ 26' },
  { t: '최종 모델 · 확장', d: '11-27 ~ 30' },
  { t: '검증 · 일반화', d: '12-01 ~ 04' },
]
const LANES = [
  { key: 's', name: '시윤', color: '#e8702a', tint: '#fdf1e8', h: 262 },
  { key: 'k', name: '석현', color: '#2a9d8f', tint: '#ecf7f5', h: 100 },
  { key: 'y', name: '예은', color: '#2f6fdb', tint: '#eef3fd', h: 178 },
]
// st: ok(효과 있음·채택) | no(효과 없음) | base(바탕) | wip(진행 중) | star(최종 모델) | info(검증·비교)
const CARDS = [
  { id: 's1', lane: 's', col: 0, row: 0, date: '11-15', t: '문제 생성기 · 강화학습 환경', r: '무작위형 · 시나리오형 1,350가지', st: 'base' },
  { id: 's2', lane: 's', col: 0, row: 1, date: '11-16', t: '첫 PPO (줄 10·20·40 공용)', r: '100만 → 500만, 300만부터 정체 · 2.76', st: 'no' },
  { id: 's3', lane: 's', col: 1, row: 0, date: '11-20', t: '줄 10 전용 PPO', r: '+0.6 / +0.9 → 기본 모델 3.36', st: 'ok' },
  { id: 's4', lane: 's', col: 1, row: 1, date: '11-24', t: '엔트로피 보너스 · 신경망 256 · 안정화', r: '모두 나빠짐 → 병목 아님', st: 'no' },
  { id: 's5', lane: 's', col: 1, row: 2, date: '11-25', t: '미리보기 (관측 보강)', r: '+3.3 → 6.70, 단순 규칙 수준', st: 'ok' },
  { id: 's6', lane: 's', col: 2, row: 0, date: '11-25', t: '빔 16 선생 → BC → PPO', r: '9.54 (빔 64의 84%)', st: 'ok' },
  { id: 's7', lane: 's', col: 2, row: 1, date: '11-26', t: '이동 줄이기', r: '최고 시점 멈춤만 효과 (+0.5) · 비용↑ ✗', st: 'ok' },
  { id: 's8', lane: 's', col: 4, row: 0, date: '12-04', t: '최적값 비교 (정확해법 · 빔 1024)', r: '최고 기록의 99.1% · 0.1초', st: 'info' },
  { id: 's9', lane: 's', col: 4, row: 1, date: '12-02', t: '예은 줄 20 실험 C 대신 실행', r: '9.3시간 → 결과 전달', st: 'base' },
  { id: 'k1', lane: 'k', col: 1, row: 0, date: '11-22', t: 'L2BR 논문 구조 옮기기', r: '빔 선생 → IL → SIL, 정확해법 구현', st: 'ok' },
  { id: 'k2', lane: 'k', col: 2, row: 0, date: '11-26', t: '학습 데이터 종류 · 양 6조건', r: '혼합 3,000이 최고 (빔보다 좋음)', st: 'info' },
  { id: 'k3', lane: 'k', col: 3, row: 0, date: '11-30', t: '줄 20: SIL vs REINFORCE', r: 'REINFORCE 우세 (시드 1)', st: 'info' },
  { id: 'y1', lane: 'y', col: 2, row: 0, date: '11-26', t: '단순 신경망 + 힌트 + BC', r: '전부 합쳐야 단순 규칙 넘음 7.87', st: 'info' },
  { id: 'y2', lane: 'y', col: 3, row: 0, date: '11-27', t: 'L2BR 구조 + 미리보기 → IL + PPO', r: '12.06 / 12.55, 빔 64보다 높음', st: 'star' },
  { id: 'y3', lane: 'y', col: 3, row: 1, date: '11-30', t: '빠른 환경 · 두 분포 섞은 모델', r: '전용 모델과 차이 없음', st: 'ok' },
  { id: 'y4', lane: 'y', col: 4, row: 0, date: '12-01', t: '크기 일반화 (줄 20 · 40)', r: '재학습 없이도 기준선보다 좋음', st: 'ok' },
  { id: 'y5', lane: 'y', col: 4, row: 1, date: '12-01~', t: '줄 20 추가 학습 A · B · C', r: '진행 중', st: 'wip' },
]
// 팀원 사이로 넘겨준 것
const LINKS = [
  { a: 's6', b: 'y2', label: '미리보기 · 빔 16 선생 · IL→PPO' },
  { a: 'k1', b: 'y2', label: 'L2BR 구조 · IL+SIL 코드' },
  { a: 'y2', b: 's8', label: '최종 모델 평가' },
]
const CHAIN = [['s2', 's3'], ['s3', 's4'], ['s4', 's5'], ['s5', 's6'], ['s6', 's7'], ['k1', 'k2'], ['k2', 'k3'], ['y2', 'y3'], ['y3', 'y4'], ['y4', 'y5']]

const X0 = 96, TOP = 54, CW = 234, CARD_W = 214, CARD_H = 76, GAP = 9, PAD = 12
const laneTop = {}
let acc = TOP
for (const l of LANES) { laneTop[l.key] = acc; acc += l.h + 10 }
const H = acc
const W = X0 + CW * PHASES.length + 10
const pos = Object.fromEntries(CARDS.map(c => [c.id, {
  x: X0 + c.col * CW + (CW - CARD_W) / 2,
  y: laneTop[c.lane] + PAD + c.row * (CARD_H + GAP),
}]))
const laneOf = Object.fromEntries(LANES.map(l => [l.key, l]))
const box = id => ({ left: pos[id].x + 'px', top: pos[id].y + 'px', width: CARD_W + 'px', height: CARD_H + 'px' })
const edge = (a, b) => {
  const A = pos[a], B = pos[b]
  if (Math.abs(A.x - B.x) < 5) return { d: `M${A.x + CARD_W / 2},${A.y + CARD_H} V${B.y}`, mx: A.x + CARD_W / 2, my: (A.y + CARD_H + B.y) / 2 }
  const x1 = A.x + CARD_W, y1 = A.y + CARD_H / 2, x2 = B.x, y2 = B.y + CARD_H / 2
  const c = (x2 - x1) / 2
  return { d: `M${x1},${y1} C${x1 + c},${y1} ${x2 - c},${y2} ${x2},${y2}`, mx: (x1 + x2) / 2, my: (y1 + y2) / 2 }
}
// 팀원 사이 화살표: 카드 사이 빈 곳으로 꺾어서
const colX = i => X0 + i * CW
const route = (l) => {
  const A = pos[l.a], B = pos[l.b]
  if (l.a === 's6') {            // 시윤 → 예은: 오른쪽으로 나가 빈 칸에서 아래로
    const x1 = A.x + CARD_W, y1 = A.y + CARD_H / 2, xv = colX(3), y2 = B.y + CARD_H / 2
    return { d: `M${x1},${y1} H${xv} V${y2} H${B.x}`, lx: xv + 118, ly: y1 + 74 }
  }
  if (l.a === 'k1') {            // 석현 → 예은: 아래 줄 사이 틈으로 가서 오른쪽, 다시 아래로
    const x1 = A.x + 40, y1 = A.y + CARD_H, gy = laneTop.y - 5, xv = B.x + 70
    return { d: `M${x1},${y1} V${gy} H${xv} V${B.y}`, lx: (x1 + xv) / 2, ly: gy }
  }
  // 예은 → 시윤: 오른쪽으로 나가 칸 경계에서 위로
  const x1 = A.x + CARD_W, y1 = A.y + CARD_H / 2, xv = colX(4), y2 = B.y + CARD_H / 2
  return { d: `M${x1},${y1} H${xv} V${y2} H${B.x}`, lx: xv + 100, ly: laneTop.k + 50 }
}
const ST = { ok: '효과 있음 · 채택', no: '효과 없음', base: '바탕 · 지원', wip: '진행 중', star: '최종 모델', info: '비교 · 검증' }
</script>

<template>
  <div class="tm" :style="{ width: W + 'px', height: H + 'px' }">
    <!-- 시기 머리 -->
    <div v-for="(p, i) in PHASES" :key="p.t" class="tm-phase" :style="{ left: X0 + i * CW + 'px', width: CW + 'px' }">
      <b>{{ p.t }}</b><span>{{ p.d }}</span>
    </div>
    <!-- 팀원 줄 -->
    <div v-for="l in LANES" :key="l.key" class="tm-lane" :style="{ top: laneTop[l.key] + 'px', height: l.h + 'px', background: l.tint }">
      <div class="tm-name" :style="{ color: l.color }">{{ l.name }}</div>
    </div>
    <div v-for="i in PHASES.length - 1" :key="'v' + i" class="tm-vline" :style="{ left: X0 + i * CW + 'px', top: TOP + 'px', height: H - TOP + 'px' }" />
    <!-- 화살표 -->
    <svg :width="W" :height="H" class="tm-svg">
      <defs>
        <marker id="tm-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#94a3b8" /></marker>
        <marker id="tm-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#17212f" /></marker>
      </defs>
      <path v-for="([a, b], k) in CHAIN" :key="'c' + k" :d="edge(a, b).d" fill="none" stroke="#cbd5e1" stroke-width="2" marker-end="url(#tm-a)" />
      <g v-for="(l, k) in LINKS" :key="'l' + k">
        <path :d="route(l).d" fill="none" stroke="#17212f" stroke-width="2.4" stroke-dasharray="6 4" stroke-linejoin="round" marker-end="url(#tm-b)" />
      </g>
    </svg>
    <div v-for="(l, k) in LINKS" :key="'lb' + k" class="tm-link" :style="{ left: route(l).lx + 'px', top: route(l).ly + 'px' }">{{ l.label }}</div>
    <!-- 카드 -->
    <div v-for="c in CARDS" :key="c.id" class="tm-card" :class="c.st" :style="{ ...box(c.id), '--c': laneOf[c.lane].color }">
      <div class="tm-top"><span class="tm-date">{{ c.date }}</span><span class="tm-st" :class="c.st">{{ ST[c.st] }}</span></div>
      <div class="tm-t">{{ c.t }}</div>
      <div class="tm-r">{{ c.r }}</div>
    </div>
  </div>
</template>

<style scoped>
.tm { position: relative; }
.tm-svg { position: absolute; inset: 0; pointer-events: none; z-index: 2; }
.tm-phase { position: absolute; top: 4px; text-align: center; display: flex; flex-direction: column; }
.tm-phase b { font-size: .92rem; color: var(--navy); }
.tm-phase span { font-size: .7rem; color: var(--gray); }
.tm-lane { position: absolute; left: 0; right: 0; border-radius: 14px; }
.tm-name { position: absolute; left: 22px; top: 50%; transform: translateY(-50%); font-size: 1.25rem; font-weight: 800; }
.tm-vline { position: absolute; border-left: 1px dashed #d5dce5; z-index: 1; }
.tm-card { position: absolute; z-index: 3; background: #fff; border-radius: 10px; padding: 7px 10px; box-shadow: 0 1px 4px rgba(15, 23, 42, .08); border: 1.5px solid #e2e8f0; display: flex; flex-direction: column; }
.tm-card.star { border: 2.5px solid var(--amber); background: #fffaf0; box-shadow: 0 0 0 4px rgba(242, 177, 52, .18); }
.tm-card.no { background: #f8fafc; }
.tm-card.no .tm-t, .tm-card.no .tm-r { color: #94a3b8; }
.tm-card.wip { border-style: dashed; background: #fbfcfe; }
.tm-top { display: flex; justify-content: space-between; align-items: center; }
.tm-date { font-size: .62rem; font-weight: 800; color: var(--c); }
.tm-st { font-size: .56rem; font-weight: 800; border-radius: 99px; padding: 1px 6px; }
.tm-st.ok { background: #e3f4ec; color: #1f7a4f; }
.tm-st.no { background: #eef1f5; color: #8a96a8; }
.tm-st.base { background: #eef1f5; color: #475569; }
.tm-st.wip { background: #fff; color: #8a96a8; border: 1px dashed #cbd5e1; }
.tm-st.star { background: var(--amber); color: var(--navy); }
.tm-st.info { background: #e8effc; color: #1e4fa8; }
.tm-t { font-size: .74rem; font-weight: 800; color: var(--navy); line-height: 1.25; margin-top: 3px; word-break: keep-all; }
.tm-r { font-size: .64rem; color: var(--slate); line-height: 1.3; margin-top: 2px; word-break: keep-all; }
.tm-link { position: absolute; z-index: 4; transform: translate(-50%, -50%); background: #17212f; color: #fff; font-size: .6rem; font-weight: 700; border-radius: 99px; padding: 2px 8px; white-space: nowrap; }
</style>
