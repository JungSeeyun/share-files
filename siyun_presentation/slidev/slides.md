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
안녕하세요, 저희 주제는 항구 컨테이너 야드를 '미리 정리하는' 문제입니다. 앞으로 들어올 컨테이너와 크레인이 옮기는 횟수까지 함께 생각하도록 강화학습으로 풀었습니다. 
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
목차입니다. 문제 인식과 주제 설정, 강화학습이 배울 환경을 만드는 환경 세팅, 그리고 실제 학습과 결과, 해석과 한계 순서로 말씀드리겠습니다.
-->

---
layout: center
---

<SectionTitle :no="1" title="문제 인식" />

---

# 컨테이너를 꺼낼 때

<div class="prob-rules">
  <span><i class="num-mini">#</i>번호 = 나가는 순서 (1번이 가장 먼저)</span>
  <span><i class="num-mini">↑</i>크레인은 맨 위만 들 수 있어요</span>
  <span class="legend-in"><i style="background:var(--blue)"></i>문제없음 <i style="background:var(--red)"></i>오배치</span>
</div>

<div class="story">
  <div class="scene">
    <div class="scene-head"><span class="scene-no">1</span>1번이 나갈 차례</div>
    <YardFrame :stacks="[[9,6],[1,7,8],[5,4],[],[10,3,2]]" :focus="['1-0']" />
    <p class="scene-cap">그런데 위에 <b class="k-red">7번 · 8번</b>이 막고 있어요</p>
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
    <p class="scene-cap">1개를 꺼내려고 <b>2번이나 옮겼어요</b></p>
  </div>
</div>

<div class="sum-line"><span class="sum-tag">한 줄 요약</span><span>먼저 나갈 컨테이너 위에 늦게 나갈 컨테이너가 쌓이면 <b>오배치</b> → 꺼낼 때마다 <b>헛수고(추가 이동)</b>가 생겨요</span></div>

<!--
야드에는 컨테이너가 줄마다 층층이 쌓여 있고, 실제 문제는 줄 10개, 줄마다 최대 6층입니다. 컨테이너마다 '나가는 순서' 번호가 있고 1번이 가장 먼저 나갑니다. 크레인은 맨 위만 들 수 있습니다.
지금 1번이 나갈 차례인데 위에 7번과 8번이 막고 있습니다. 그래서 8번, 7번을 먼저 빈 줄로 치워야 1번이 나갈 수 있습니다. 1개를 꺼내려고 2번이나 옮긴 거죠.
이렇게 먼저 나갈 컨테이너 위에 늦게 나갈 컨테이너가 있는 것을 오배치, 잘못 쌓인 컨테이너라고 합니다. 빨간색이 오배치, 파란색이 문제없는 것입니다.
-->

---

# 새 컨테이너가 들어올 때

<div class="prob-rules">
  <span><i class="num-mini new">↓</i>들어올 컨테이너는 번호 · 순서를 미리 알아요</span>
  <span><i class="num-mini">⚙</i>새 컨테이너는 자동 규칙이 쌓아요</span>
</div>

<div class="story">
  <div class="scene">
    <div class="scene-head"><span class="scene-no">1</span>곧 9번이 들어옴</div>
    <YardFrame :stacks="[[6,3],[8,5,2],[7,4],[9,8,1],[10,3]]" :top="[{ col: 4, num: 9, kind: 'new' }]" />
    <p class="scene-cap">늦게 나갈 9번은 어디 놓아도<br/>먼저 나갈 것 위에 앉아요</p>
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

<div class="sum-line"><span class="sum-tag">한 줄 요약</span><span>새 컨테이너가 <b>오기 전에</b> 야드를 어떻게 정리해 두느냐에 따라 오배치가 생기기도, 막히기도 해요</span></div>

<!--
야드에는 새 컨테이너가 계속 들어옵니다. 번호와 도착 순서는 미리 안다고 가정하고, 새 컨테이너는 사람이 고르지 않고 정해진 자동 규칙이 쌓습니다. 위에 올려도 오배치가 생기지 않는 줄이 있으면 그중 가장 알맞은 줄에, 없으면 가장 덜 손해 보는 줄에 놓습니다.
곧 9번이 들어오는데, 그냥 두면 자동 규칙이 4번 위에 놓아서 9번이 오배치가 됩니다. 그런데 9번이 오기 전에 5줄의 3번을 한 번 옮겨 두면, 9번은 10번 위에 안전하게 놓입니다. 이동 비용 0.1을 내고 오배치 1개를 막았으니 0.9만큼 이득입니다.
즉, 새 컨테이너가 오기 전에 몇 번, 어떻게 옮겨 둘지를 잘 정하는 게 핵심입니다.
-->

---
layout: center
---

<SectionTitle :no="2" title="주제 설정" />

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
그래서 저희가 풀려는 문제는, 새로 들어올 컨테이너까지 고려해서 옮기는 횟수를 아끼며 야드를 미리 정리하는 문제를 강화학습으로 푸는 것입니다.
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
  <div class="card"><h3>① 컴퓨터로 똑같이 재현할 수 있어요</h3><p>규칙이 분명해서, 한 수 둘 때마다 결과와 점수를 바로 계산해요</p></div>
  <div class="card"><h3>② 연습 문제를 끝없이 만들 수 있어요</h3><p>문제 만드는 기계로 매 판 새 문제 → 정답지 없이도 수백만 판 연습</p></div>
  <div class="card"><h3>③ 정답 풀이는 구하기 어려워요</h3><p>최대 90가지 수 → 10번만 옮겨도 약 10<sup>19</sup>가지 → '해 보고 배우기'가 맞아요</p></div>
  <div class="card"><h3>④ 조건을 넣기 쉽고, 배우면 빨라요</h3><p>새 컨테이너·이동 비용은 규칙·점수에 넣으면 끝, 배우면 문제당 1초 안에</p></div>
</div>
</div>

<!--
왜 강화학습인지 시뮬레이션 관점에서 말씀드리겠습니다. 강화학습은 시뮬레이터 안에서 AI가 보고, 한 수 두고, 점수를 받는 것을 수백만 번 반복하며 배우는 방법입니다.
첫째, 저희 문제는 규칙이 분명해서 컴퓨터로 똑같이 재현할 수 있습니다. 둘째, 문제 만드는 기계로 매 판 새 문제를 만들 수 있어 정답지 없이도 끝없이 연습할 수 있습니다. 셋째, 반대로 정답 풀이는 구하기 어렵습니다. 넷째, 새 컨테이너나 이동 비용 같은 조건은 규칙과 점수에 넣기만 하면 되고, 다 배우면 문제당 1초 안에 풉니다.
-->

---

# MaskablePPO

<div class="grid grid-cols-2 gap-6">
<div class="card">
  <div class="text-xl font-extrabold k-red">Maskable <span class="text-base font-bold" style="color:var(--navy)">= 둘 수 없는 행동 가리기</span></div>
  <p class="mt-2">매 순간, 지금 둘 수 없는 행동은 <b>고를 확률을 0으로</b> 막고, 둘 수 있는 행동 안에서만 골라요</p>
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
  <p class="mt-2">상황을 보고 <b>각 행동을 고를 확률</b>을 직접 배워요</p>
  <div class="flex items-center gap-2 mt-4 text-sm font-bold">
    <div class="card" style="background:var(--blue);color:#fff;padding:.5rem .8rem">해 보기</div><span class="arrow text-base">→</span>
    <div class="card" style="background:var(--teal);color:#fff;padding:.5rem .8rem">점수 보기</div><span class="arrow text-base">→</span>
    <div class="card" style="background:var(--slate);color:#fff;padding:.5rem .8rem">확률 고치기</div>
  </div>
  <p class="mt-4">좋았던 행동은 더 자주, 나빴던 행동은 덜 자주.<br/><b>단, 한 번에 너무 크게 바꾸지 않게 제한</b>해서 학습이 안정적이에요</p>
</div>
</div>
<div class="pick"><span class="pick-tag">선택 이유</span><span>둘 수 없는 행동이 매 순간 바뀌는 우리 문제에서, 그런 행동을 확률 0으로 가려 <b>헛된 시도 없이 빠르고 안정적으로</b> 배울 수 있어서</span></div>

<!--
저희가 최종 선택한 학습 방법은 MaskablePPO입니다. Maskable은 매 순간 지금 둘 수 없는 행동, 예를 들어 빈 줄에서 꺼내기나 꽉 찬 줄에 놓기를 고를 확률 0으로 막고, 둘 수 있는 행동 안에서만 고르게 하는 것입니다. PPO는 상황을 보고 각 행동을 고를 확률을 직접 배우는 방법인데, 한 번에 너무 크게 바꾸지 않도록 제한해서 학습이 안정적입니다.
저희 문제는 빈 줄, 꽉 찬 줄, 방금 놓은 줄처럼 둘 수 없는 행동이 매 순간 바뀌기 때문에, 그런 행동을 확률 0으로 가려 헛된 시도 없이 빠르고 안정적으로 배울 수 있는 MaskablePPO를 골랐습니다.
-->

---
layout: center
---

<SectionTitle :no="3" title="환경 세팅" sub="모델 구성" />

---

# 강화학습 구성

<p class="lead">강화학습 구성은 <b>에이전트</b>, <b>환경</b>, <b>상태</b>, <b>행동</b>, <b>보상</b>이다.</p>

<RLPentagon />

<p class="foot">+ 할인율 γ = 1 (할인 없음) · 에피소드 = 문제 하나 (멈추기 또는 이동 상한에서 끝)</p>

<!--
강화학습은 에이전트, 환경, 상태, 행동, 보상으로 구성됩니다. 저희 문제에서 에이전트는 크레인, 즉 AI입니다. 에이전트가 행동을 고르면, 줄 10개 최대 6층의 야드 시뮬레이터인 환경이 결과를 계산하고, 새 상태와 보상을 돌려줍니다. 에이전트는 다시 그 상태를 보고 다음 행동을 고릅니다.
행동은 옮기기 90가지, 쌓기 10가지, 멈추기 1가지이고, 상태는 야드 모습과 들어올 컨테이너 목록 등 147개 숫자, 보상은 오배치를 줄인 만큼에서 이동 비용 0.1을 뺀 값입니다. 할인율은 1, 문제 하나가 한 에피소드입니다.
이 중 가장 중요한 보상, 패널티, 행동 마스크를 하나씩 확대해서 보겠습니다.
-->

---

# 보상

<RLPentagon focus="reward" role="한 수를 둘 때마다 시뮬레이터가 주는 점수 → AI는 이 점수의 합이 커지는 쪽으로 행동 확률을 고쳐요">
<div class="grid grid-cols-[1.15fr_1fr] gap-6 items-start">
<div class="flex flex-col gap-3">
  <div class="formula">보상 = <span class="k-blue">M(옮기기 전) − M(옮긴 후)</span> <span class="muted">− 0.1</span></div>
  <div class="card soft">
    <h3>M = 예상 오배치</h3>
    <p>지금 멈추고 새 컨테이너를 자동 규칙대로 다 쌓았을 때 생길 오배치 수 → <b>한 수마다 새 컨테이너까지 생각한 점수</b>를 바로 받아요</p>
  </div>
</div>
<div class="flex flex-col gap-2">
  <div class="ex"><span>옮겼더니 M이 20 → 18</span><b class="k-green">+1.9</b></div>
  <div class="ex"><span>옮겼더니 M이 20 → 17</span><b class="k-green">+2.9</b></div>
  <div class="ex"><span>멈추기</span><b>0</b></div>
</div>
</div>
<div class="card soft gamma">
  <h3>할인율 γ = 1 로 정한 이유</h3>
  <ul>
    <li><b>한 판은 반드시 끝나요</b> (멈추기 또는 이동 상한) → 할인 없이 더해도 점수가 끝없이 커지지 않아요</li>
    <li>할인하면(γ &lt; 1) <b>당장 줄이는 수만 좋아하고</b>, 잠깐 비켜 두었다가 나중에 크게 줄이는 수를 덜 쳐줘요</li>
    <li>γ = 1 이면 한 판 보상의 합 = <b>(처음 M − 최종 M) − 0.1 × 옮긴 횟수</b> = 우리가 원하는 최종 점수 그대로</li>
  </ul>
</div>
</RLPentagon>

<!--
먼저 보상입니다. 보상은 오배치를 줄인 만큼 줍니다. 기준은 M, 예상 오배치로, 지금 멈추고 새 컨테이너를 자동 규칙대로 다 쌓았을 때 생길 오배치 수입니다. 그래서 한 수마다 새 컨테이너까지 생각한 점수를 받습니다. M이 20에서 18로 줄면 1.9점, 17로 줄면 2.9점, 멈추면 0점입니다.
할인율은 1로 정했습니다. 한 판은 멈추기나 이동 상한으로 반드시 끝나기 때문에 할인하지 않아도 점수가 끝없이 커지지 않습니다. 반대로 할인을 하면 당장 오배치를 줄이는 수만 좋아하고, 잠깐 비켜 두었다가 나중에 크게 줄이는 수를 덜 쳐주게 됩니다. 할인율이 1이면 한 판의 보상을 다 더한 값이 처음 M에서 최종 M을 빼고 이동 비용을 뺀 값, 즉 우리가 원하는 최종 점수와 정확히 같아집니다.
-->

---

# 패널티

<RLPentagon focus="penalty" role="보상에서 빼는 값 → 쓸데없이 옮기거나 끝없이 옮기지 않도록 학습에 브레이크를 걸어요">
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
<div class="card soft mt-3"><p><b>상한을 × 3으로 정한 이유</b> · 컨테이너가 많을수록 옮길 일도 많아서 <b>문제 크기에 비례</b>하게. 좋은 풀이(빔 탐색)는 평균 약 12번만 옮겨 상한보다 훨씬 적으니, <b>잘하는 풀이는 막지 않고 끝없이 옮기는 것만 끊는</b> 넉넉한 크기</p></div>
</RLPentagon>

<!--
보상 안에는 패널티가 들어 있습니다. 첫째, 옮길 때마다 0.1을 뺍니다. 쓸데없는 이동을 줄이기 위해서입니다. 오배치를 1개 줄이면 0.9 이득이지만 못 줄이면 매번 손해가 됩니다. 둘째, 오배치를 오히려 늘리면 늘어난 만큼 빼고 이동 비용까지 더해 −1.1처럼 큰 패널티를 받습니다. 셋째, 학습 초반 AI는 멈출 줄 몰라 끝없이 옮기기 때문에 처음 컨테이너 수의 3배에 닿으면 강제로 판을 끝냅니다.
0.1은 오배치 1개의 가치인 1점보다 훨씬 작게 잡아서, 줄일 수 있으면 옮기고 못 줄이면 멈추도록 했습니다. 상한은 컨테이너가 많을수록 옮길 일도 많으니 컨테이너 수에 비례하게 했고, 좋은 풀이도 평균 12번 정도만 옮기기 때문에 3배면 잘하는 풀이는 막지 않고 끝없이 옮기는 것만 끊을 수 있습니다.
-->

---

# 행동 마스크

<RLPentagon focus="action" role="매 순간 시뮬레이터가 둘 수 있는 행동 목록을 알려 줌 → AI는 그 안에서만 골라 헛된 시도 없이 배워요">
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
  <div class="card soft"><h3>효과</h3><p>둘 수 없는 행동을 시도하며 버리는 연습이 없어서 <b>더 빨리, 안정적으로</b> 배워요</p></div>
  <div class="card soft"><h3>멈추기는?</h3><p>언제나 가능 (가리지 않음)</p></div>
</div>
</div>
</RLPentagon>

<!--
마지막으로 행동 안의 행동 마스크입니다. 매 순간 둘 수 없는 행동을 가리는 규칙으로, 빈 줄에서 꺼내기, 꽉 찬 줄에 놓기, 같은 줄로 옮기기, 방금 놓은 컨테이너를 바로 다시 들기, 새 컨테이너 쌓기, 없는 줄 사용, 이렇게 여섯 가지입니다. 가능한 행동만 표시하고 나머지는 고를 확률을 0으로 만들어서, 헛된 시도 없이 더 빨리, 안정적으로 배웁니다. 멈추기는 언제나 가능합니다.
-->

---
layout: center
---

<SectionTitle :no="3" title="환경 세팅" sub="시뮬레이션 구성" />

---

# 데이터 생성

<p class="lead"><span class="pick-tag">이유</span>다양한 상황을 고려하기 위해서. 하나하나 무작위로만 만들면 늘 '평범한' 야드만 나와서, <b>야드의 성격부터 골라 만드는 상황형</b>을 더해 극단적인 상황까지 골고루 연습하게 했어요.</p>

<DataTree />

<!--
AI가 연습할 문제는 문제 생성기로 직접 만들었고, 두 가지 방식이 있습니다. 무작위형은 컨테이너마다 번호와 자리를 무작위로 정하는데, 이렇게 하면 주사위를 여러 번 던진 것처럼 평균이 늘 비슷해서 평범한 야드만 나옵니다. 그래서 다양한 상황을 고려하기 위해, 쌓인 모양, 정렬 정도, 번호 분포, 기존과 새 컨테이너의 비율, 도착 순서, 새 컨테이너의 번호 분포라는 야드의 성격 여섯 가지를 먼저 고르고 그대로 만드는 상황형을 더했습니다. 조합하면 1,350가지 상황이고, 그중 10%는 시험에만 냅니다.
이렇게 만든 문제로 연습은 매 판 새 문제, 모의고사는 각 100문제, 시험은 무작위형 1,000문제와 상황형 6,750문제를 썼습니다. 무작위형은 '전부 무작위면 얼마나 부족한가'를 보는 비교 기준이기도 합니다.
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
정리하면, 강화학습 구성과 핵심 설정, 그리고 연습 문제까지 환경 세팅을 마쳤습니다. 이제 이 환경에서 실제로 어떻게 학습했는지 말씀드리겠습니다.
-->
