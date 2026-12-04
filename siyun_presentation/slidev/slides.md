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
안녕하세요. 저희는 **컨테이너 야드를 미리 정리하는 문제**를 준비했습니다.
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
오늘은 문제 인식부터 환경 세팅까지 말씀드리겠습니다.
-->

---
layout: center
---

<SectionTitle :no="1" title="문제 인식" />

<!--
먼저 무엇이 문제인지 보겠습니다.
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
항구에는 컨테이너가 이렇게 줄마다 층층이 쌓여 있습니다. 숫자는 **나가는 순서**입니다. 1번이 가장 먼저 나갑니다. 그리고 크레인은 **맨 위에 있는 것만** 들 수 있습니다.

왼쪽 그림을 보면, 지금 1번이 나갈 차례인데 위에 7번과 8번이 막고 있습니다. 그래서 가운데처럼 8번, 7번을 먼저 옆으로 치우고, 오른쪽에서야 1번이 나갑니다. **하나를 꺼내려고 두 번을 괜히 옮긴 것입니다.**

이렇게 먼저 나갈 컨테이너가 늦게 나갈 컨테이너에 깔려 있는 것을 **오배치**라고 하고, 빨간색으로 표시했습니다.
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
    <p class="scene-cap">5줄의 3번을 옮겨 두면 9번은 10번 위에<br/><b class="k-blue">오배치 0 · 1 − 0.1 = +0.9</b></p>
  </div>
</div>

<div class="sum-line"><span class="sum-tag">한 줄 요약</span><span>새 컨테이너가 <b>오기 전에</b> 야드를 어떻게 정리해 두느냐에 따라 오배치가 생기기도, 막히기도 한다</span></div>

<!--
그런데 야드에는 새 컨테이너도 계속 들어옵니다. 어떤 번호가 어떤 순서로 올지는 미리 알고, 쌓는 것은 정해진 규칙이 알아서 합니다.

왼쪽처럼 9번이 들어오는데, 9번은 늦게 나가기 때문에 어디에 놓아도 먼저 나갈 컨테이너를 깔고 앉게 됩니다. 가운데처럼 그냥 두면 4번 위에 올라가서 오배치가 하나 생깁니다. 하지만 오른쪽처럼 9번이 오기 전에 3번을 **딱 한 번만** 옮겨 두면, 9번이 10번 위에 올라가서 오배치가 생기지 않습니다.

결국 새 컨테이너가 **오기 전에** 어떻게 정리해 두느냐가 중요합니다.
-->

---
layout: center
---

<SectionTitle :no="2" title="주제 설정" />

<!--
그래서 저희가 정한 주제는 다음과 같습니다.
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
**새로 들어올 컨테이너까지 생각하면서, 옮기는 횟수는 아끼면서, 야드를 미리 정리하는 문제**를 강화학습으로 푸는 것입니다.
-->

---

# 왜 강화학습

<div class="grid grid-cols-[1fr_1.35fr] gap-6 items-center">
<div class="flex flex-col items-center gap-2">
  <div class="card blue text-center w-64"><div class="font-bold text-lg k-blue">야드 시뮬레이터</div><p>규칙대로 결과와 점수를 바로 계산</p></div>
  <div class="flex items-center gap-6 text-sm k-slate font-bold"><span>↓ 지금 야드 모습</span><span>한 수 ↑</span></div>
  <div class="card navy text-center w-64"><div class="font-bold text-lg">AI (크레인)</div><p style="color:#cadce8">보고 → 한 수 두고 → 점수 받기</p></div>
  <div class="k-orange font-bold mt-2">이 반복을 수백만 번 = 연습</div>
</div>
<div class="flex flex-col gap-2">
  <div class="card"><h3>① 컴퓨터로 똑같이 재현 가능</h3><p>규칙이 분명해서, 한 수 둘 때마다 결과와 점수를 바로 계산</p></div>
  <div class="card"><h3>② 연습 문제를 끝없이 만들 수 있음</h3><p>문제 만드는 기계로 매 판 새 문제 → 정답지 없이도 수백만 판 연습</p></div>
  <div class="card"><h3>③ 정답 풀이는 구하기 어려움</h3><p>최대 90가지 수 → 10번만 옮겨도 약 10<sup>19</sup>가지 → '해 보고 배우기'가 적합</p></div>
  <div class="card"><h3>④ 조건을 넣기 쉽고, 배우면 빠름</h3><p>새 컨테이너·이동 비용은 규칙·점수에 넣으면 끝, 배우면 문제당 1초 안에</p></div>
</div>
</div>

<!--
강화학습은 AI가 시뮬레이터 안에서 **보고, 한 수 두고, 점수를 받는 것**을 수백만 번 반복하면서 스스로 배우는 방법입니다.

이 문제와 잘 맞습니다. 규칙이 분명해서 컴퓨터로 똑같이 만들 수 있고, 연습 문제도 끝없이 만들 수 있습니다. 반대로 정답을 직접 찾기는 매우 어렵습니다. **열 번만 옮겨도 경우의 수가 10의 19제곱**이나 되기 때문입니다.
-->

---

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
  <p class="mt-2">상황을 보고 <b>각 행동을 고를 확률</b>을 직접 배운다</p>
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
학습 방법으로는 **MaskablePPO**를 사용했습니다.

Maskable은 빈 줄에서 꺼내기처럼 **지금 할 수 없는 행동을 아예 가리는 것**입니다. PPO는 해 보고, 점수를 보고, 좋았던 행동을 더 자주 하도록 **조금씩** 고쳐 가는 방법이라 안정적입니다.

저희 문제는 할 수 없는 행동이 계속 바뀌기 때문에, 이를 가려 주면 쓸데없는 시도 없이 빠르게 배울 수 있습니다.
-->

---
layout: center
---

<SectionTitle :no="3" title="환경 세팅" sub="모델 구성" />

<!--
이제 AI가 연습할 환경을 어떻게 만들었는지 보겠습니다.
-->

---

# 강화학습 구성

<p class="lead">강화학습 구성은 <b>에이전트</b>, <b>환경</b>, <b>상태</b>, <b>행동</b>, <b>보상</b>이다.</p>

<RLPentagon />

<p class="foot">+ 할인율 γ = 1 (할인 없음) · 에피소드 = 문제 하나 (멈추기 또는 이동 상한에서 끝)</p>

<!--
강화학습은 다섯 가지 요소로 돌아갑니다. **에이전트**는 크레인을 움직이는 AI입니다. AI가 어떤 컨테이너를 어디로 옮길지, 즉 **행동**을 고르면, **환경**인 야드 시뮬레이터가 결과를 계산해서 바뀐 야드 모습인 **상태**와 점수인 **보상**을 돌려줍니다. 그러면 AI는 이를 보고 다시 다음 행동을 고릅니다.
-->

---

# 보상

<RLPentagon focus="reward" role="한 수를 둘 때마다 시뮬레이터가 주는 점수 → AI는 이 점수의 합이 커지는 쪽으로 행동 확률을 고친다">
<div class="grid grid-cols-[1.15fr_1fr] gap-6 items-start">
<div class="flex flex-col gap-3">
  <div class="formula">보상 = <span class="k-blue">M(옮기기 전) − M(옮긴 후)</span> <span class="muted">− 0.1</span></div>
  <div class="card soft">
    <h3>M = 예상 오배치</h3>
    <p>지금 멈추고 새 컨테이너를 자동 규칙대로 다 쌓았을 때 생길 오배치 수 → <b>한 수마다 새 컨테이너까지 생각한 점수</b>를 바로 받는다</p>
  </div>
</div>
<div class="flex flex-col gap-2">
  <div class="ex"><span>옮겼더니 M이 20 → 18</span><b class="k-green">+1.9</b></div>
  <div class="ex"><span>옮겼더니 M이 20 → 17</span><b class="k-green">+2.9</b></div>
  <div class="ex"><span>멈추기</span><b>0</b></div>
</div>
</div>
<div class="card soft gamma"><p><b>γ = 1로 정한 이유</b> · 한 판은 반드시 끝나므로 할인 없이 더해야 보상의 합이 우리가 원하는 최종 점수와 같아짐. 학습 곡선이 심하게 흔들리면 γ = 0.999와 보상식 조정 고려</p></div>
</RLPentagon>

<!--
보상은 한 번 옮길 때마다 받는 점수입니다. 기준은 **M**으로, '지금 멈추고 새 컨테이너를 다 쌓으면 오배치가 몇 개 생기는가'입니다. 옮겨서 **M이 줄어든 만큼** 점수를 받고, 이동 비용 0.1을 뺍니다. 예를 들어 M이 20에서 18이 되면 1.9점입니다.

할인율은 1로 두었습니다. 한 판은 반드시 끝나기 때문에, 할인 없이 모두 더해야 **총점이 우리가 원하는 점수와 정확히 같아지기** 때문입니다.
-->

---

# 패널티

<RLPentagon focus="penalty" role="보상에서 빼는 값 → 쓸데없이 옮기거나 끝없이 옮기지 않도록 학습에 브레이크를 건다">
<div class="grid grid-cols-3 gap-5">
  <div class="pen">
    <div class="pen-num k-orange">−0.1</div>
    <div class="pen-title">옮길 때마다</div>
    <p><b>왜?</b> 크레인을 움직이는 비용. 쓸데없는 이동을 줄이기 위해</p>
    <p class="pen-note">오배치 1개를 줄이면 1 − 0.1 = +0.9로 이득, 못 줄이면 매번 손해</p>
  </div>
  <div class="pen">
    <div class="pen-num k-red">−1.1</div>
    <div class="pen-title">오배치를 늘리면</div>
    <p><b>왜?</b> M이 늘어난 만큼 그대로 빼고, 이동 비용까지 더해서</p>
    <p class="pen-note">예: M 20 → 21이면 −1 − 0.1 = −1.1</p>
  </div>
  <div class="pen">
    <div class="pen-num k-slate">× 3</div>
    <div class="pen-title">이동 상한 (강제 종료)</div>
    <p><b>왜?</b> 학습 초반 AI는 멈출 줄 몰라 끝없이 옮김</p>
    <p class="pen-note">처음 컨테이너 수 × 3번에 닿으면 판을 강제로 끝내 학습을 안정적으로</p>
  </div>
</div>
<div class="card soft mt-4"><p><b>0.1로 정한 이유</b> · 오배치 1개의 가치(1점)보다 훨씬 작게 → "줄일 수 있으면 옮기고, 못 줄이면 멈춰라"를 배우게 하는 크기</p></div>
<div class="card soft mt-3"><p><b>× 3으로 정한 이유</b> · 끝없이 옮기는 것만 끊는 넉넉한 크기. 로그에 상한 도달 비율을 기록해, 학습 후에도 자주 닿으면 상한 부족 또는 멈춤 학습 실패로 판단</p></div>
</RLPentagon>

<!--
패널티는 일종의 **브레이크**입니다. 옮길 때마다 0.1점씩 뺍니다. 오배치 하나가 1점이므로 그보다 훨씬 작습니다. 그래서 AI는 **줄일 수 있으면 옮기고, 줄일 수 없으면 멈추는 것**을 배웁니다. 또 처음 컨테이너 수의 3배만큼 옮기면 판을 강제로 끝내서, 끝없이 옮기는 것도 막습니다.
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
  <div class="card soft"><h3>효과</h3><p>둘 수 없는 행동을 시도하며 버리는 연습이 없어서 <b>더 빨리, 안정적으로</b> 배운다</p></div>
  <div class="card soft"><h3>멈추기는?</h3><p>언제나 가능 (가리지 않음)</p></div>
</div>
</div>
</RLPentagon>

<!--
행동 마스크는 **할 수 있는 행동만 남겨 주는 규칙**입니다. 빈 줄에서 꺼내기, 꽉 찬 줄에 놓기, 방금 놓은 것을 바로 다시 들기 같은 의미 없는 행동 여섯 가지를 가립니다.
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

<p class="lead"><span class="pick-tag">이유</span>다양한 상황을 고려하기 위해서. 하나하나 무작위로만 만들면 늘 '평범한' 야드만 나와서, <b>야드의 성격부터 골라 만드는 상황형</b>을 더해 극단적인 상황까지 골고루 연습하게 했다.</p>

<DataTree />

<!--
연습 문제는 직접 만들었습니다. 모두 무작위로 만들면 비슷비슷한 야드만 나오기 때문입니다. 그래서 쌓인 모양이나 도착 순서 같은 **야드의 성격 여섯 가지를 먼저 고르고** 만드는 방식을 더했습니다. 조합은 1,350가지이고, 그중 10%는 **시험에만 사용해서** 처음 보는 상황도 잘 푸는지 확인합니다.
-->

---
class: dark-bg
---

# 환경 세팅 완료

<div class="grid grid-cols-3 gap-4 mt-6">
  <div class="card" style="background:#243247;border:2px solid var(--blue)"><div class="font-bold text-lg k-blue">강화학습 구성</div><p style="color:#cadce8">에이전트 · 환경 · 상태 · 행동 · 보상</p></div>
  <div class="card" style="background:#243247;border:2px solid var(--orange)"><div class="font-bold text-lg k-orange">핵심 설정</div><p style="color:#cadce8">보상 · 패널티 · 행동 마스크 / MaskablePPO</p></div>
  <div class="card" style="background:#243247;border:2px solid var(--teal)"><div class="font-bold text-lg k-teal">연습 문제</div><p style="color:#cadce8">무작위형 + 상황형 1,350가지</p></div>
</div>
<p class="mt-10 text-2xl font-bold k-amber">다음 · 04 학습</p>

<!--
이렇게 환경 준비를 마쳤습니다. 이제 이 환경에서 실제로 어떻게 학습시켰는지 말씀드리겠습니다.
-->
