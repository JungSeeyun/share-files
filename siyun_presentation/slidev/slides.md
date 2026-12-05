---
theme: default
title: 신규 반입을 고려한 컨테이너 사전 재배치
info: 문제 인식 · 주제 설정 · 환경 세팅 · 학습 · 결과 · 해석과 한계 (통합본)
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
  <div class="text-5xl font-extrabold leading-tight">신규 반입을 고려한<br/>컨테이너 사전 재배치</div>
  <p class="mt-6 text-lg" style="color:#cadce8">모방학습과 강화학습(PPO)을 결합한 재배치 정책 학습</p>
  <p class="cover-team">이예은 · 정시윤 · 강석현</p>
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
안녕하세요. 저희는 **새 컨테이너가 들어오기 전에 야드를 미리 정리하는 강화학습 모델**을 만들었습니다.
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
문제, 주제, 환경, 그리고 학습, 결과, 한계 순서로 말씀드리겠습니다.
-->

---

<SecBar :no="1" />

# 컨테이너를 꺼낼 때

<p class="lead">숫자는 <b>나가는 순서</b> (1번이 가장 먼저) · 크레인은 <b>맨 위만</b> 들 수 있다 <span class="legend-in"><i style="background:var(--blue)"></i>문제없음 <i style="background:var(--red)"></i>오배치</span></p>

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
먼저 문제입니다. **컨테이너가 잘못 쌓여 있으면, 꺼낼 때마다 쓸데없는 이동이 생깁니다.** 필요한 책이 맨 아래에 깔려 있는 것과 같습니다.

숫자는 나가는 순서이고, 크레인은 맨 위 것만 들 수 있습니다. 왼쪽에서 1번을 꺼내려면, 가운데처럼 위의 8번과 7번을 먼저 치워야 합니다. 이렇게 먼저 나갈 것이 깔린 상태를 **오배치**라고 하고, 빨간색으로 표시했습니다.
-->

---

<SecBar :no="1" />

# 새 컨테이너가 들어올 때

<p class="lead">들어올 컨테이너는 <b>번호 · 순서를 미리</b> 안다 · 새 컨테이너는 <b>자동 규칙</b>이 쌓는다</p>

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

새 컨테이너는 정해진 규칙이 쌓습니다. 왼쪽처럼 9번이 들어올 때, 가운데처럼 그냥 두면 4번 위에 놓여 오배치가 생깁니다. 하지만 오른쪽처럼 3번을 **한 번만** 옮겨 두면, 9번이 10번 위에 놓여 오배치가 생기지 않습니다.
-->

---
class: topic-slide
---

<SecBar :no="2" />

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
그래서 저희 주제는, **새로 들어올 컨테이너까지 생각해서, 옮기는 횟수는 아끼면서, 야드를 미리 정리하는 방법**을 강화학습으로 찾는 것입니다.
-->

---

<SecBar :no="2" />

# 왜 강화학습

<p class="lead"><span class="pick-tag">한 줄로</span><b>정답은 구하기 어렵지만, 연습은 얼마든지 시킬 수 있다</b></p>

<div class="grid grid-cols-[1fr_1.35fr] gap-6 items-center">
<div class="flex flex-col items-center gap-2">
  <p class="text-sm k-slate text-center mb-1"><b>강화학습</b> = 직접 해 보고 점수를 받으며,<br/>점수가 높아지는 쪽으로 스스로 배우기</p>
  <div class="card blue text-center w-64"><div class="font-bold text-lg k-blue">야드 시뮬레이터</div><p>규칙대로 결과와 점수를 바로 계산</p></div>
  <div class="flex items-center gap-6 text-sm k-slate font-bold"><span>↓ 지금 야드 모습</span><span>한 수 ↑</span></div>
  <div class="card navy text-center w-64"><div class="font-bold text-lg">강화학습 모델 (크레인)</div><p style="color:#cadce8">보고 → 한 수 두고 → 점수 받기</p></div>
  <div class="k-orange font-bold mt-2">이 반복을 수백만 번 = 연습</div>
</div>
<div class="flex flex-col gap-3">
  <div class="card"><h3>① 정답 풀이는 구하기 어려움</h3><p>한 번에 고를 수 있는 수가 최대 90가지 → 10번만 옮겨도 약 10<sup>19</sup>가지 경우</p></div>
  <div class="card"><h3>② 컴퓨터로 똑같이 재현 가능</h3><p>규칙이 분명해서, 한 수 둘 때마다 결과와 점수를 바로 계산</p></div>
  <div class="card"><h3>③ 연습 문제를 끝없이 만들 수 있음</h3><p>문제 생성기로 매 판 새 문제 → 정답지 없이도 수백만 판 연습</p></div>
</div>
</div>

<!--
**강화학습을 쓴 이유는, 정답은 구하기 어렵지만 연습은 얼마든지 시킬 수 있기 때문입니다.**

열 번만 옮겨도 경우의 수가 10의 19제곱이라 정답을 직접 찾기는 어렵습니다. 반면 야드는 컴퓨터로 똑같이 만들 수 있어서, 모델이 직접 해 보고 점수를 받으며 끝없이 연습할 수 있습니다.
-->

---

<SecBar :no="2" />

# MaskablePPO

<div class="grid grid-cols-2 gap-6">
<div class="card">
  <div class="text-xl font-extrabold k-red">Maskable <span class="text-base font-bold" style="color:var(--navy)">= 둘 수 없는 행동 가리기</span></div>
  <p class="mt-2">매 순간, 지금 둘 수 없는 행동은 <b>고를 확률을 0으로</b> 막고, 둘 수 있는 행동 안에서만 고른다</p>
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
**학습 방법은 MaskablePPO이고, 못 하는 수를 아예 빼고 배울 수 있어서 골랐습니다.**

Maskable은 빈 줄에서 꺼내기처럼 지금 못 하는 수를 가리고, PPO는 좋았던 수를 **조금씩** 더 자주 고르도록 고쳐서 안정적으로 배웁니다.
-->

---

<SecBar :no="3" />

# 강화학습 방법

<p class="lead"><span class="pick-tag">한 줄로</span><b>보고 → 한 수 두고 → 점수를 받는 것을 수백만 번 반복하며, 점수가 높아지는 쪽으로 배운다</b></p>

<RLPentagon plain />

<p class="note">한 판 = 문제 하나 (강화학습 모델이 멈추거나 이동 상한에 닿으면 끝)</p>

<!--
이제 연습 환경입니다. **강화학습 모델은 보고, 한 수 두고, 점수를 받는 것을 수백만 번 반복하며 배웁니다.**

한 수는 컨테이너 하나를 옮기거나 멈추는 것입니다. 시뮬레이터가 바뀐 야드와 점수를 돌려주면, 모델은 그걸 보고 다음 수를 둡니다.
-->

---

<SecBar :no="3" />

# 점수 규칙

<p class="lead"><span class="pick-tag">한 줄로</span><b>오배치를 줄인 만큼 점수를 받고, 옮길 때마다 0.1점을 낸다</b></p>

<div class="grid grid-cols-[1.15fr_1fr] gap-6 items-start">
<div class="flex flex-col gap-3">
  <div class="formula"><div class="formula-kicker">한 수의 점수</div>줄인 오배치 <span class="muted">− 0.1 × 옮긴 횟수</span></div>
  <div class="card soft score-eg">
    <div>
      <div class="text-xs font-bold k-blue mb-1">앞의 예 · 미리 한 번 옮기면</div>
      <YardFrame :stacks="[[6,3],[8,5,2],[7,4,3],[9,8,1],[10,9]]" :mark="['2-2','4-1']" />
    </div>
    <p>3번을 <b>한 번</b> 옮겨 오배치 1개를 막음<br/>→ 1 − 0.1 = <b class="k-green">+0.9점</b></p>
  </div>
  <p class="score-why"><b>오배치</b>는 새 컨테이너까지 자동 규칙으로 다 쌓은 뒤를 기준으로 셈 → 한 수마다 <b>앞으로 들어올 것까지 생각한 점수</b><br/><b>0.1</b>은 오배치 1개(1점)보다 훨씬 작게 → "줄일 수 있으면 옮기고, 못 줄이면 멈춰라"</p>
</div>
<div class="flex flex-col gap-2">
  <div class="ex"><span>오배치 1개 줄임</span><b class="k-green">+0.9</b></div>
  <div class="ex"><span>옮겼는데 못 줄임</span><b>−0.1</b></div>
  <div class="ex"><span>오히려 1개 늘림</span><b class="k-red">−1.1</b></div>
  <div class="ex"><span>멈추기</span><b>0</b></div>
  <div class="card soft mt-2">
    <h3>안전장치 2가지</h3>
    <p>① 못 하는 수는 아예 가림 (앞의 Maskable)<br/>② 처음 컨테이너 수 × 3번 옮기면 판을 강제로 끝냄</p>
  </div>
</div>
</div>

<!--
**점수는 오배치를 줄인 만큼 받고, 옮길 때마다 0.1점을 냅니다.**

앞의 예처럼 한 번 옮겨 오배치 1개를 막으면 1 빼기 0.1, **0.9점**입니다. 못 줄이면 마이너스 0.1점이라, 줄일 수 있을 때만 옮기도록 배웁니다. 오배치는 새 컨테이너까지 다 쌓은 뒤를 기준으로 셉니다.

> 질문 대비 (말하지 않음): 할인율 γ = 1 → 한 판은 반드시 끝나므로 할인 없이 더해야 점수 합이 최종 점수와 같아짐 (흔들리면 0.999와 보상식 조정 고려). 상한 × 3 → 끝없이 옮기는 것만 끊는 넉넉한 크기, 로그의 상한 도달 비율로 부족 여부 판단. 0.1 → 오배치 1개(1점)보다 훨씬 작게. 가리는 수 6가지 → 빈 줄에서 꺼내기, 꽉 찬 줄에 놓기, 같은 줄로 옮기기, 방금 놓은 것 바로 다시 들기, 새 컨테이너 쌓기(자동 규칙 담당), 없는 줄 사용.
-->

---

<SecBar :no="3" />

# 데이터 생성

<p class="lead"><span class="pick-tag">이유</span>무작위로만 만들면 주사위 평균처럼 늘 '평범한' 야드만 나옴 → <b>여러 시나리오를 조합하는 시나리오형</b>을 더해 평범한 상황부터 극단적인 상황까지 골고루 연습</p>

<DataTree />

<!--
**연습 문제는 평범한 상황부터 극단적인 상황까지 나오도록 직접 만들었습니다.**

모두 무작위로 만들면 주사위 평균처럼 비슷한 야드만 나와서, **여러 시나리오를 조합한** 시나리오형을 더했습니다. 1,350가지 조합 중 10%는 시험용으로 따로 두었습니다.
-->

---
class: dark-bg
---

<SecBar :no="3" />

# 환경 세팅 완료

<div class="grid grid-cols-3 gap-4 mt-6">
  <div class="card" style="background:#243247;border:2px solid var(--blue)"><div class="font-bold text-lg k-blue">배우는 방식</div><p style="color:#cadce8">보고 → 한 수 → 점수, 수백만 번 반복 (MaskablePPO)</p></div>
  <div class="card" style="background:#243247;border:2px solid var(--orange)"><div class="font-bold text-lg k-orange">점수 규칙</div><p style="color:#cadce8">줄인 오배치 − 0.1 × 옮긴 횟수 · 안전장치 2가지</p></div>
  <div class="card" style="background:#243247;border:2px solid var(--teal)"><div class="font-bold text-lg k-teal">연습 문제</div><p style="color:#cadce8">무작위형 + 시나리오형 1,350가지</p></div>
</div>
<p class="mt-10 text-2xl font-bold k-amber">다음 · 04 학습</p>

<!--
이제 이 환경에서 어떻게 학습했는지 보겠습니다.
-->

---

<SecBar :no="4" />

# 처음 결과

<p class="lead"><span class="pick-tag">한 줄로</span><b>PPO만으로 배우게 했더니, 단순 규칙보다도 못했다</b><span class="cond-chip">실험 조건 · 스택 10개 × 6층</span></p>

<div class="grid grid-cols-[1.35fr_1fr] gap-6 items-start mt-2">
<div class="card soft">
  <div class="text-sm font-bold mb-3" style="color:var(--navy)">시험 점수 <span class="muted font-normal">(무작위형 시험 1,000문제 · 높을수록 좋음)</span></div>
  <ScoreBars :max="12.5" :label-width="140" :rows="[
    { label: '처음 PPO 모델', sub: '혼자 해 보며 배움', value: 3.36, kind: 'ours' },
    { label: '+ 미리보기 정보', sub: '수마다 결과를 미리 보여 줌', value: 6.70, kind: 'ours' },
    { label: '단순 규칙', sub: '당장 제일 좋은 한 수만', value: 6.86, kind: 'base' },
    { label: '빔 탐색 (폭 64)', sub: '여러 길을 따져 보는 방법', value: 11.40, kind: 'beam' },
  ]" />
  <p class="note mt-3" style="text-align:left">점수 = 줄인 오배치 − 0.1 × 이동 수</p>
  <div class="how4">
    <div><b class="k-orange">처음 PPO 모델</b><span>앞에서 만든 환경에서 강화학습(PPO)만으로 약 500만 수를 두며 배움 (상태 = 야드 모습 + 들어올 목록)</span></div>
    <div><b class="k-orange">+ 미리보기 정보</b><span>같은 방법에, 가능한 수마다 "두면 오배치가 몇 개 줄어드나"를 상태에 더해 줌</span></div>
    <div><b style="color:#64748b">단순 규칙</b><span>학습 없음. 매번 점수가 가장 많이 오르는 한 수를 두고, 오르는 수가 없으면 멈춤</span></div>
    <div><b class="k-blue">빔 탐색</b><span>학습 없음. 여러 길을 동시에 끝까지 따져 보고 가장 좋은 길을 고름 (다음 장)</span></div>
  </div>
</div>
<div class="flex flex-col gap-3">
  <div class="card"><h3>왜?</h3><p>한 번에 고를 수 있는 수가 최대 90가지 → 아무것도 모르는 채로 해 보면 <b>좋은 수를 우연히 찾기 어려움</b></p></div>
  <div class="card"><h3>미리보기를 줘도</h3><p>"이 수를 두면 오배치가 어떻게 바뀌나"를 같이 보여 주니 두 배로 올랐지만, 겨우 단순 규칙 수준</p></div>
  <div class="card orange"><h3>그래서</h3><p style="color:var(--navy)">잘 푸는 방법의 <b>풀이를 먼저 보여 주고 따라 배우게</b> 하자</p></div>
</div>
</div>

<!--
**PPO만으로 배우게 했더니, 단순 규칙보다도 못했습니다.**

강화학습 모델은 3.36점, 매번 당장 가장 좋은 한 수만 두는 단순 규칙은 6.86점이었습니다. 수마다 결과를 미리 보여 주는 정보를 더해도 6.70점이었습니다. 고를 수 있는 수가 90가지나 돼서, 혼자서는 좋은 수를 우연히 찾기 어렵기 때문입니다.
-->

---

<SecBar :no="4" />

# 학습 3단계

<p class="lead"><span class="pick-tag">한 줄로</span><b>모범 답안을 만들고 → 따라 배우고 → 혼자 풀며 다듬는다</b></p>

<div class="steps3">
  <div class="step3">
    <div class="step3-no">①</div>
    <div class="step3-title">빔 탐색</div>
    <div class="step3-sub">모범 답안 만들기</div>
    <p>여러 길을 따져 보는 방법으로 연습 문제를 풀어 <b>좋은 풀이</b>를 모음</p>
    <div class="step3-like">잘 푸는 사람의 풀이 모으기</div>
  </div>
  <div class="step3-arrow">→</div>
  <div class="step3">
    <div class="step3-no">②</div>
    <div class="step3-title">모방학습 (IL)</div>
    <div class="step3-sub">따라 배우기</div>
    <p>같은 상황에서 <b>모범 답안과 같은 수</b>를 고르도록 배움</p>
    <div class="step3-like">풀이를 보고 따라 쓰기</div>
  </div>
  <div class="step3-arrow">→</div>
  <div class="step3 hot">
    <div class="step3-no">③</div>
    <div class="step3-title">PPO 파인튜닝</div>
    <div class="step3-sub">혼자 풀며 다듬기</div>
    <p>모방학습 모델이 직접 풀고 <b>점수를 보며</b> 조금씩 고침</p>
    <div class="step3-like">혼자 풀고 채점받기</div>
  </div>
</div>

<p class="note mt-6">파인튜닝 = 이미 배운 모델을 출발점으로 삼아 조금 더 학습하는 것</p>

<!--
**그래서 모범 답안을 만들고, 따라 배우고, 혼자 다듬는 세 단계로 바꿨습니다.**

빔 탐색으로 모범 답안을 만들고, 모방학습으로 따라 배운 뒤, PPO로 혼자 풀며 다듬습니다. 최적해를 먼저 따라 배우게 한 선행 논문의 방법을 참고했습니다.
-->

---

<SecBar :no="4" />

# ① 빔 탐색

<p class="lead"><span class="pick-tag">한 줄로</span><b>매 단계 가장 좋아 보이는 몇 개만 남기며 끝까지 가 보는 방법</b></p>

<div class="grid grid-cols-[1.1fr_1fr] gap-6 items-start">
<div>
  <div class="beam-wrap"><BeamTree /></div>
  <p class="note mt-2" style="text-align:left;margin-left:.2rem">예시는 폭 2 (매 단계 2개만 남김) · 칸 안 숫자 = 지금 멈추면 받을 점수 · <span style="color:#1e4fa8;font-weight:700">남김</span> · <span style="color:#a3adbb;font-weight:700">버림</span> · <span style="color:#b7791f;font-weight:700">최고 기록 = 답</span></p>
</div>
<div class="flex flex-col gap-3">
  <div class="card soft">
    <h3>어떻게?</h3>
    <ol class="beam-ol">
      <li>남긴 야드마다 가능한 이동을 <b>전부</b> 해 봄</li>
      <li>점수 순으로 <b>16개만 남기고</b> 나머지는 버림 (폭 16)</li>
      <li>6단계 동안 최고 기록이 안 깨지면 끝</li>
      <li>최고 기록까지 간 길 = 답</li>
    </ol>
  </div>
  <div class="card soft"><p><b class="k-blue">장점</b> · 잘 풂 (폭 64면 단순 규칙보다 약 1.7배 높은 점수)</p><p class="mt-1"><b class="k-red">단점</b> · 느림 (폭 64는 문제 하나에 약 3초). 버린 길은 다시 못 봐서 최적은 보장 못 함</p></div>
</div>
</div>

<!--
**빔 탐색은 매 단계 가장 좋아 보이는 몇 개만 남기며 끝까지 가 보는 방법입니다.**

그림은 두 개씩 남기는 예입니다. 가능한 수를 모두 해 보고, 지금 멈추면 받을 점수가 높은 것만 남깁니다. 더 나아지지 않으면 멈추고, 최고 기록까지 간 길이 답입니다. 저희는 16개씩 남겨 모범 답안을 만들었습니다. 잘 풀지만 느린 게 단점입니다.
-->

---

<SecBar :no="4" />

# ② 모방학습 (IL)

<p class="lead"><span class="pick-tag">한 줄로</span><b>같은 상황에서 모범 답안과 같은 수를 고르도록 배운다</b></p>

<div class="grid grid-cols-2 gap-6 items-start">
<div class="flex flex-col gap-3">
  <div class="card soft">
    <h3>모범 답안 하나를 장면으로 쪼갬</h3>
    <p>빔 탐색(폭 16)이 푼 문제 하나의 풀이</p>
    <div class="moves">
      <span>3줄 → 1줄</span><span>7줄 → 2줄</span><span>7줄 → 5줄</span><span class="stop">멈추기</span>
    </div>
    <table class="il-table">
      <tr><th>상황 (모델에게 보여 줌)</th><th>모범 답안의 수 (정답)</th></tr>
      <tr><td>처음 야드</td><td>3줄 → 1줄</td></tr>
      <tr><td>1번 옮긴 뒤 야드</td><td>7줄 → 2줄</td></tr>
      <tr><td>2번 옮긴 뒤 야드</td><td>7줄 → 5줄</td></tr>
      <tr class="stop"><td>3번 옮긴 뒤 야드</td><td>멈추기</td></tr>
    </table>
    <p class="note mt-2" style="text-align:left">멈추기도 정답에 들어가서 <b>언제 멈출지</b>도 배움</p>
  </div>
</div>
<div class="flex flex-col gap-3">
  <div class="card soft"><h3>얼마나?</h3><p>연습 문제 <b>1만 개</b>를 빔 탐색으로 풀어 → 약 <b>12~13만 개 장면</b></p><p class="gray-note">무작위형 · 시나리오형 모델을 따로 학습 → 무작위형 1만 문제 130,362장면 + 시나리오형 1만 문제 117,341장면 = 합계 2만 문제 · 247,703장면 (약 25만)</p></div>
  <div class="card soft"><h3>어떻게 배우나</h3><p>장면을 보여 주고 <b>정답 수를 고를 확률이 커지도록</b> 조금씩 고침. 장면 전체를 여러 번 반복해서 봄</p></div>
  <div class="card orange">
    <div class="text-xs font-bold k-orange">시험 점수 (무작위형)</div>
    <div class="flex items-end gap-6 mt-1">
      <div><div class="big-num">11.20</div><div class="text-xs muted">모방학습 모델</div></div>
      <div class="pb-1"><div class="text-lg font-bold" style="color:var(--slate)">11.00</div><div class="text-xs muted">빔 탐색 (폭 16)</div></div>
    </div>
    <p class="mt-1">처음 PPO 모델(3.36)의 3배 이상, <b>빔 탐색 수준까지</b> 올라옴</p>
  </div>
</div>
</div>

<!--
**모방학습은 같은 상황에서 모범 답안과 같은 수를 고르도록 배우는 것입니다.**

풀이 하나를 "상황과 정답 수" 장면으로 쪼개고, 마지막 멈추기도 정답에 넣어 언제 멈출지도 배웁니다. 무작위형과 시나리오형 각각 1만 문제, 합쳐서 약 25만 장면으로 배운 모방학습 모델은 **11.20점**으로, 모범 답안을 만든 빔 탐색 수준까지 올라왔습니다.
-->

---

<SecBar :no="4" />

# ③ PPO 파인튜닝

<p class="lead"><span class="pick-tag">한 줄로</span><b>따라 배우기만으로는 빔 탐색을 넘기 어려워서, 혼자 풀며 점수로 다듬는다</b></p>

<div class="grid grid-cols-[1.3fr_1fr] gap-6 items-start">
<div class="flex flex-col gap-2">
  <div class="vs-row"><div class="vs-l"><b>빔 탐색만큼만 잘함</b><small>정답이 빔 탐색의 수라서 그 수준에서 멈춤</small></div><span>→</span><div class="vs-r"><b>빔 탐색보다 잘하게 됨</b><small>빔 탐색과 상관없이 점수가 오르는 쪽으로 고침</small></div></div>
  <div class="vs-row"><div class="vs-l"><b>빔 탐색이 지나간 상황만 연습</b><small>빔 탐색과 다른 수를 두면 처음 보는 상황</small></div><span>→</span><div class="vs-r"><b>자기가 만나는 상황에서 연습</b><small>자기가 둔 수 다음 상황에서 직접 연습</small></div></div>
  <div class="vs-row"><div class="vs-l"><b>왜 좋은 수인지 모름</b><small>결과는 안 보고 같은지만 봄</small></div><span>→</span><div class="vs-r"><b>결과를 보고 배움</b><small>점수가 좋았던 수를 더 자주</small></div></div>
  <div class="vs-head"><span>따라 배우기 (IL)의 한계</span><span>PPO로 보완</span></div>
</div>
<div class="flex flex-col gap-3">
  <div class="card soft"><h3>어떻게?</h3><p>모방학습 모델에서 출발 → 앞에서 정한 점수 규칙 그대로 <b>약 200만 수</b> (문제 약 15만 개) 연습. 배운 걸 망치지 않도록 <b>한 번에 조금씩</b>(학습률 1e-4)만 고침</p></div>
  <div class="card orange">
    <div class="text-xs font-bold k-orange">시험 점수 (무작위형)</div>
    <div class="flex items-center gap-3 mt-1">
      <div><div class="text-2xl font-extrabold" style="color:#94a3b8">11.20</div><div class="text-xs muted">IL</div></div>
      <div class="text-xl" style="color:#cbd5e1">→</div>
      <div><div class="big-num">12.06</div><div class="text-xs muted">IL + PPO (최종)</div></div>
    </div>
    <p class="mt-1">빔 탐색 폭 16(11.00)도, 폭 64(11.40)도 넘음</p>
  </div>
</div>
</div>

<!--
**따라 배우기만 하면 빔 탐색 수준에서 멈춰서, PPO로 혼자 풀며 다듬었습니다.**

모방학습 모델이 직접 풀고, 같은 점수 규칙으로 점수를 보며 조금씩 고치는 것을 파인튜닝이라고 합니다. 그 결과 **12.06점**으로, 모범 답안을 만든 빔 탐색 폭 16은 물론, 더 넓게 따지는 폭 64보다도 높아졌습니다.
-->

---

<SecBar :no="5" />

# 점수 비교

<p class="lead"><span class="pick-tag">한 줄로</span><b>최종 모델(IL + PPO)이 두 시험 모두 가장 높은 점수</b></p>

<div class="grid grid-cols-2 gap-5">
<div class="card soft">
  <div class="text-sm font-bold mb-3" style="color:var(--navy)">무작위형 시험 <span class="muted font-normal">1,000문제</span></div>
  <ScoreBars :max="13" :label-width="118" :rows="[
    { label: 'IL + PPO (최종)', value: 12.06, kind: 'ours' },
    { label: 'IL', value: 11.20, kind: 'ours' },
    { label: '빔 64', value: 11.40, kind: 'beam' },
    { label: '빔 16 (모범 답안)', value: 11.00, kind: 'beam' },
    { label: '단순 규칙', value: 6.86, kind: 'base' },
    { label: '처음 PPO 모델', value: 3.36, kind: 'weak' },
  ]" />
</div>
<div class="card soft">
  <div class="text-sm font-bold mb-3" style="color:var(--navy)">시나리오형 시험 <span class="muted font-normal">6,750문제</span></div>
  <ScoreBars :max="13" :label-width="118" :rows="[
    { label: 'IL + PPO (최종)', value: 12.55, kind: 'ours' },
    { label: 'IL', value: 11.50, kind: 'ours' },
    { label: '빔 64', value: 11.97, kind: 'beam' },
    { label: '빔 16 (모범 답안)', value: 11.48, kind: 'beam' },
    { label: '단순 규칙', value: 7.30, kind: 'base' },
    { label: '처음 PPO 모델', value: 4.76, kind: 'weak' },
  ]" />
</div>
</div>

<p class="note mt-3">모두 학습 때 한 번도 안 본 시험 문제 · 점수 = 줄인 오배치 − 0.1 × 이동 수 · 학습한 모델(처음 PPO · IL · IL + PPO)은 학습을 3번 반복한 평균</p>

<!--
다음은 결과입니다. **최종 모델이 두 시험 모두에서 가장 높은 점수를 받았습니다.**

무작위형 12.06점, 시나리오형 12.55점으로 빔 탐색 폭 64보다 높고, 처음 강화학습 모델의 약 세 배입니다. 모두 학습 때 한 번도 보지 않은 문제입니다.
-->

---

<SecBar :no="5" />

# 오배치 · 이동 · 시간

<p class="lead"><span class="pick-tag">한 줄로</span><b>오배치는 거의 다 없애고, 빔 탐색보다 20~30배 빠르다</b></p>

<div class="grid grid-cols-3 gap-5 mt-2">
  <div class="stat">
    <div class="stat-k">오배치를 없앤 비율</div>
    <div class="stat-v k-orange">99.9<small>%</small></div>
    <div class="stat-s">시나리오형 97.8%</div>
    <div class="stat-c">빔 64 · 94.2% / 91.5%<br/>처음 PPO 모델 · 약 36% / 42%</div>
  </div>
  <div class="stat">
    <div class="stat-k">평균 이동 수</div>
    <div class="stat-v" style="color:var(--navy)">13.2<small>번</small></div>
    <div class="stat-s">시나리오형 14.3번</div>
    <div class="stat-c">빔 64 · 12.1 / 11.1번<br/>조금 더 옮기지만 오배치를 더 많이 없앰</div>
  </div>
  <div class="stat">
    <div class="stat-k">문제 하나 푸는 시간</div>
    <div class="stat-v k-blue">0.1<small>초</small></div>
    <div class="stat-s">배운 뒤에는 따져 보지 않고 바로 답</div>
    <div class="stat-c">빔 64 · 약 2~3초 (약 20~30배)<br/>같은 컴퓨터에서 잰 시간</div>
  </div>
</div>

<p class="note mt-6">왼쪽 숫자 = 무작위형 시험, 오른쪽 = 시나리오형 시험</p>

<!--
**오배치는 거의 다 없애고, 빔 탐색보다 20에서 30배 빠릅니다.**

오배치의 99.9퍼센트를 없앴고, 문제 하나를 0.1초에 풉니다. 한 번 배운 뒤에는 따져 보지 않고 바로 답을 내기 때문입니다.
-->

---

<SecBar :no="5" />

# 최적값과 비교

<p class="lead"><span class="pick-tag">한 줄로</span><b>0.1초 만에 최고 기록의 97~99%, 빔 탐색은 63초를 써도 비슷하거나 낮음</b></p>

<div class="grid grid-cols-[1.35fr_1fr] gap-6 items-start">
<div class="card soft">
  <div class="text-sm font-bold mb-3" style="color:var(--navy)">최고 기록 대비 점수 <span class="muted font-normal">(무작위형 300문제)</span></div>
  <ScoreBars :max="100" unit="%" :digits="1" :label-width="130" :rows="[
    { label: '최종 모델', sub: '문제당 0.1초', value: 99.1, kind: 'ours' },
    { label: '빔 1024', sub: '63초', value: 97.7, kind: 'beam' },
    { label: '빔 256', sub: '16초', value: 96.1, kind: 'beam' },
    { label: '빔 64', sub: '4초', value: 93.4, kind: 'beam' },
    { label: '정확해법', sub: '900초 제한', value: 81.2, kind: 'base' },
  ]" />
  <p class="note mt-3" style="text-align:left">같은 서버에서 잰 시간 · 시나리오형 360문제에서는 최종 모델 97.3%, 빔 1024 96.8%</p>
</div>
<div class="flex flex-col gap-3">
  <div class="card soft"><h3>최적값은 어떻게?</h3><p><b>정확해법</b> = 가능한 풀이를 빠짐없이 따져 진짜 최적을 찾는 방법. 하지만 900초를 줘도 절반 이상은 끝나지 않음</p></div>
  <div class="card soft"><h3>최고 기록이란</h3><p>모든 방법이 찾은 답 중 가장 좋은 점수. 진짜 최적은 이것과 같거나 조금 높음</p></div>
  <div class="card orange"><p style="color:var(--navy)">시간을 아무리 써도 빔 탐색은 버린 길이 남아서, <b>학습한 모델이 더 빠르고 더 좋음</b></p></div>
</div>
</div>

<!--
**최종 모델은 0.1초 만에 최고 기록의 97에서 99퍼센트를 받았습니다.**

모든 경우를 따지는 정확해법은 900초를 줘도 절반 넘게 끝나지 않아서, 모든 방법이 찾은 가장 좋은 답을 최고 기록으로 놓고 비교했습니다. 빔 탐색은 63초를 써도 이보다 비슷하거나 낮았습니다.
-->

---

<SecBar :no="6" />

# 왜 잘 됐나

<p class="lead"><span class="pick-tag">한 줄로</span><b>모범 답안으로 좋은 출발을 하고, 점수로 빔 탐색을 넘었다</b></p>

<div class="grid grid-cols-3 gap-5 mt-2">
  <div class="why">
    <div class="why-n">1</div>
    <h3>모범 답안으로 출발</h3>
    <p>혼자 해 볼 때는 좋은 수를 찾기 어려웠지만, 풀이를 보고 따라 하니 처음부터 헤매지 않음</p>
    <div class="why-num">3.36 → <b>11.20</b></div>
  </div>
  <div class="why">
    <div class="why-n">2</div>
    <h3>점수로 빔 탐색을 넘음</h3>
    <p>따라 하기만 하면 빔 탐색 수준에서 멈추지만, PPO가 점수를 직접 보며 더 좋은 수를 찾음</p>
    <div class="why-num">11.20 → <b>12.06</b></div>
  </div>
  <div class="why">
    <div class="why-n">3</div>
    <h3>배운 뒤엔 빠름</h3>
    <p>빔 탐색은 풀 때마다 여러 길을 따져야 하지만, 학습한 모델은 보자마자 바로 수를 둠</p>
    <div class="why-num">약 3초 → <b>0.1초</b></div>
  </div>
</div>

<p class="note mt-5">숫자 = 무작위형 시험 점수 · 시간 = 빔 64 → 최종 모델</p>

<!--
마지막으로 해석과 한계입니다. **모범 답안으로 좋은 출발을 하고, 점수로 빔 탐색을 넘었기 때문입니다.**

따라 배워서 처음부터 헤매지 않았고, PPO가 점수를 직접 보며 더 좋은 수를 찾았습니다. 그리고 배운 뒤에는 바로 답을 내서 빠릅니다.
-->

---

<SecBar :no="6" />

# 한계

<p class="lead"><span class="pick-tag">한 줄로</span><b>잘 푸는 조건이 정해져 있고, 아직 규칙에 맡긴 부분이 있다</b></p>

<div class="grid grid-cols-2 gap-5 mt-1">
<div class="flex flex-col gap-3">
  <div class="lim"><span class="lim-x">1</span><div><b>먼저 나갈 컨테이너가 먼저 도착하면 약함</b><small>쌓기 어려운 역순 도착 조건에서 멈출 때를 놓침 → 최고 기록의 94.6% (빔 1024는 97.2%)</small></div></div>
  <div class="lim"><span class="lim-x">2</span><div><b>큰 야드는 그대로 적용만 확인</b><small>줄 10으로 배운 모델을 줄 20 · 40에 그대로 써도 기준선보다 좋았지만 (두 분포를 섞어 학습한 모델로 확인), 큰 야드에서 직접 학습한 결과는 아직 없음</small></div></div>
  <div class="lim"><span class="lim-x">3</span><div><b>새 컨테이너는 정해진 규칙이 쌓음</b><small>최종 모델은 미리 정리까지만 하고, 새 컨테이너 놓을 자리는 정하지 않음</small></div></div>
  <div class="lim"><span class="lim-x">4</span><div><b>최적인지 확인된 문제는 일부</b><small>정확해법이 끝난 문제는 무작위형 37% · 시나리오형 49%</small></div></div>
</div>
<div class="card soft">
  <h3>앞으로 할 일</h3>
  <ul class="next-ul">
    <li><b>멈출 때 판단 개선</b> · 역순 도착처럼 어려운 상황의 모범 답안을 더 보여 주기</li>
    <li><b>큰 야드에서 직접 학습</b> · 줄 20 추가 학습은 진행 중</li>
    <li><b>새 컨테이너 자리까지 모델이</b> · 정리와 쌓기를 함께 결정</li>
  </ul>
</div>
</div>

<!--
**잘 푸는 조건이 정해져 있고, 아직 규칙에 맡긴 부분이 있습니다.**

먼저 나갈 컨테이너가 먼저 도착하는 어려운 조건에서는 멈출 때를 놓쳤습니다. 더 큰 야드는 그대로 적용만 해 봤고, 새 컨테이너 자리는 아직 규칙이 정합니다. 앞으로 이 부분을 모델이 직접 하도록 넓히려 합니다.
-->

---
class: dark-bg
---

<SecBar :no="6" />

# 결론

<div class="concl">새로 들어올 컨테이너까지 생각해서 야드를 미리 정리하는 문제를,<br/><b>모범 답안 따라 배우기 + 강화학습</b>으로 풀었다</div>

<div class="grid grid-cols-3 gap-4 mt-8">
  <div class="card" style="background:#243247;border:2px solid var(--orange)"><div class="text-3xl font-extrabold k-orange">12.06</div><p style="color:#cadce8">무작위형 시험 점수 · 빔 64(11.40)보다 높음</p></div>
  <div class="card" style="background:#243247;border:2px solid var(--blue)"><div class="text-3xl font-extrabold k-blue">99.9%</div><p style="color:#cadce8">오배치를 없앤 비율</p></div>
  <div class="card" style="background:#243247;border:2px solid var(--teal)"><div class="text-3xl font-extrabold k-teal">0.1초</div><p style="color:#cadce8">문제 하나 푸는 시간 · 최고 기록의 99%</p></div>
</div>

<p class="mt-10 text-2xl font-bold k-amber">감사합니다</p>

<!--
**저희는 새 컨테이너까지 생각한 야드 정리를, 모범 답안을 따라 배운 뒤 강화학습으로 다듬어 풀었습니다.** 빔 탐색보다 높은 점수를 문제당 0.1초에 냅니다. 감사합니다.
-->
