---
theme: default
title: 컨테이너 야드, 미리 정리하기
info: 문제 인식 · 주제 설정 · 환경 세팅 · 학습 · 결과 · 해석과 한계
fonts:
  sans: Noto Sans KR
  weights: '400,700,800'
aspectRatio: 16/9
canvasWidth: 980
transition: fade
class: dark-bg
---

<div class="flex h-full items-center justify-between">
<div>
  <div class="text-5xl font-extrabold leading-tight">컨테이너 야드,<br/>미리 정리하기</div>
  <p class="mt-6 text-lg" style="color:#cadce8">새로 들어올 컨테이너와 옮기는 횟수까지 생각하는 강화학습</p>
</div>
<div>
  <div class="flex justify-end mb-2"><div class="stack"><div class="box new">5</div></div></div>
  <div class="yard" style="border-color:#6b7a90">
    <div class="stack"><div class="box">9</div><div class="box">7</div><div class="box">3</div></div>
    <div class="stack"><div class="box">8</div><div class="box">6</div><div class="box">5</div><div class="box">2</div></div>
    <div class="stack"><div class="box">10</div><div class="box">4</div></div>
    <div class="stack"><div class="box">9</div><div class="box">8</div><div class="box">6</div><div class="box">3</div><div class="box">1</div></div>
  </div>
</div>
</div>

<!--
안녕하세요. 저희는 **새 컨테이너가 들어오기 전에 크레인이 야드를 미리 정리하도록** AI를 학습시켰습니다.
-->

---

# 목차

<div class="toc">
  <div class="toc-row"><span class="toc-no">01</span><div><b>문제 인식</b><small>컨테이너를 꺼낼 때 · 새 컨테이너가 들어올 때</small></div></div>
  <div class="toc-row"><span class="toc-no">04</span><div><b>학습</b><small>데이터셋 생성 → 알고리즘 적용 → 파인튜닝</small></div></div>
  <div class="toc-row"><span class="toc-no">02</span><div><b>주제 설정</b><small>주제 · 왜 강화학습 · MaskablePPO</small></div></div>
  <div class="toc-row"><span class="toc-no">05</span><div><b>결과</b><small>성능 비교</small></div></div>
  <div class="toc-row"><span class="toc-no">03</span><div><b>환경 세팅</b><small>모델 구성 → 시뮬레이션 구성</small></div></div>
  <div class="toc-row"><span class="toc-no">06</span><div><b>해석 · 한계</b><small>왜 그런 결과가 나왔나 · 남은 과제</small></div></div>
</div>

<!--
오늘은 문제, 주제, 환경, 이렇게 **세 가지**를 말씀드리겠습니다.
-->

---
layout: center
---

<SectionTitle :no="1" title="문제 인식" />

<!--
첫 번째, 문제입니다.
-->

---

# 컨테이너를 꺼낼 때

<div class="prob-rules">
  <span><i class="num-mini">#</i>번호 = 나가는 순서 (1번이 가장 먼저)</span>
  <span><i class="num-mini">↑</i>크레인은 맨 위만 들 수 있다</span>
  <span class="legend-in"><i style="background:var(--blue)"></i>문제없음 <i style="background:var(--red)"></i>오배치</span>
</div>

<div class="story">
  <div class="scene">
    <div class="scene-head"><span class="scene-no">1</span>1번이 나갈 차례</div>
    <YardFrame :stacks="[[9,6],[1,7,8],[5,4],[],[10,3,2]]" :focus="['1-0']" />
    <p class="scene-cap">그런데 위에 <b class="k-red">7번 · 8번</b>이 막고 있다</p>
  </div>
  <div class="story-arrow">→</div>
  <div class="scene">
    <div class="scene-head"><span class="scene-no">2</span>위의 것부터 치우기</div>
    <YardFrame :stacks="[[9,6],[1],[5,4],[8,7],[10,3,2]]" :mark="['3-0','3-1']" :focus="['1-0']" />
    <p class="scene-cap">8번 → 7번을 빈 줄로 <b>(헛수고 2번)</b></p>
  </div>
  <div class="story-arrow">→</div>
  <div class="scene">
    <div class="scene-head"><span class="scene-no">3</span>이제야 1번이 나감</div>
    <YardFrame :stacks="[[9,6],[],[5,4],[8,7],[10,3,2]]" :top="[{ col: 1, num: 1, kind: 'out' }]" />
    <p class="scene-cap">1개를 꺼내려고 <b>2번이나 옮김</b></p>
  </div>
</div>

<div class="sum-line"><span class="sum-tag">한 줄 요약</span><span>먼저 나갈 컨테이너 위에 늦게 나갈 컨테이너가 쌓이면 <b>오배치</b> → 꺼낼 때마다 <b>헛수고(추가 이동)</b>가 생긴다</span></div>

<!--
**컨테이너가 잘못 쌓여 있으면, 꺼낼 때마다 쓸데없는 이동이 생깁니다.** 책을 쌓아 뒀는데 지금 필요한 책이 맨 아래에 있는 것과 같습니다.

화면의 숫자는 나가는 순서이고, 1번이 가장 먼저 나갑니다. 크레인은 맨 위 것만 들 수 있습니다. 왼쪽에서 1번을 꺼내려면, 가운데처럼 위의 8번과 7번을 먼저 치워야 합니다.

이렇게 먼저 나갈 것이 늦게 나갈 것에 깔린 상태를 **오배치**라고 하고, 빨간색으로 표시했습니다.
-->

---

# 새 컨테이너가 들어올 때

<div class="prob-rules">
  <span><i class="num-mini new">↓</i>들어올 컨테이너는 번호 · 순서를 미리 안다</span>
  <span><i class="num-mini">⚙</i>새 컨테이너는 자동 규칙이 쌓는다</span>
</div>

<div class="story">
  <div class="scene">
    <div class="scene-head"><span class="scene-no">1</span>곧 9번이 들어옴</div>
    <YardFrame :stacks="[[6,3],[8,5,2],[7,4],[9,8,1],[10,3]]" :top="[{ col: 4, num: 9, kind: 'new' }]" />
    <p class="scene-cap">늦게 나갈 9번은 어디 놓아도<br/>먼저 나갈 것 위에 앉는다</p>
  </div>
  <div class="story-arrow">→</div>
  <div class="scene bad-scene">
    <div class="scene-head"><span class="scene-no red">A</span>그냥 두면</div>
    <YardFrame :stacks="[[6,3],[8,5,2],[7,4,9],[9,8,1],[10,3]]" :mark="['2-2']" />
    <p class="scene-cap">자동 규칙이 4번 위에 놓아<br/><b class="k-red">9번이 오배치</b></p>
  </div>
  <div class="story-vs">vs</div>
  <div class="scene good-scene">
    <div class="scene-head"><span class="scene-no blue">B</span>미리 한 번 옮기면</div>
    <YardFrame :stacks="[[6,3],[8,5,2],[7,4,3],[9,8,1],[10,9]]" :mark="['2-2','4-1']" />
    <p class="scene-cap">5줄의 3번을 옮겨 두면 9번은 10번 위에<br/><b class="k-blue">이동 1번으로 오배치 1개를 막음</b></p>
  </div>
</div>

<div class="sum-line"><span class="sum-tag">한 줄 요약</span><span>새 컨테이너가 <b>오기 전에</b> 조금만 정리해 두면 오배치를 막을 수 있다</span></div>

<!--
**새 컨테이너가 오기 전에 조금만 정리해 두면, 오배치를 막을 수 있습니다.**

새 컨테이너의 자리는 정해진 규칙이 고릅니다. 왼쪽처럼 곧 9번이 들어옵니다. 가운데처럼 그냥 두면 9번이 4번 위에 놓여서 오배치가 생깁니다. 하지만 오른쪽처럼 3번을 **한 번만** 옮겨 두면, 9번이 10번 위에 놓여서 오배치가 생기지 않습니다.

**한 번 옮기는 비용으로 오배치 하나를 막은 것**입니다.
-->

---
layout: center
---

<SectionTitle :no="2" title="주제 설정" />

<!--
두 번째, 저희가 풀려는 문제입니다.
-->

---
class: topic-slide
---

# 주제

<div class="topic2">
  <div class="topic2-kicker">우리가 풀려는 문제</div>
  <div class="topic2-text">
    <span class="hl-amber">새로 들어올 컨테이너</span>까지 고려해서,<br/>
    <span class="hl-blue">옮기는 횟수를 아끼며</span><br/>
    야드를 <b>미리 정리하는</b> 문제를<br/>
    <span class="k-orange">강화학습</span>으로 풀겠다
  </div>
</div>
<div class="topic2-art" aria-hidden="true">
  <div class="ta-new"></div><div class="ta-drop"></div>
  <div class="ta-yard">
    <div class="ta-st"><i></i><i></i><i></i></div>
    <div class="ta-st"><i></i><i></i></div>
    <div class="ta-st"><i></i><i></i><i></i><i></i></div>
    <div class="ta-st"><i></i></div>
    <div class="ta-st"><i></i><i></i><i></i></div>
  </div>
</div>

<!--
한 문장으로 말하면, **새로 들어올 컨테이너까지 생각해서, 옮기는 횟수는 아끼면서, 야드를 미리 정리하는 방법**을 강화학습으로 찾는 것입니다.
-->

---

# 왜 강화학습

<p class="lead"><span class="pick-tag">한 줄로</span><b>정답은 구하기 어렵지만, 연습은 얼마든지 시킬 수 있다</b></p>

<div class="grid grid-cols-[1fr_1.35fr] gap-6 items-center">
<div class="flex flex-col items-center gap-2">
  <p class="text-sm k-slate text-center mb-1"><b>강화학습</b> = 직접 해 보고 점수를 받으며,<br/>점수가 높아지는 쪽으로 스스로 배우기</p>
  <div class="card blue text-center w-64"><div class="font-bold text-lg k-blue">야드 시뮬레이터</div><p>규칙대로 결과와 점수를 바로 계산</p></div>
  <div class="flex items-center gap-6 text-sm k-slate font-bold"><span>↓ 지금 야드 모습</span><span>한 수 ↑</span></div>
  <div class="card navy text-center w-64"><div class="font-bold text-lg">AI (크레인)</div><p style="color:#cadce8">보고 → 한 수 두고 → 점수 받기</p></div>
  <div class="k-orange font-bold mt-2">이 반복을 수백만 번 = 연습</div>
</div>
<div class="flex flex-col gap-3">
  <div class="card"><h3>① 정답 풀이는 구하기 어려움</h3><p>한 번에 고를 수 있는 수가 최대 90가지 → 10번만 옮겨도 약 10<sup>19</sup>가지 경우</p></div>
  <div class="card"><h3>② 컴퓨터로 똑같이 재현 가능</h3><p>규칙이 분명해서, 한 수 둘 때마다 결과와 점수를 바로 계산</p></div>
  <div class="card"><h3>③ 연습 문제를 끝없이 만들 수 있음</h3><p>문제 생성기로 매 판 새 문제 → 정답지 없이도 수백만 판 연습</p></div>
</div>
</div>

<!--
**강화학습을 쓴 이유는, 정답을 구하기는 어렵지만 연습은 얼마든지 시킬 수 있기 때문입니다.**

강화학습은 AI가 직접 해 보고 점수를 받으며, 점수가 높아지는 쪽으로 스스로 배우는 방법입니다. 자전거를 넘어지며 배우는 것과 같습니다. **열 번만 옮겨도 경우의 수가 10의 19제곱**이라 정답은 어렵지만, 야드는 컴퓨터로 똑같이 만들 수 있어서 연습은 끝없이 시킬 수 있습니다.
-->

---

# MaskablePPO

<div class="grid grid-cols-2 gap-6">
<div class="card">
  <div class="text-xl font-extrabold k-red">Maskable <span class="text-base font-bold" style="color:var(--navy)">= 둘 수 없는 행동 가리기</span></div>
  <p class="mt-2">품절 버튼이 안 눌리는 자판기처럼, 지금 둘 수 없는 행동은 <b>고를 확률을 0으로</b> 막고 둘 수 있는 행동 안에서만 고른다</p>
  <div class="mt-4 flex flex-col gap-1 text-sm">
    <div class="flex items-center gap-2"><span class="w-36">2줄 → 4줄 옮기기</span><div class="h-4 rounded" style="width:140px;background:var(--blue)"></div><span>45%</span></div>
    <div class="flex items-center gap-2"><span class="w-36">5줄 → 3줄 옮기기</span><div class="h-4 rounded" style="width:90px;background:var(--blue)"></div><span>30%</span></div>
    <div class="flex items-center gap-2"><span class="w-36">멈추기</span><div class="h-4 rounded" style="width:75px;background:var(--blue)"></div><span>25%</span></div>
    <div class="flex items-center gap-2 muted"><span class="w-36 line-through">4줄(빈 줄)에서 꺼내기</span><span class="k-red font-bold">0% (가림)</span></div>
    <div class="flex items-center gap-2 muted"><span class="w-36 line-through">꽉 찬 줄에 놓기</span><span class="k-red font-bold">0% (가림)</span></div>
  </div>
</div>
<div class="card">
  <div class="text-xl font-extrabold k-blue">PPO <span class="text-base font-bold" style="color:var(--navy)">= 확률을 조금씩 고치며 배우기</span></div>
  <p class="mt-2">상황마다 <b>각 행동을 고를 확률</b>을 배운다</p>
  <div class="flex items-center gap-2 mt-4 text-sm font-bold">
    <div class="card" style="background:var(--blue);color:#fff;padding:.5rem .8rem">해 보기</div><span class="arrow text-base">→</span>
    <div class="card" style="background:var(--teal);color:#fff;padding:.5rem .8rem">점수 보기</div><span class="arrow text-base">→</span>
    <div class="card" style="background:var(--slate);color:#fff;padding:.5rem .8rem">확률 고치기</div>
  </div>
  <p class="mt-4">좋았던 행동은 더 자주, 나빴던 행동은 덜 자주.<br/><b>단, 한 번에 너무 크게 바꾸지 않게 제한</b>해서 학습이 안정적</p>
</div>
</div>
<div class="pick"><span class="pick-tag">선택 이유</span><span>둘 수 없는 행동이 매 순간 바뀌는 우리 문제에서, 그런 행동을 확률 0으로 가려 <b>헛된 시도 없이 빠르고 안정적으로</b> 배울 수 있어서</span></div>

<!--
**학습 방법은 MaskablePPO이고, 고른 이유는 못 하는 행동을 아예 빼고 배울 수 있어서입니다.**

Maskable은 자판기에서 품절된 버튼이 눌리지 않는 것처럼, 빈 줄에서 꺼내기 같은 지금 못 하는 행동을 가립니다. PPO는 좋았던 행동을 더 자주 하도록 **조금씩만** 고쳐서, 안정적으로 배우는 방법입니다.
-->

---
layout: center
---

<SectionTitle :no="3" title="환경 세팅" sub="모델 구성" />

<!--
세 번째, AI가 연습할 환경입니다.
-->

---

# 강화학습 구성

<p class="lead">강화학습 구성은 <b>에이전트</b>, <b>환경</b>, <b>상태</b>, <b>행동</b>, <b>보상</b>이다.</p>

<RLPentagon />

<p class="foot">한 수 두고 → 결과와 점수 받고 → 다시 한 수 · 이 반복을 문제 하나가 끝날 때까지 (멈추기 또는 이동 상한)</p>

<!--
**강화학습은 AI가 한 수 두고, 결과와 점수를 받고, 다시 한 수 두는 반복입니다.** 그 반복을 다섯 가지 요소가 만듭니다.

**에이전트**는 크레인을 움직이는 AI, **행동**은 무엇을 어디로 옮길지 또는 멈출지, **환경**은 야드 시뮬레이터, **상태**는 지금 야드 모습, **보상**은 그 한 수의 점수입니다. 이 중 핵심 세 가지를 보겠습니다.
-->

---

# 보상

<RLPentagon focus="reward" role="한 수를 둘 때마다 시뮬레이터가 주는 점수 → AI는 이 점수의 합이 커지는 쪽으로 행동 확률을 고친다">
<div class="grid grid-cols-[1.15fr_1fr] gap-6 items-start">
<div class="flex flex-col gap-3">
  <div class="formula"><div class="formula-kicker">오배치를 줄인 만큼 받는 점수</div>보상 = <span class="k-blue">M(옮기기 전) − M(옮긴 후)</span> <span class="muted">− 0.1</span></div>
  <div class="card soft">
    <h3>M = 예상 오배치</h3>
    <p>지금 멈추면 결국 생길 오배치 수 (새 컨테이너를 자동 규칙대로 다 쌓은 뒤) → <b>한 수마다 새 컨테이너까지 생각한 점수</b></p>
  </div>
</div>
<div class="flex flex-col gap-2">
  <div class="ex"><span>M 20 → 18 (2개 줄임) · 2 − 0.1</span><b class="k-green">+1.9</b></div>
  <div class="ex"><span>M 20 → 17 (3개 줄임) · 3 − 0.1</span><b class="k-green">+2.9</b></div>
  <div class="ex"><span>멈추기 (더 옮기지 않음)</span><b>0</b></div>
</div>
</div>
<div class="card soft gamma"><p><b>할인율 γ = 1로 정한 이유</b> <span class="muted">(할인율 = 나중 점수를 얼마나 깎아서 볼지)</span> · 한 판은 반드시 끝나므로 할인 없이 더해야 보상의 합이 우리가 원하는 최종 점수와 같아짐. 학습 곡선이 심하게 흔들리면 γ = 0.999와 보상식 조정 고려</p></div>
</RLPentagon>

<!--
**보상은 오배치를 줄인 만큼 주는 점수입니다.**

기준은 M, '지금 멈추면 결국 오배치가 몇 개 생기는가'입니다. 옮겨서 M이 2개 줄면, 2점에서 이동 비용 0.1을 빼 1.9점입니다.

할인율은 나중 점수를 얼마나 깎아서 볼지 정하는 값인데, 1로 두었습니다. 한 판은 반드시 끝나기 때문에, 깎지 않고 다 더해야 **총점이 우리가 원하는 점수와 정확히 같아집니다.**
-->

---

# 패널티

<RLPentagon focus="penalty" role="보상에서 빼는 값 → 쓸데없이 옮기거나 끝없이 옮기지 않도록 학습에 브레이크를 건다">
<div class="grid grid-cols-2 gap-5">
  <div class="pen">
    <div class="pen-num k-orange">−0.1</div>
    <div class="pen-title">① 옮길 때마다</div>
    <p><b>왜?</b> 크레인을 움직이는 비용 → 쓸데없는 이동을 줄이려고</p>
    <p class="pen-note">오배치 1개 줄이면 <span class="nw">1 − 0.1 = <b class="k-green">+0.9</b></span> 이득 · 못 줄이면 <b>−0.1</b> 손해 · 오히려 늘리면 <span class="nw">−1 − 0.1 = <b class="k-red">−1.1</b></span></p>
    <p class="pen-why"><b>왜 0.1?</b> 오배치 1개(1점)보다 훨씬 작게 → "줄일 수 있으면 옮기고, 못 줄이면 멈춰라"를 배우게 하는 크기</p>
  </div>
  <div class="pen">
    <div class="pen-num k-slate">× 3</div>
    <div class="pen-title">② 이동 상한 (강제 종료)</div>
    <p><b>왜?</b> 학습 초반 AI는 멈출 줄 몰라 끝없이 옮김</p>
    <p class="pen-note">처음 컨테이너 수 × 3번에 닿으면 판을 강제로 끝냄</p>
    <p class="pen-why"><b>왜 × 3?</b> 끝없이 옮기는 것만 끊는 넉넉한 크기. 로그에 상한 도달 비율을 기록해, 학습 후에도 자주 닿으면 상한 부족 또는 멈춤 학습 실패로 판단</p>
  </div>
</div>
</RLPentagon>

<!--
**패널티는 AI가 쓸데없이 옮기지 않게 하는 브레이크이고, 두 가지입니다.**

첫째, 옮길 때마다 0.1점을 뺍니다. 오배치 하나의 1점보다 훨씬 작아서, **줄일 수 있으면 옮기고, 못 줄이면 멈추는 것**을 배웁니다. 둘째, 처음 컨테이너 수의 3배만큼 옮기면 판을 강제로 끝내서, 끝없이 옮기는 것을 막습니다.
-->

---

# 행동 마스크

<RLPentagon focus="action" role="매 순간 시뮬레이터가 둘 수 있는 행동 목록을 알려 줌 → AI는 그 안에서만 골라 헛된 시도 없이 배운다">
<div class="grid grid-cols-[1.2fr_1fr] gap-6 items-start">
<div class="mask-grid">
  <div class="mask"><span class="x">✕</span><div><b>빈 줄에서 꺼내기</b><small>꺼낼 컨테이너가 없음</small></div></div>
  <div class="mask"><span class="x">✕</span><div><b>꽉 찬 줄에 놓기</b><small>6층까지 차 있음</small></div></div>
  <div class="mask"><span class="x">✕</span><div><b>같은 줄로 옮기기</b><small>의미 없는 행동</small></div></div>
  <div class="mask"><span class="x">✕</span><div><b>방금 놓은 것 바로 다시 들기</b><small>왔다 갔다 반복 방지</small></div></div>
  <div class="mask"><span class="x">✕</span><div><b>새 컨테이너 쌓기</b><small>자동 규칙이 담당</small></div></div>
  <div class="mask"><span class="x">✕</span><div><b>없는 줄 사용</b><small>줄 수가 다른 문제를 한 모델로 풀 때만</small></div></div>
</div>
<div class="flex flex-col gap-4">
  <div class="card soft"><h3>어떻게?</h3><p>매 순간 6가지 규칙으로 가능한 행동만 표시 → 나머지는 <b>고를 확률 0</b></p></div>
  <div class="card soft"><h3>예</h3><p>4줄이 비어 있으면 "4줄에서 꺼내기"는 아예 고를 수 없음 → 연습을 <b>가능한 행동에만</b> 씀</p></div>
  <div class="card soft"><h3>멈추기는?</h3><p>언제나 가능 (가리지 않음)</p></div>
</div>
</div>
</RLPentagon>

<!--
**행동 마스크는 지금 할 수 있는 행동만 남겨서, 헛된 시도 없이 배우게 하는 규칙입니다.** 빈 줄에서 꺼내기, 꽉 찬 줄에 놓기, 방금 놓은 것을 바로 다시 들기처럼 의미 없는 행동 여섯 가지를 가립니다.
-->

---
layout: center
---

<SectionTitle :no="3" title="환경 세팅" sub="시뮬레이션 구성" />

<!--
마지막으로 연습 문제입니다.
-->

---

# 데이터 생성

<p class="lead"><span class="pick-tag">이유</span>무작위로만 만들면 주사위 평균처럼 늘 '평범한' 야드만 나옴 → <b>야드의 성격부터 골라 만드는 상황형</b>을 더해 평범한 상황부터 극단적인 상황까지 골고루 연습</p>

<DataTree />

<!--
**연습 문제는 평범한 상황부터 극단적인 상황까지 골고루 나오도록 직접 만들었습니다.**

모두 무작위로 만들면, 주사위를 많이 던질수록 평균이 비슷해지듯 비슷한 야드만 나옵니다. 그래서 쌓인 모양, 도착 순서 같은 **야드의 성격 여섯 가지를 먼저 고르고** 만드는 방식을 더했습니다. 조합은 1,350가지이고, 그중 10%는 **시험용으로 따로** 두었습니다.
-->

---
class: dark-bg
---

# 환경 세팅 완료

<div class="grid grid-cols-3 gap-4 mt-6">
  <div class="card" style="background:#243247;border:2px solid var(--blue)"><div class="font-bold text-lg k-blue">강화학습 구성</div><p style="color:#cadce8">에이전트 · 환경 · 상태 · 행동 · 보상</p></div>
  <div class="card" style="background:#243247;border:2px solid var(--orange)"><div class="font-bold text-lg k-orange">배울 기준</div><p style="color:#cadce8">보상 · 패널티 · 행동 마스크 (MaskablePPO)</p></div>
  <div class="card" style="background:#243247;border:2px solid var(--teal)"><div class="font-bold text-lg k-teal">연습 문제</div><p style="color:#cadce8">무작위형 + 상황형 1,350가지</p></div>
</div>
<p class="mt-10 text-2xl font-bold k-amber">다음 · 04 학습</p>

<!--
이렇게 배울 기준과 연습 문제까지 준비를 마쳤습니다. 이제 실제로 어떻게 학습했는지 말씀드리겠습니다.
-->
