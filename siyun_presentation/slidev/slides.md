---
theme: default
title: 컨테이너 야드, 미리 정리하기 — 파트 1 (시윤)
info: 문제 인식부터 환경 세팅(모델 구성·데이터)까지
author: 시윤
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
  <p class="text-base" style="color:#cadce8">파트 1 · 문제 인식부터 환경 세팅까지 &nbsp;|&nbsp; 발표: 시윤</p>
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
안녕하세요, 파트 1을 맡은 시윤입니다. 저희 주제는 항구 컨테이너 야드를 '미리 정리하는' 문제입니다. 앞으로 들어올 컨테이너와 크레인이 옮기는 횟수까지 함께 생각하도록 강화학습으로 풀었습니다. 저는 문제 인식부터, 주제, 왜 강화학습인지, 고른 학습 방법, 그리고 환경과 데이터를 어떻게 만들었는지까지 말씀드리고, 학습부터는 석현이 이어서 발표합니다.
-->

---

# 오늘 이야기할 순서

<div class="grid grid-cols-7 gap-2 mt-10">
  <div class="card"><span class="num">1</span><h3 class="mt-3">문제 인식</h3><p class="muted">무엇이 문제인가</p></div>
  <div class="card"><span class="num">2</span><h3 class="mt-3">주제 정의</h3><p class="muted">무엇을 풀겠다</p></div>
  <div class="card"><span class="num">3</span><h3 class="mt-3">왜 강화학습</h3><p class="muted">시뮬레이션으로 보면</p></div>
  <div class="card"><span class="num">4</span><h3 class="mt-3">학습 방법</h3><p class="muted">MaskablePPO</p></div>
  <div class="card"><span class="num">5</span><h3 class="mt-3">모델 구성</h3><p class="muted">강화학습 구성</p></div>
  <div class="card"><span class="num">6</span><h3 class="mt-3">시뮬 구성</h3><p class="muted">연습 문제 데이터</p></div>
  <div class="card navy"><span class="num teal">→</span><h3 class="mt-3">학습 시작 ~ 결과</h3><p style="color:#cadce8">빔 + IL + PPO</p></div>
</div>
<div class="grid grid-cols-7 gap-2 mt-3 text-center font-bold text-sm">
  <div class="col-span-6 k-orange" style="border-top:2px solid var(--orange);padding-top:6px">시윤</div>
  <div class="k-teal" style="border-top:2px solid var(--teal);padding-top:6px">석현</div>
</div>
<p class="mt-8 k-slate">문제를 정하고, 강화학습이 배울 수 있는 환경과 연습 문제를 만드는 데까지가 제 파트예요.</p>

<!--
오늘 순서입니다. 먼저 어떤 문제를 발견했는지, 그래서 어떤 주제를 정했는지 말씀드리고, 왜 강화학습이 맞는지, 어떤 학습 방법을 골랐는지, 그리고 AI가 연습할 환경과 연습 문제를 어떻게 만들었는지 설명하겠습니다. 실제 학습과 결과는 석현이 이어서 발표합니다.
-->

---
layout: center
class: text-center
---

<div class="muted text-sm font-bold">1 · 문제 인식</div>
<div class="text-4xl font-extrabold mt-3">항구 야드에서는 무엇이 문제일까?</div>

---

# 컨테이너를 꺼낼 때 생기는 문제

<YardAnim scenario="retrieve" />

<!--
(애니메이션이 혼자 반복됩니다) 야드에는 컨테이너가 줄마다 층층이 쌓여 있고, 컨테이너마다 '나가는 순서' 번호가 있습니다. 1번이 가장 먼저 나갑니다.
지금 1번이 나갈 차례인데 위에 7번과 8번이 막고 있습니다. 크레인은 맨 위만 들 수 있어서 8번, 7번을 먼저 옆 줄로 치워야 1번이 나갈 수 있습니다. 1개를 꺼내려고 2번이나 옮긴 거죠.
이렇게 먼저 나갈 컨테이너 위에 늦게 나갈 컨테이너가 있는 것을 '잘못 쌓인 컨테이너'라고 부르겠습니다. 빨간색이 잘못 쌓인 것, 파란색이 문제없는 것입니다.
-->

---

# 새 컨테이너가 들어올 때

<YardAnim scenario="arrival" />

<!--
야드에는 새 컨테이너가 계속 들어옵니다. 번호와 도착 순서는 미리 안다고 가정합니다. 새 컨테이너는 사람이 고르지 않고 정해진 자동 규칙이 쌓습니다.
곧 9번이 들어오는데, 그냥 두면 자동 규칙이 4번 위에 놓아서 9번이 잘못 쌓입니다. 그런데 9번이 오기 전에 5줄의 3번을 한 번 옮겨 두면, 9번은 10번 위에 안전하게 놓입니다. 한 번 옮기는 비용 0.1점을 내고 잘못 쌓임 1개를 막았으니 이득입니다.
즉, 새 컨테이너가 오기 전에 몇 번 어떻게 옮겨 둘지를 잘 정하는 게 핵심입니다.
-->

---
layout: center
class: text-center
---

<div class="muted text-sm font-bold">2 · 주제 정의</div>
<div class="text-4xl font-extrabold mt-3">그래서 우리가 풀려는 것은?</div>

---

# 주제: 새 컨테이너까지 생각한 '미리 정리'를 강화학습으로

<div class="grid grid-cols-[1fr_auto_1.15fr] gap-5 items-center">
<div class="flex flex-col gap-3">
  <div class="font-bold muted">기존 연구는</div>
  <div class="card"><h3>꺼낼 때 다시 쌓기 · 미리 정리하기</h3><p>지금 있는 컨테이너만 봐요 → 새로 들어올 컨테이너는 고려하지 않아요</p></div>
  <div class="card"><h3>새 컨테이너 자리 정하기</h3><p>이미 있는 컨테이너는 옮기지 않아요</p></div>
  <div class="card"><h3>공통점</h3><p>'완벽한 정리'나 '최소 이동' 하나만 목표 → 둘 사이 손익은 따지지 않아요</p></div>
</div>
<div class="arrow k-orange">→</div>
<div class="card navy py-6 px-6">
  <div class="text-sm font-bold k-amber">우리의 주제</div>
  <div class="text-xl font-bold leading-relaxed mt-2">새로 들어올 컨테이너까지 고려해서,<br/>옮기는 횟수를 아끼며<br/>야드를 미리 정리하는 문제를<br/><span class="k-amber">강화학습으로 풀겠다</span></div>
  <div class="mt-5 text-base" style="color:#cadce8">점수 = 줄인 '잘못 쌓임' 개수 − 0.1 × 옮긴 횟수</div>
  <div class="mt-1 text-sm" style="color:#9fb0c4">예: 10개 → 5번 옮겨 2개로 줄이면 (10 − 2) − 0.5 = 7.5점</div>
</div>
</div>

<!--
기존 연구를 보면, 꺼낼 때 다시 쌓거나 미리 정리하는 연구는 지금 있는 컨테이너만 보고 앞으로 들어올 컨테이너는 고려하지 않습니다. 새 컨테이너의 자리를 정하는 연구는 이미 있는 컨테이너를 옮기지 않습니다. 또 '완벽한 정리'나 '최소 이동' 하나만 목표로 해서 둘 사이의 손익은 따지지 않습니다.
그래서 저희 주제는, 새로 들어올 컨테이너까지 고려해서 옮기는 횟수를 아끼며 야드를 미리 정리하는 문제를 강화학습으로 푸는 것입니다. 점수는 줄인 잘못 쌓임 개수에서 0.1 곱하기 옮긴 횟수를 뺍니다. 0.1은 1개를 줄이는 가치보다 훨씬 작게 잡아서, 줄일 수 있으면 옮기되 헛이동은 손해가 되게 했습니다.
-->

---
layout: center
class: text-center
---

<div class="muted text-sm font-bold">3 · 왜 강화학습?</div>
<div class="text-4xl font-extrabold mt-3">시뮬레이션으로 보면 강화학습이 딱 맞아요</div>

---

# 왜 강화학습인가: 시뮬레이션 관점

<div class="grid grid-cols-[1fr_1.35fr] gap-6 items-center">
<div class="flex flex-col items-center gap-2">
  <div class="card blue text-center w-64"><div class="font-bold text-lg k-blue">야드 시뮬레이터</div><p>규칙대로 결과와 점수를 바로 계산</p></div>
  <div class="flex items-center gap-6 text-sm k-slate font-bold"><span>↓ 지금 야드 모습</span><span>한 수 ↑</span></div>
  <div class="card navy text-center w-64"><div class="font-bold text-lg">AI (크레인 기사)</div><p style="color:#cadce8">보고 → 한 수 두고 → 점수 받기</p></div>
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
첫째, 저희 문제는 규칙이 분명해서 컴퓨터로 똑같이 재현할 수 있고, 한 수 둘 때마다 결과와 점수를 바로 계산할 수 있습니다. 둘째, 문제 만드는 기계로 매 판 새 문제를 만들 수 있어서 정답지 없이도 끝없이 연습할 수 있습니다. 셋째, 반대로 정답 풀이는 구하기 어렵습니다. 한 번에 최대 90가지 수가 있어서 10번만 옮겨도 경우의 수가 10의 19제곱 정도입니다. 넷째, 새 컨테이너나 이동 비용 같은 조건은 규칙과 점수에 넣기만 하면 되고, 다 배우고 나면 새 문제를 1초도 안 걸려 풉니다.
-->

---
layout: center
class: text-center
---

<div class="muted text-sm font-bold">4 · 최종 선택한 학습 방법</div>
<div class="text-4xl font-extrabold mt-3">MaskablePPO</div>

---

# MaskablePPO란?

<div class="grid grid-cols-2 gap-6">
<div class="card">
  <div class="text-xl font-extrabold k-red">Maskable <span class="text-base font-bold" style="color:var(--navy)">= 반칙 수 가리기</span></div>
  <p class="mt-2">매 순간, 지금 둘 수 없는 수는 <b>고를 확률을 0으로</b> 막고, 둘 수 있는 수 안에서만 골라요</p>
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
  <p class="mt-2">상황을 보고 <b>각 수를 고를 확률</b>을 직접 배워요</p>
  <div class="flex items-center gap-2 mt-4 text-sm font-bold">
    <div class="card" style="background:var(--blue);color:#fff;padding:.5rem .8rem">해 보기</div><span class="arrow text-base">→</span>
    <div class="card" style="background:var(--teal);color:#fff;padding:.5rem .8rem">점수 보기</div><span class="arrow text-base">→</span>
    <div class="card" style="background:var(--slate);color:#fff;padding:.5rem .8rem">확률 고치기</div>
  </div>
  <p class="mt-4">좋았던 수는 더 자주, 나빴던 수는 덜 자주.<br/><b>단, 한 번에 너무 크게 바꾸지 않게 제한</b>해서 학습이 안정적이에요</p>
</div>
</div>
<div class="card navy mt-5 font-bold text-lg">MaskablePPO = 반칙 수는 확률 0으로 막고, 가능한 수 안에서만 PPO로 배우기</div>

<!--
저희가 최종 선택한 학습 방법은 MaskablePPO입니다. 두 부분으로 나눠 보면, Maskable은 반칙 수 가리기입니다. 매 순간 지금 둘 수 없는 수, 예를 들어 빈 줄에서 꺼내기나 꽉 찬 줄에 놓기는 고를 확률을 0으로 막고, 가능한 수 안에서만 고르게 합니다.
PPO는 상황을 보고 각 수를 고를 확률을 직접 배우는 방법입니다. 해 보고, 점수를 보고, 좋았던 수는 더 자주 나빴던 수는 덜 자주 고르도록 확률을 고치는데, 한 번에 너무 크게 바꾸지 않도록 제한해서 학습이 안정적입니다.
-->

---

# 왜 MaskablePPO를 골랐나

<div class="why-head"><span>MaskablePPO의 특징</span><span></span><span>그래서 생기는 효과</span><span>우리 문제에 필요한 이유</span></div>

<div class="why-row">
  <div class="why-cause"><span class="num">1</span><div><b>둘 수 없는 행동은 확률 0으로 가린다</b><small>행동 마스킹</small></div></div>
  <div class="why-arrow">→</div>
  <div class="why-effect"><b>헛된 연습이 사라져 빨리 배운다</b><small>반칙 수를 시도하고 벌점 받는 과정 없이, 가능한 수 안에서만 연습</small></div>
  <div class="why-need"><span>빈 줄 · 꽉 찬 줄 · 방금 놓은 줄처럼 <b>둘 수 없는 수가 매 순간 바뀐다</b></span></div>
</div>

<div class="why-row">
  <div class="why-cause"><span class="num">2</span><div><b>선택지마다 고를 확률을 직접 배운다</b><small>정책을 바로 학습</small></div></div>
  <div class="why-arrow">→</div>
  <div class="why-effect"><b>'무엇을 고를까' 문제를 그대로 푼다</b><small>점수표를 따로 만들지 않고, 각 행동의 확률을 곧바로 조절</small></div>
  <div class="why-need"><span>매 순간 <b>101가지 행동 중 하나를 고르는</b> 문제다</span></div>
</div>

<div class="why-row">
  <div class="why-cause"><span class="num">3</span><div><b>한 번에 바뀌는 양을 제한한다</b><small>확률 변화 최대 ±20%</small></div></div>
  <div class="why-arrow">→</div>
  <div class="why-effect"><b>학습이 무너지지 않고 꾸준히 좋아진다</b><small>한 번의 운 좋은·나쁜 판에 크게 휘둘리지 않음</small></div>
  <div class="why-need"><span>문제마다 점수 차이가 커서 <b>한 판 결과로 크게 바꾸면 위험</b>하다</span></div>
</div>

<div class="why-bonus"><span class="num teal">+</span><div><b>행동 고르는 부분 + 점수 예상하는 부분을 함께 배운다</b> → 모범 답안 따라 하기(IL)로 미리 배운 것을 그대로 이어받을 수 있다 <span class="muted">(석현 파트로 연결)</span></div></div>

<!--
MaskablePPO를 고른 이유를 특징, 효과, 그리고 저희 문제에 필요한 이유 순서로 말씀드리겠습니다.
첫째, MaskablePPO는 둘 수 없는 행동을 확률 0으로 가립니다. 그래서 반칙 수를 시도하고 벌점을 받는 헛된 연습 없이 가능한 수 안에서만 연습해 빨리 배웁니다. 저희 문제는 빈 줄, 꽉 찬 줄, 방금 놓은 줄처럼 둘 수 없는 수가 매 순간 바뀌기 때문에 꼭 필요했습니다.
둘째, 선택지마다 고를 확률을 직접 배웁니다. 그래서 '무엇을 고를까' 하는 문제를 그대로 풀 수 있고, 저희 문제가 바로 매 순간 101가지 중 하나를 고르는 문제입니다.
셋째, 한 번에 바뀌는 양을 제한합니다. 그래서 한 판의 운에 휘둘리지 않고 꾸준히 좋아집니다. 저희 문제는 문제마다 점수 차이가 커서 한 판 결과로 크게 바꾸면 위험합니다.
덤으로, 행동을 고르는 부분과 점수를 예상하는 부분을 함께 배우기 때문에, 석현이 설명할 모범 답안 따라 하기로 미리 배운 것을 그대로 이어받을 수 있었습니다.
-->

---
layout: center
class: text-center
---

<div class="muted text-sm font-bold">5 · 모델 구성</div>
<div class="text-4xl font-extrabold mt-3">강화학습 구성</div>

---

# 모델 구성 ① 강화학습 구성 한눈에

<table class="rl-table">
  <thead><tr><th>구성 요소</th><th>우리 문제에서</th><th>설명</th></tr></thead>
  <tbody>
    <tr><td><b>에이전트</b></td><td>크레인 (AI)</td><td>지금 상태를 보고 다음 행동을 고르는 주체</td></tr>
    <tr><td><b>환경</b></td><td>야드 시뮬레이터 (줄 10개 × 최대 6층)</td><td>행동 결과를 계산. 멈추면 새 컨테이너를 자동 규칙으로 쌓음</td></tr>
    <tr><td><b>상태</b></td><td>야드 모습 · 들어올 컨테이너 · 줄별 요약 · 방금 놓은 줄 · 남은 이동</td><td>모두 0~1 숫자로 맞춰 한 줄로 (147개)</td></tr>
    <tr><td><b>행동</b></td><td>옮기기 90 + 쌓기 10 + 멈추기 1 = 101가지</td><td>쌓기는 자동 규칙이 하므로 항상 가림</td></tr>
    <tr class="hl"><td><b>보상</b></td><td>오배치(잘못 쌓인 컨테이너)를 줄인 만큼 + 점수</td><td>② 에서 자세히</td></tr>
    <tr class="hl"><td><b>패널티</b></td><td>옮길 때마다 −0.1, 오배치가 늘면 −</td><td>③ 에서 자세히</td></tr>
    <tr class="hl"><td><b>행동 마스크</b></td><td>둘 수 없는 행동 6가지를 가림</td><td>④ 에서 자세히</td></tr>
    <tr><td><b>할인율 γ</b></td><td>1 (할인 없음)</td><td>점수를 다 더하면 최종 목표와 정확히 같아짐</td></tr>
    <tr><td><b>에피소드</b></td><td>문제 하나</td><td>멈추기 또는 이동 상한(처음 컨테이너 수 × 3)에서 끝</td></tr>
  </tbody>
</table>

<!--
모델 구성은 강화학습의 구성 요소로 정리했습니다. 에이전트는 크레인, 즉 AI이고, 환경은 줄 10개 최대 6층인 야드 시뮬레이터입니다. 환경은 행동의 결과를 계산하고, 에이전트가 멈추면 새 컨테이너를 자동 규칙으로 쌓습니다. 상태는 야드 모습, 들어올 컨테이너, 줄별 요약, 방금 놓은 줄, 남은 이동 기회이고 모두 0에서 1 사이 숫자로 맞춰 넣습니다. 행동은 옮기기 90가지, 쌓기 10가지, 멈추기 1가지로 101가지입니다.
이 중 가장 중요한 보상, 패널티, 행동 마스크를 다음 장부터 자세히 설명드리겠습니다. 할인율은 1로 두어서 점수를 다 더하면 최종 목표와 정확히 같아지게 했고, 문제 하나가 한 에피소드입니다.
-->

---

# 모델 구성 ② 보상: 오배치를 줄인 만큼

<div class="grid grid-cols-[1.15fr_1fr] gap-6 items-start">
<div class="flex flex-col gap-4">
  <div class="formula">보상 = <span class="k-blue">M(옮기기 전) − M(옮긴 후)</span> <span class="muted">− 0.1</span></div>
  <div class="card soft">
    <h3>M = 예상 오배치</h3>
    <p>지금 멈추고 새 컨테이너를 자동 규칙대로 다 쌓았을 때 생길 오배치 수</p>
    <p class="mt-2"><b>→ 한 수마다 새 컨테이너까지 생각한 점수</b>를 바로 받아요</p>
  </div>
  <div class="card soft">
    <h3>γ = 1 이라서</h3>
    <p>한 판의 보상을 다 더하면 = (처음 M − 최종 M) − 0.1 × 옮긴 횟수<br/>= 우리가 원하는 최종 점수와 정확히 같아요</p>
  </div>
</div>
<div class="flex flex-col gap-3">
  <div class="ex"><span>옮겼더니 M이 20 → 18</span><b class="k-green">+1.9</b></div>
  <div class="ex"><span>옮겼더니 M이 20 → 17</span><b class="k-green">+2.9</b></div>
  <div class="ex"><span>멈추기</span><b>0</b></div>
  <p class="muted text-xs mt-1">오배치를 많이 줄일수록 보상이 커져요</p>
</div>
</div>

<!--
보상은 오배치를 줄인 만큼 줍니다. 기준은 M, 예상 오배치입니다. 지금 멈추고 새 컨테이너를 자동 규칙대로 다 쌓았을 때 생길 오배치 수입니다. 그래서 한 수마다 새 컨테이너까지 생각한 점수를 바로 받습니다. M이 20에서 18로 줄면 1.9점, 17로 줄면 2.9점, 멈추면 0점입니다.
할인율이 1이라서 한 판의 보상을 다 더하면 처음 M에서 최종 M을 빼고 0.1 곱하기 옮긴 횟수를 뺀 값, 즉 우리가 원하는 최종 점수와 정확히 같아집니다.
-->

---

# 모델 구성 ③ 패널티: 헛수고와 끝없는 이동을 막기

<div class="grid grid-cols-3 gap-5 mt-2">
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

<div class="card soft mt-6"><p><b>0.1로 정한 이유</b> · 오배치 1개의 가치(1점)보다 훨씬 작게 → "줄일 수 있으면 옮기고, 못 줄이면 멈춰라"를 배우게 하는 크기</p></div>

<!--
패널티는 세 가지입니다. 첫째, 옮길 때마다 0.1을 뺍니다. 크레인을 움직이는 비용이고 쓸데없는 이동을 줄이기 위해서입니다. 오배치를 1개 줄이면 0.9 이득이지만 못 줄이면 매번 손해가 됩니다. 둘째, 오배치를 오히려 늘리면 늘어난 만큼 빼고 이동 비용까지 더해서 −1.1처럼 큰 패널티를 받습니다. 셋째, 학습 초반 AI는 멈출 줄 몰라 끝없이 옮기기 때문에 처음 컨테이너 수의 3배에 닿으면 강제로 판을 끝냅니다.
0.1은 오배치 1개의 가치보다 훨씬 작게 잡아서, 줄일 수 있으면 옮기고 못 줄이면 멈추도록 배우게 했습니다.
-->

---

# 모델 구성 ④ 행동 마스크: 둘 수 없는 행동 가리기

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
  <div class="card soft"><h3>효과</h3><p>반칙 수를 시도하며 버리는 연습이 없어서 <b>더 빨리, 안정적으로</b> 배워요</p></div>
  <div class="card soft"><h3>멈추기는?</h3><p>언제나 가능 (가리지 않음)</p></div>
</div>
</div>

<!--
행동 마스크는 매 순간 둘 수 없는 행동을 가리는 규칙입니다. 빈 줄에서 꺼내기, 꽉 찬 줄에 놓기, 같은 줄로 옮기기, 방금 놓은 컨테이너를 바로 다시 들기, 새 컨테이너 쌓기, 그리고 없는 줄 사용, 이렇게 여섯 가지입니다. 매 순간 이 규칙으로 가능한 행동만 표시하고 나머지는 고를 확률을 0으로 만듭니다. 그래서 반칙 수를 시도하며 버리는 연습 없이 더 빨리, 안정적으로 배웁니다. 멈추기는 언제나 가능합니다.
-->

---
layout: center
class: text-center
---

<div class="muted text-sm font-bold">6 · 시뮬레이션 구성</div>
<div class="text-4xl font-extrabold mt-3">AI가 연습할 문제는 어떻게 만들었나</div>

---

# 시뮬 구성 ① 연습 문제를 만드는 두 가지 방식

<div class="grid grid-cols-2 gap-4">
  <div class="card"><div class="text-xl font-bold muted mb-1">무작위형</div><h3>컨테이너 하나하나의 번호와 자리를 무작위로</h3><ul><li>주사위를 72번 던지면 늘 1~10이 고르게 나오듯</li><li>늘 '평범한' 야드만 나와요 (번호 평균 늘 5.5 근처)</li><li>→ '전부 무작위면 얼마나 부족한가' 확인용</li></ul></div>
  <div class="card"><div class="text-xl font-bold k-teal mb-1">상황형</div><h3>야드의 '성격'을 먼저 고르고, 그대로 만들기</h3><ul><li>반 학생 키도 '농구부 반 / 유치원 반'을 먼저 정하면 다양해지듯</li><li>극단적인 야드까지 골고루 나와요</li><li>→ 다양한 상황을 고르게 연습시키려고</li></ul></div>
</div>

<div class="card mt-5">
  <h3>모든 문제에 공통</h3>
  <div class="grid grid-cols-4 gap-3 mt-2 text-sm">
    <div><b class="text-lg k-blue">줄 10개 × 6층</b><p>야드 크기</p></div>
    <div><b class="text-lg k-blue">다 쌓으면 80%</b><p>예: 기존 36 + 새 12 = 48개</p></div>
    <div><b class="text-lg k-blue">번호 1~10</b><p>작을수록 먼저 나감</p></div>
    <div><b class="text-lg k-blue">같은 번호 → 같은 문제</b><p>언제든 똑같이 다시 만듦</p></div>
  </div>
  <p class="muted text-sm mt-3">처음에는 줄 10·20·40을 한 모델로 연습했다가, 줄 10개 문제에 집중하도록 좁혔어요.</p>
</div>

<!--
AI가 연습할 문제는 직접 만드는 기계로 만들었습니다. 두 가지 방식입니다. 무작위형은 컨테이너 하나하나의 번호와 자리를 무작위로 정합니다. 그런데 주사위를 72번 던지면 늘 1부터 10까지 고르게 나오듯, 늘 평범한 야드만 나옵니다. 그래서 반 학생 키를 만들 때 농구부 반이나 유치원 반처럼 반의 성격을 먼저 정하면 다양해지듯, 야드의 성격을 먼저 고르고 그대로 만드는 상황형을 만들었습니다.
모든 문제는 줄 10개, 6층이고, 다 쌓으면 80%가 찹니다. 처음에는 줄 10, 20, 40을 한 모델로 연습했다가 줄 10개 문제에 집중하도록 좁혔습니다.
-->

---

# 시뮬 구성 ② 상황형: 야드의 성격 6가지

<div class="grid grid-cols-[1.6fr_1fr] gap-5">
<div>

| 대상 | 성격 | 고르는 경우 |
|---|---|---|
| 지금 있는 컨테이너 | 쌓인 모양 | 높이 고름 / 들쭉날쭉 / 들쭉날쭉 + 빈 줄 |
| | 정렬 정도 | 잘 정렬 / 뒤죽박죽 / 거꾸로 |
| | 번호 분포 | 급한 것 많음 / 느긋한 것 많음 / 고름 / 가운데 / 양 끝 |
| 기존 : 새 비율 | 얼마나 차 있나 | 75 : 25 / 25 : 75 |
| 새로 올 컨테이너 | 도착 순서 | 늦게 나갈 것부터 / 무작위 / 일찍 나갈 것부터 |
| | 번호 분포 | (위와 같은 5가지) |

<p class="muted text-sm mt-2">3 × 3 × 5 × 2 × 3 × 5 = <b>1,350가지 상황</b></p>
</div>
<div class="flex flex-col gap-3">
  <div class="card orange"><h3 class="k-orange">처음 보는 상황 시험</h3><p>1,350가지 중 10%는 연습에서 일부러 빼고 시험에만 내요</p></div>
  <div class="card">
    <h3>문제 구성</h3>
    <table class="text-sm">
      <tbody>
        <tr><td><b>연습</b></td><td>매 판 새로 만듦 (같은 문제 외우기 방지)</td></tr>
        <tr><td><b>모의고사</b></td><td>무작위형 100 + 상황형 100</td></tr>
        <tr><td><b>시험</b></td><td>무작위형 1,000 + 상황형 6,750</td></tr>
      </tbody>
    </table>
  </div>
</div>
</div>

<!--
상황형은 야드의 성격 여섯 가지를 조합합니다. 지금 있는 컨테이너는 쌓인 모양, 정렬 정도, 번호 분포를 고르고, 기존과 새 컨테이너의 비율을 고르고, 새로 올 컨테이너는 도착 순서와 번호 분포를 고릅니다. 조합하면 1,350가지 상황이 나옵니다.
이 중 10%는 연습에서 일부러 빼고 시험에만 내서, 처음 보는 상황도 잘 푸는지 확인합니다. 연습 문제는 같은 문제를 외우지 않도록 매 판 새로 만들고, 모의고사는 각 100문제, 시험은 무작위형 1,000문제와 상황형 6,750문제입니다.
-->

---
class: dark-bg
---

# 환경과 연습 문제 준비 완료

<div class="grid grid-cols-3 gap-4 mt-6">
  <div class="card" style="background:#243247;border:2px solid var(--blue)"><div class="font-bold text-lg k-blue">강화학습 구성</div><p style="color:#cadce8">에이전트·환경·상태·행동, 보상·패널티·행동 마스크</p></div>
  <div class="card" style="background:#243247;border:2px solid var(--teal)"><div class="font-bold text-lg k-teal">연습 문제</div><p style="color:#cadce8">무작위형 + 상황형 1,350가지, 매 판 새 문제</p></div>
  <div class="card" style="background:#243247;border:2px solid var(--orange)"><div class="font-bold text-lg k-orange">학습 방법</div><p style="color:#cadce8">MaskablePPO</p></div>
</div>
<p class="mt-10 text-2xl font-bold k-amber">이어서 석현: 이 환경에서 학습 시작 → 결과와 한계</p>

<!--
정리하면, 강화학습 구성과 연습 문제, 그리고 학습 방법인 MaskablePPO까지 준비했습니다. 이 환경에서 실제로 학습을 어떻게 했고 어떤 결과가 나왔는지는 석현이 이어서 발표하겠습니다.
-->

---

# 부록 ① 질문 대비: 강화학습 세부 설정

| 항목 | 설정 | 이유 |
|---|---|---|
| 행동 번호 | 옮기기 K(K−1) + 쌓기 K + 멈추기 1 = K² + 1 (줄 10개면 101) | 모든 경우를 정해진 번호로 |
| 반칙 가리기 6가지 | 빈 줄에서 꺼내기, 꽉 찬 줄에 놓기, 같은 줄, 가상 줄 사용, 쌓기 행동, 방금 놓은 줄에서 바로 꺼내기 | 헛수고 방지 (가상 줄은 10·20·40을 한 모델로 할 때만 쓰던 규칙) |
| 보는 것 | 야드 60 + 실제 줄 표시 10 + 들어올 목록 36 + 줄별 요약 30 + 방금 놓은 줄 10 + 남은 이동 1 = 147 | 0~1로 맞춰 이어 붙임 |
| 점수 | 한 수마다 M(이동 전) − M(이동 후) − 0.1, 멈추면 0 | M = 지금 멈추고 새 컨테이너를 쌓았을 때의 잘못 쌓임 |
| 판 종료 | 멈추기 또는 이동이 처음 컨테이너 수 × 3에 닿을 때 | 끝없이 옮기기 방지 |
| 할인 γ | 1 | 점수 합 = 최종 점수 |

---

# 부록 ② 질문 대비: 연습 문제 세부

<div class="grid grid-cols-2 gap-5 text-sm">
<div>

| 번호 분포 | 모양 | 평균 번호 |
|---|---|:---:|
| 급한 것 많음 | 1~3에 몰림 | 약 3.0 |
| 느긋한 것 많음 | 8~10에 몰림 | 약 8.0 |
| 고름 | 1~10 고르게 | 약 5.5 |
| 가운데 | 4~7에 몰림 | 약 5.5 |
| 양 끝 | 1 근처와 10 근처 | 약 5.5 |

<p class="muted mt-1">Beta 분포로 뽑음 (예: 급한 것 많음 = Beta(1, 3))</p>
</div>
<div class="flex flex-col gap-3">
  <div class="card"><h3>정렬에 '흔들림'을 섞어요</h3><p>잘 정렬·거꾸로도 번호표에 작은 흔들림(σ 0~3)을 더해 줄 세움 → '거의 정렬'부터 '꽤 섞임'까지. 실제 정렬 정도는 τ(−1~+1)로 기록</p></div>
  <div class="card"><h3>빈 줄 개수</h3><p>1개 ~ 줄 수의 30% (기존을 다 담을 수 있는 만큼만)</p></div>
  <div class="card"><h3>기존·새 관계 꼬리표</h3><p>새 번호 평균 − 기존 평균 ≥ 1이면 S1 (새 것이 늦게 나감 → 빈 자리 필요), ≤ −1이면 S2 (위에 올리면 됨), 나머지 mixed</p></div>
</div>
</div>

---

# 부록 ③ 질문 대비: MaskablePPO 설정값

| 항목 | 값 | 쉽게 말하면 |
|---|---|---|
| 학습 도구 | MaskablePPO (sb3-contrib 공개 라이브러리) | 반칙 수를 가리는 기능이 있는 PPO |
| 나중 점수 할인 (γ) | 1.0 | 기본값에서 바꾼 유일한 값 |
| 학습률 | 0.0003 | 한 번에 고치는 정도 (기본값) |
| 한 번에 모으는 경험 | 2,048수 → 64개씩 나눠 10번 반복 학습 | 기본값 |
| 한 번에 바뀌는 양 제한 (clip) | 0.2 | 확률을 한 번에 20% 넘게 못 바꿈 (기본값) |
| 신경망 | 입력 → 64 → 64 → 출력 | 기본 크기 |

<p class="muted text-sm mt-4">처음 학습(PPO 단독)의 설정이에요. 최종 모델의 학습 설정은 석현 파트에서 다뤄요.</p>

---

# 부록 ④ (석현 파트용) 우리 최종 모델 = (빔 + IL) + PPO

<div class="flex items-center gap-3 mt-6">
  <div class="card flex-1" style="min-height:180px;border:2px solid var(--amber)"><div class="text-2xl font-extrabold k-amber">빔 탐색</div><div class="font-bold mt-2">모범 답안 만들기</div><p class="mt-1">꼼꼼한 계산법이 연습 문제 2만 개를 풀어 '모범 풀이'를 남겨요</p></div>
  <div class="text-3xl font-bold muted">+</div>
  <div class="card flex-1" style="min-height:180px;border:2px solid var(--orange)"><div class="text-2xl font-extrabold k-orange">IL</div><div class="font-bold mt-2">모범 답안 따라 하기</div><p class="mt-1">매 순간 '이 상황엔 이 수'를 따라 배워요</p></div>
  <div class="text-3xl font-bold muted">+</div>
  <div class="card flex-1" style="min-height:180px;border:2px solid var(--teal)"><div class="text-2xl font-extrabold k-teal">PPO</div><div class="font-bold mt-2">스스로 연습하기</div><p class="mt-1">직접 풀고 점수를 보며 고쳐 나가요</p></div>
  <div class="text-2xl font-bold muted">→</div>
  <div class="card text-center text-white text-xl font-bold" style="background:var(--orange);padding:2rem 1.2rem">우리 모델<br/>IL + PPO</div>
</div>
<p class="muted text-sm mt-4">팀 요청 그림. 석현 파트 마지막에 쓰도록 옮겨 두었어요.</p>
