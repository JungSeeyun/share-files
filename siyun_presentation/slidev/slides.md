---
theme: default
title: 컨테이너 야드, 미리 정리하기 — 파트 1 (시윤)
info: 문제 정의부터 PPO 적용까지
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
  <p class="text-base" style="color:#cadce8">파트 1 · 문제 정의부터 PPO 적용까지 &nbsp;|&nbsp; 발표: 시윤</p>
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
안녕하세요, 파트 1을 맡은 시윤입니다. 저희 주제는 항구 컨테이너 야드를 '미리 정리하는' 문제입니다. 특히 앞으로 들어올 컨테이너와 크레인이 옮기는 횟수까지 함께 생각하도록 강화학습으로 풀었습니다. 저는 문제를 어떻게 정의했는지부터, 학습 방법으로 PPO를 고르고 적용한 결과까지 말씀드리고, 이어서 석현이 최종 모델을 설명하겠습니다.
-->

---

# 오늘 이야기할 순서

<div class="grid grid-cols-6 gap-3 mt-10">
  <div class="card"><span class="num">1</span><h3 class="mt-3">문제 상황</h3><p class="muted">야드와 잘못 쌓인 컨테이너</p></div>
  <div class="card"><span class="num">2</span><h3 class="mt-3">기존 연구와 우리의 시도</h3><p class="muted">무엇이 달랐나</p></div>
  <div class="card"><span class="num">3</span><h3 class="mt-3">문제를 게임으로</h3><p class="muted">크레인이 하는 일</p></div>
  <div class="card"><span class="num">4</span><h3 class="mt-3">시뮬레이션</h3><p class="muted">연습·학습·평가</p></div>
  <div class="card"><span class="num">5</span><h3 class="mt-3">PPO 결과와 시행착오</h3><p class="muted">PPO 혼자 배우기</p></div>
  <div class="card navy"><span class="num teal">6</span><h3 class="mt-3">최종 모델로</h3><p style="color:#cadce8">(빔 + IL) + PPO</p></div>
</div>
<div class="grid grid-cols-6 gap-3 mt-3 text-center font-bold text-sm">
  <div class="col-span-5 k-orange" style="border-top:2px solid var(--orange);padding-top:6px">시윤</div>
  <div class="k-teal" style="border-top:2px solid var(--teal);padding-top:6px">석현</div>
</div>
<p class="mt-8 k-slate">1~5는 제가, 6의 최종 모델과 결과는 석현이 이어서 발표합니다.</p>

<!--
오늘 순서입니다. 먼저 어떤 문제인지, 기존 연구와 무엇이 다른지 말씀드리고, 이 문제를 강화학습이 풀 수 있는 '게임'으로 어떻게 바꿨는지, 시뮬레이션을 어떻게 만들었는지 설명하겠습니다. 다음으로 PPO를 적용한 결과와 시행착오를 보여 드리고, 최종 모델부터는 석현이 이어서 발표합니다.
-->

---

# 컨테이너 야드는 이렇게 생겼어요

<div class="grid grid-cols-2 gap-10 mt-2">
<div>
  <div class="legend mb-6"><span><i style="background:var(--orange)"></i>제자리</span><span><i style="background:var(--red)"></i>잘못 쌓인 컨테이너</span></div>
  <div class="yard mt-4">
    <div class="stack"><div class="box">9</div><div class="box">6</div><div class="box">2</div></div>
    <div class="stack"><div class="box">3</div><div class="box bad">8</div></div>
    <div class="stack"><div class="box">7</div><div class="box">5</div><div class="box">4</div><div class="box">1</div></div>
    <div class="stack"></div>
    <div class="stack"><div class="box">6</div><div class="box">2</div><div class="box bad">5</div></div>
  </div>
  <div class="yard-labels"><span>1줄</span><span>2줄</span><span>3줄</span><span>4줄</span><span>5줄</span></div>
  <p class="muted text-sm mt-4">실제 문제는 줄 10개 × 최대 6층 (그림은 일부)</p>
</div>
<div class="flex flex-col gap-6">
  <div class="flex gap-3"><span class="num">1</span><div><div class="font-bold text-lg">컨테이너마다 '나가는 순서' 번호가 있어요</div><p class="k-slate">1번이 가장 먼저, 10번이 가장 늦게 나가요</p></div></div>
  <div class="flex gap-3"><span class="num">2</span><div><div class="font-bold text-lg">크레인은 맨 위에서만 꺼낼 수 있어요</div><p class="k-slate">아래 것을 꺼내려면 위의 것을 먼저 치워야 해요</p></div></div>
  <div class="flex gap-3"><span class="num red">3</span><div><div class="font-bold text-lg">먼저 나갈 컨테이너 위에 늦게 나갈 게 있으면 = 잘못 쌓임</div><p class="k-slate">2줄: 3번 위에 8번 → 3번을 꺼내려면 8번을 치워야 해요</p></div></div>
</div>
</div>

<!--
야드에는 컨테이너가 줄마다 층층이 쌓여 있습니다. 실제 문제는 줄 10개, 줄마다 최대 6층입니다. 컨테이너마다 '나가는 순서' 번호가 있고 1번이 가장 먼저 나갑니다. 크레인은 맨 위에서만 꺼낼 수 있어서, 먼저 나갈 컨테이너 위에 늦게 나갈 컨테이너가 있으면 위의 것을 먼저 치워야 합니다. 이런 컨테이너를 '잘못 쌓인 컨테이너'라고 부르겠습니다. 좋은 줄은 아래로 갈수록 번호가 큰 모양입니다.
-->

---

# 새 컨테이너가 계속 들어와요

<div class="grid grid-cols-2 gap-10">
<div>
  <div class="font-bold k-teal text-sm mb-2">들어올 컨테이너 (도착 순서대로, 미리 알고 있음)</div>
  <div class="queue"><div class="box new">8</div><div class="box new">2</div><div class="box new">9</div><div class="box new">5</div><div class="box new">1</div><div class="box new">7</div><span class="k-teal font-bold">…</span></div>
  <div class="k-teal text-2xl ml-36 my-1">⇣</div>
  <div class="yard">
    <div class="stack"><div class="box">9</div><div class="box">6</div><div class="box">2</div></div>
    <div class="stack"><div class="box">3</div><div class="box bad">8</div></div>
    <div class="stack"><div class="box">7</div><div class="box">5</div><div class="box">4</div><div class="box">1</div></div>
    <div class="stack"></div>
    <div class="stack"><div class="box">6</div><div class="box">2</div><div class="box bad">5</div></div>
  </div>
</div>
<div class="flex flex-col gap-5">
  <div class="card">
    <h3>새 컨테이너는 정해진 규칙이 자동으로 쌓아요</h3>
    <ul>
      <li>위에 올려도 잘못 쌓이지 않는 줄이 있으면 → 그중 가장 알맞은 줄</li>
      <li>그런 줄이 없으면 → 가장 덜 손해 보는 줄</li>
      <li>다 쌓으면 전체 칸의 80%가 차요 (기존 36 + 새 12개)</li>
    </ul>
  </div>
  <div class="card orange"><p class="text-lg" style="color:var(--navy)"><b class="k-orange">핵심</b> &nbsp;지금 야드를 어떻게 정리해 두느냐에 따라 새 컨테이너가 잘 쌓일지가 결정돼요.</p></div>
</div>
</div>

<!--
여기에 새 컨테이너가 계속 들어옵니다. 번호와 도착 순서는 미리 안다고 가정했습니다. 새 컨테이너는 정해진 규칙이 자동으로 쌓는데, 위에 올려도 잘못 쌓이지 않는 줄이 있으면 그중 가장 알맞은 줄에, 없으면 가장 덜 손해 보는 줄에 놓습니다. 그래서 새 컨테이너가 오기 전에 야드를 어떻게 정리해 두느냐가 결과를 좌우합니다.
-->

---

# 우리가 풀 문제

<div class="card navy text-xl font-bold leading-relaxed py-5 px-7">
새 컨테이너가 들어오기 전에, 크레인으로 몇 번 옮겨 두어서<br/>
최종적으로 잘못 쌓인 컨테이너를 최소로 만들자 — 단, 옮길 때마다 비용이 들어요
</div>

<div class="flex items-center gap-4 mt-8 text-2xl font-bold">
  <span>점수 =</span>
  <div class="card orange k-orange text-lg font-bold">줄인 '잘못 쌓임' 개수</div>
  <span>−</span>
  <div class="card teal k-teal text-lg font-bold">0.1 × 옮긴 횟수</div>
</div>

<div class="grid grid-cols-3 gap-5 mt-8">
  <div class="card col-span-2"><h3 class="muted">예시</h3><p class="text-lg" style="color:var(--navy)">그냥 두면 10개가 잘못 쌓임 → 5번 옮겨서 2개로 줄임<br/>점수 = (10 − 2) − 0.1 × 5 = <b>7.5</b></p></div>
  <div class="card orange"><h3 class="k-orange">왜 0.1인가요?</h3><p>1개 줄이는 가치(1점)보다 훨씬 작게 → 줄일 수 있으면 옮기고, 헛이동은 손해</p></div>
</div>

<!--
저희가 푼 문제를 한 문장으로 하면, 새 컨테이너가 들어오기 전에 크레인으로 몇 번 옮겨 두어서 최종적으로 잘못 쌓인 컨테이너를 최소로 만드는 것입니다. 단, 옮길 때마다 비용이 듭니다. 점수는 줄인 개수에서 0.1 곱하기 옮긴 횟수를 뺍니다. 예를 들어 10개가 5번 옮겨서 2개가 되면 7.5점입니다. 0.1은 1개를 줄이는 가치보다 훨씬 작게 잡아서, 줄일 수 있으면 옮기되 쓸데없는 이동은 손해가 되도록 했습니다.
-->

---

# 기존 연구와 우리의 시도

<div class="grid grid-cols-[1fr_auto_1fr] gap-5 items-center">
<div class="flex flex-col gap-3">
  <div class="font-bold muted text-lg">기존 연구</div>
  <div class="card"><h3>꺼낼 때 다시 쌓기 · 미리 정리하기</h3><p>지금 있는 컨테이너만 봐요 → 새로 들어올 컨테이너는 고려하지 않아요</p></div>
  <div class="card"><h3>새 컨테이너 자리 정하기</h3><p>새 컨테이너를 어디에 놓을지만 정해요 → 이미 있는 컨테이너는 옮기지 않아요</p></div>
  <div class="card"><h3>공통점</h3><p>'완벽한 정리'나 '최소 이동' 하나만 목표 → 정리 효과와 옮기는 비용 사이의 손익은 따지지 않아요</p></div>
</div>
<div class="arrow k-orange">→</div>
<div class="flex flex-col gap-3">
  <div class="font-bold k-orange text-lg">우리의 시도</div>
  <div class="card orange flex flex-col gap-5 py-6">
    <div class="flex gap-3"><span class="num">✓</span><div><b>새로 들어올 컨테이너까지</b><p>지금 정리가 새 컨테이너 쌓임에 미칠 영향까지 점수에 넣음</p></div></div>
    <div class="flex gap-3"><span class="num">✓</span><div><b>옮기는 횟수까지</b><p>정리 효과와 이동 비용을 한 점수로 함께 따짐</p></div></div>
    <div class="flex gap-3"><span class="num">✓</span><div><b>강화학습으로</b><p>정답 풀이 없이, 점수만 보고 스스로 정리법을 배움</p></div></div>
  </div>
</div>
</div>

<!--
기존 연구를 보면, 꺼낼 때 다시 쌓거나 미리 정리하는 연구는 지금 있는 컨테이너만 보고 앞으로 들어올 컨테이너는 고려하지 않습니다. 새 컨테이너 자리를 정하는 연구는 이미 있는 컨테이너를 옮기지 않습니다. 또 대부분 '완벽한 정리'나 '최소 이동' 하나만 목표로 해서 손익을 함께 따지지 않습니다. 저희는 새 컨테이너와 옮기는 횟수를 한 점수 안에 함께 넣고 강화학습으로 풀었습니다.
-->

---

# 왜 강화학습으로 풀었나요?

<div class="grid grid-cols-3 gap-5">
  <div class="card py-6"><div class="big k-orange">90가지</div><h3 class="mt-4">한 번에 둘 수 있는 수 (최대)</h3><p>10번만 옮겨도 경우의 수가 약 10의 19제곱 → 정답 풀이를 직접 구하기가 매우 어려워요</p></div>
  <div class="card py-6"><div class="big k-teal">정답 없이</div><h3 class="mt-4">점수만 보고 스스로 배워요</h3><p>점수 규칙만 정하면 새 컨테이너·옮기는 비용 같은 조건이 그대로 반영돼요</p></div>
  <div class="card py-6"><div class="big k-slate">1초 미만</div><h3 class="mt-4">한 번 배우고 나면</h3><p>새 문제를 오래 계산하지 않고 바로 풀어요 (꼼꼼한 계산법은 문제당 수 초 이상)</p></div>
</div>
<div class="card navy mt-6 font-bold text-lg">→ 정답 없이 점수로 배우고, 배운 뒤엔 빠르게 푸는 강화학습이 이 문제에 맞다고 판단했어요</div>

<!--
첫째, 한 번에 둘 수 있는 수가 최대 90가지라 10번만 옮겨도 경우의 수가 10의 19제곱 정도로 폭발해서 정답 풀이를 직접 구하기 어렵습니다. 둘째, 강화학습은 정답 없이 점수만 보고 배우므로 점수 규칙만 잘 정하면 새 컨테이너나 이동 비용 같은 조건이 그대로 반영됩니다. 셋째, 한 번 배우면 새 문제를 1초도 안 걸려 풉니다.
-->

---

# 문제를 '게임'으로 바꾸기

<div class="grid grid-cols-2 gap-4">
  <div class="card"><div class="flex items-center gap-3 mb-2"><span class="num">1</span><h3 class="m-0">플레이어</h3></div><p style="color:var(--navy)"><b>크레인 (= AI)</b></p><p>야드를 보고 한 번에 컨테이너 하나를 옮길지, 멈출지 정해요. 한 판 = 문제 하나 (줄 10개 × 최대 6층)</p></div>
  <div class="card"><div class="flex items-center gap-3 mb-2"><span class="num teal">2</span><h3 class="m-0">보는 것</h3></div><ul><li>줄마다, 층마다 놓인 컨테이너 번호</li><li>들어올 컨테이너 목록 (도착 순서)</li><li>방금 컨테이너를 놓은 줄</li><li>남은 이동 기회</li></ul></div>
  <div class="card"><div class="flex items-center gap-3 mb-2"><span class="num slate">3</span><h3 class="m-0">할 수 있는 것</h3></div><ul><li>옮기기: 한 줄 맨 위 → 다른 줄 맨 위 (10 × 9 = 90가지)</li><li>멈추기: 새 컨테이너가 자동 규칙으로 쌓이고 판 끝</li><li>새 컨테이너 쌓기는 자동 규칙이 담당</li></ul></div>
  <div class="card"><div class="flex items-center gap-3 mb-2"><span class="num red">4</span><h3 class="m-0">반칙은 아예 못 고르게 가려요</h3></div><ul><li>빈 줄에서 꺼내기</li><li>6층까지 꽉 찬 줄에 놓기</li><li>방금 놓은 컨테이너를 바로 다시 들기</li><li>최대 이동 = 처음 컨테이너 수 × 3</li></ul></div>
</div>

<!--
이 문제를 강화학습이 배울 수 있는 게임으로 바꿨습니다. 플레이어는 크레인, 즉 AI입니다. AI는 층마다 놓인 번호, 들어올 컨테이너 목록, 방금 놓은 줄, 남은 이동 기회를 봅니다. 할 수 있는 일은 옮기기 90가지와 멈추기입니다. 멈추면 새 컨테이너가 자동 규칙으로 쌓이고 판이 끝납니다. 반칙은 아예 고를 수 없게 가려서 헛수고 없이 빨리 배우게 했고, 끝없이 옮기지 않도록 최대 이동 횟수도 정했습니다.
-->

---

# 한 수마다 점수를 이렇게 줘요

<div class="grid grid-cols-[3fr_2fr] gap-6">
<div>

| 상황 | 이번 수의 점수 |
|---|:---:|
| 옮겼더니 '예상 잘못 쌓임'이 20 → 18개 | <b class="k-green">+1.9</b> (2 − 0.1) |
| 옮겼는데 그대로 20개 | <b class="muted">−0.1</b> |
| 옮겼더니 20 → 21개 (오히려 나빠짐) | <b class="k-red">−1.1</b> |
| 멈추기 | <b>0</b> |

</div>
<div class="card teal"><h3 class="k-teal">'예상 잘못 쌓임'이란?</h3><p>지금 멈추고 새 컨테이너를 자동 규칙대로 다 쌓았을 때 잘못 쌓일 개수예요.</p><p class="mt-3">그래서 한 수 한 수가 새 컨테이너까지 생각한 점수를 받아요.</p></div>
</div>

<div class="card orange mt-6">
<p class="text-lg" style="color:var(--navy)"><b>한 판의 점수를 다 더하면 <span class="k-orange">(처음 예상 − 최종) − 0.1 × 옮긴 횟수</span></b></p>
<p>= 앞에서 정한 '우리가 원하는 점수'와 정확히 같아요. 그래서 AI가 점수를 많이 받으려 할수록 우리 목표에 가까워져요.</p>
</div>

<!--
점수는 한 수마다 바로 줍니다. 기준은 '예상 잘못 쌓임', 즉 지금 멈추고 새 컨테이너를 자동 규칙대로 다 쌓았을 때 잘못 쌓일 개수입니다. 20개에서 18개로 줄면 1.9점, 그대로면 −0.1, 늘면 −1.1, 멈추면 0점입니다. 매 수의 점수를 다 더하면 앞에서 정한 최종 점수와 정확히 같아지도록 설계했습니다.
-->

---

# 시뮬레이션 ① 연습 문제를 만드는 기계

<div class="grid grid-cols-2 gap-4">
  <div class="card"><div class="text-xl font-bold muted mb-1">무작위형</div><h3>컨테이너 하나하나의 번호와 자리를 무작위로</h3><ul><li>주사위를 수십 번 던지면 결과가 늘 비슷하듯</li><li>늘 '평범한' 야드만 나와요</li><li>→ '전부 무작위면 얼마나 부족한가' 확인용</li></ul></div>
  <div class="card"><div class="text-xl font-bold k-teal mb-1">상황형</div><h3>야드의 '성격'을 먼저 고르고, 그대로 만들기</h3><ul><li>지금 있는 것: 쌓인 모양 · 정렬 정도 · 번호 분포</li><li>기존:새 비율, 새 것: 도착 순서 · 번호 분포</li><li>→ 조합하면 1,350가지 상황을 골고루</li></ul></div>
</div>
<div class="grid grid-cols-3 gap-4 mt-8">
  <div><div class="text-3xl font-extrabold k-orange">매 판 새 문제</div><div class="font-bold mt-1">연습 문제</div><p class="muted text-sm">같은 문제를 외우지 않게</p></div>
  <div><div class="text-3xl font-extrabold k-orange">100 + 100</div><div class="font-bold mt-1">모의고사</div><p class="muted text-sm">학습 중 실력 점검용</p></div>
  <div><div class="text-3xl font-extrabold k-orange">1,000 + 6,750</div><div class="font-bold mt-1">시험 (무작위형 + 상황형)</div><p class="muted text-sm">상황형 중 10%는 연습 때 안 보여 준 상황</p></div>
</div>

<!--
연습 문제를 만드는 기계도 직접 만들었습니다. 무작위형은 컨테이너 하나하나를 무작위로 만드는데, 주사위를 수십 번 던지면 결과가 늘 비슷하듯 평범한 야드만 나옵니다. 그래서 야드의 '성격' 여섯 가지를 먼저 고르는 상황형을 만들었고, 조합하면 1,350가지 상황이 나옵니다. 연습 문제는 외우지 않도록 매 판 새로 만들고, 시험은 한 번도 안 본 문제 7,750개로 봤습니다. 상황형 중 10%는 연습 때 일부러 안 보여 줘서 처음 보는 상황도 확인했습니다.
-->

---

# 시뮬레이션 ② 학습 방법으로 PPO를 골랐어요

<div class="grid grid-cols-2 gap-8">
<div class="flex flex-col items-center">
  <div class="flex items-center gap-3 mt-4">
    <div class="card" style="background:var(--orange);color:#fff;font-weight:700;padding:1.2rem 1.4rem">해 보기</div>
    <span class="arrow">→</span>
    <div class="card" style="background:var(--teal);color:#fff;font-weight:700;padding:1.2rem 1.4rem">점수 보기</div>
  </div>
  <div class="arrow my-1">↺</div>
  <div class="card" style="background:var(--slate);color:#fff;font-weight:700;padding:1.2rem 1.4rem">조금씩 고치기</div>
  <p class="k-slate mt-6 text-center">좋았던 수는 더 자주, 나빴던 수는 덜 자주.<br/>단, 한 번에 너무 많이 바꾸지 않아요.</p>
</div>
<div class="flex flex-col gap-4">
  <div class="text-lg font-bold">PPO를 고른 이유</div>
  <div class="flex gap-3"><span class="num">1</span><div><b>'정해진 선택지 중 하나 고르기'에 잘 맞아요</b><p class="k-slate text-sm">우리 문제는 90가지 옮기기 + 멈추기 중 하나를 고르는 문제</p></div></div>
  <div class="flex gap-3"><span class="num">2</span><div><b>반칙 수를 가려 주는 기능이 이미 있어요</b><p class="k-slate text-sm">공개된 'MaskablePPO'를 그대로 쓸 수 있었어요</p></div></div>
  <div class="flex gap-3"><span class="num">3</span><div><b>안정적이고 가장 널리 검증됐어요</b><p class="k-slate text-sm">조금씩 고쳐서 학습이 잘 무너지지 않고, 기본 설정으로도 잘 동작</p></div></div>
  <div class="card teal text-sm"><p>덤: '수 고르는 부분 + 점수 예상하는 부분'이 함께 있어 나중에 모범 답안 따라 하기(IL)와 이어 붙일 수 있었어요</p></div>
</div>
</div>

<!--
PPO는 해 보고, 점수를 보고, 좋았던 수는 더 자주 나빴던 수는 덜 자주 하도록 고치는데, 한 번에 너무 많이 바꾸지 않는 방법입니다. 고른 이유는 세 가지입니다. 정해진 선택지 중 하나를 고르는 문제에 잘 맞고, 반칙 수를 가려 주는 MaskablePPO가 공개돼 있었고, 조금씩 고치기 때문에 안정적이고 가장 널리 검증됐습니다. 덤으로 수를 고르는 부분과 점수를 예상하는 부분이 함께 있어서 나중에 '모범 답안 따라 하기'와 이어 붙일 수 있었습니다.
-->

---

# 시뮬레이션 ③ 학습하고 평가하는 방법

<div class="flex items-stretch gap-2">
  <div class="card flex-1"><div class="text-lg font-bold k-orange">연습</div><p>매 판 새 문제로<br/>500만 수를 둬 봐요</p></div>
  <div class="arrow self-center">→</div>
  <div class="card flex-1"><div class="text-lg font-bold k-orange">모의고사</div><p>5만 수마다<br/>100문제를 풀어 봐요</p></div>
  <div class="arrow self-center">→</div>
  <div class="card flex-1"><div class="text-lg font-bold k-orange">저장</div><p>가장 잘한 순간의<br/>AI를 남겨요</p></div>
  <div class="arrow self-center">→</div>
  <div class="card flex-1"><div class="text-lg font-bold k-orange">시험</div><p>한 번도 안 본<br/>문제로 평가해요</p></div>
</div>

<div class="font-bold text-lg mt-8 mb-3">점수를 재는 두 가지 자 (학습 없이 계산으로 푸는 방법)</div>
<div class="grid grid-cols-2 gap-4">
  <div class="card"><h3>단순 규칙</h3><p>매번 '지금 당장 가장 이득인 한 수'만 골라요. 빠르지만 몇 수 앞은 못 봐요.</p></div>
  <div class="card orange"><h3 class="k-orange">모범 답안 = 빔 탐색 (폭 64)</h3><p>여러 갈래를 64개씩 동시에 따져 보는 꼼꼼한 계산. 문제당 2~3초 걸려요. 이 점수를 100%로 놓고 비교해요.</p></div>
</div>

<!--
매 판 새 문제로 500만 수를 둬 보면서 연습하고, 5만 수마다 모의고사 100문제를 풀게 해서 가장 잘한 순간의 AI를 저장했습니다. 마지막으로 한 번도 안 본 시험 문제로 평가했습니다. 비교할 자는 단순 규칙과, 여러 갈래를 64개씩 동시에 따져 보는 빔 탐색입니다. 빔 탐색은 거의 최선이라 이 점수를 100%로 놓고 비교하겠습니다.
-->

---

# PPO 결과: 단순 규칙 수준까지 올라왔어요

<div class="grid grid-cols-[2fr_1fr] gap-6">
<div>
  <div class="flex justify-between items-center mb-6">
    <span class="muted text-sm">모범 답안 점수 = 100%로 놓은 값</span>
    <div class="legend"><span><i style="background:var(--orange)"></i>무작위형 시험</span><span><i style="background:var(--teal)"></i>상황형 시험</span></div>
  </div>
  <div class="bars">
    <div class="bar-group"><div class="bar-pair"><div class="bar r" style="height:48px"><span>24%</span></div><div class="bar g" style="height:64px"><span>32%</span></div></div></div>
    <div class="bar-group"><div class="bar-pair"><div class="bar r" style="height:58px"><span>29%</span></div><div class="bar g" style="height:80px"><span>40%</span></div></div></div>
    <div class="bar-group"><div class="bar-pair"><div class="bar r" style="height:118px"><span>59%</span></div><div class="bar g" style="height:122px"><span>61%</span></div></div></div>
    <div class="bar-group"><div class="bar-pair"><div class="bar r" style="height:120px"><span>60%</span></div><div class="bar g" style="height:122px"><span>61%</span></div></div></div>
    <div class="bar-group"><div class="bar-pair"><div class="bar r" style="height:200px"><span>100%</span></div><div class="bar g" style="height:200px"><span>100%</span></div></div></div>
  </div>
  <div class="flex gap-[22px] px-[6px]">
    <div class="bar-label w-[92px]">처음 모델<br/>(줄 10·20·40 공용)</div>
    <div class="bar-label w-[92px]">줄 10 전용</div>
    <div class="bar-label w-[92px]">+ 미리보기</div>
    <div class="bar-label w-[92px]">단순 규칙</div>
    <div class="bar-label w-[92px]">모범 답안<br/>(빔 64)</div>
  </div>
</div>
<div class="flex flex-col gap-4">
  <div class="card orange"><div class="big k-orange">약 2배</div><p class="mt-2">처음 모델 → 미리보기 추가<br/>(무작위형 24% → 59%)</p></div>
  <div class="card"><div class="big k-slate">약 60%</div><p class="mt-2">그래도 모범 답안의 60%<br/>= 단순 규칙과 비슷한 수준</p></div>
</div>
</div>

<!--
막대는 모범 답안 점수를 100으로 놓은 값입니다. 처음에는 한 모델이 줄 10·20·40개짜리 야드를 모두 풀게 했는데 24~32%였습니다. 줄 10개 문제에 집중하게 했더니 조금 올랐고, '미리보기'를 넣자 약 2배인 60% 수준까지 올라왔습니다. 하지만 단순 규칙과 비슷한 수준이고 모범 답안에는 한참 못 미쳤습니다. 실제 점수는 무작위형 시험 기준 처음 2.76, 줄 10 전용 3.36, 미리보기 6.70, 단순 규칙 6.86, 모범 답안 11.40입니다.
-->

---

# 시행착오: 무엇이 효과 있었나

<div class="grid grid-cols-[2.2rem_14rem_1fr_12rem] gap-x-3 gap-y-3 items-center text-sm">
  <span></span><b class="muted">시도</b><b class="muted">무엇을 했나</b><b class="muted">결과</b>
  <span class="num red">✕</span><b>더 오래 연습시키기</b><span class="k-slate">100만 수 → 500만 수 (1,000만으로 시작)</span><span class="k-red">300만 수부터 제자리</span>
  <span class="num red">✕</span><b>일부러 이것저것 시도하게 하기</b><span class="k-slate">엉뚱한 수에도 보너스 점수</span><span class="k-red">보너스가 클수록 나빠짐</span>
  <span class="num red">✕</span><b>AI의 뇌 키우기</b><span class="k-slate">신경망 크기 64 → 256</span><span class="k-red">오히려 나빠짐</span>
  <span class="num red">✕</span><b>배우는 속도 조절</b><span class="k-slate">한 번에 고치는 양을 줄이는 설정</span><span class="k-red">너무 소극적이 되어 나빠짐</span>
  <span class="num green">✓</span><b>줄 10개 문제에 집중</b><span class="k-slate">줄 10·20·40 공용 → 줄 10 전용</span><b class="k-green">조금 좋아짐 (+0.6 ~ 0.9점)</b>
  <span class="num green">✓</span><b>미리보기 추가</b><span class="k-slate">90가지 수마다 '두면 잘못 쌓임이 몇 개 바뀌나' 보여 주기</span><b class="k-green">가장 큰 효과 (+2.8 ~ 3.3점)</b>
</div>

<div class="card navy mt-6 font-bold">문제는 연습량·뇌 크기가 아니라 '이 수를 두면 어떻게 될지 못 봐서'였어요 → 미리보기는 최종 모델에도 들어가요</div>

<!--
더 오래 연습시켜도 300만 수부터는 제자리였고, 엉뚱한 수에 보너스를 주거나 AI의 뇌를 키우거나 배우는 속도를 조절하는 것은 오히려 나빠졌습니다. 효과가 있었던 건 줄 10개 문제에 집중한 것, 그리고 무엇보다 '미리보기'였습니다. 90가지 수 각각에 대해 '이 수를 두면 잘못 쌓임 예상이 몇 개 바뀌는지'를 직접 보여 주는 것인데, 이것 하나로 3점 가까이 올랐습니다. 이 미리보기는 최종 모델에도 그대로 들어갑니다.
-->

---

# PPO 혼자서는 한계가 있었어요

<div class="grid grid-cols-2 gap-5">
  <div class="card">
    <h3>왜 혼자서는 어려웠나</h3>
    <p>좋은 정리법은 '처음 몇 수는 손해, 나중에 크게 이득'인 경우가 많아요</p>
    <div class="flex items-center gap-2 my-4">
      <div class="box" style="background:var(--gray);width:70px;height:42px">−0.1</div><span class="arrow">→</span>
      <div class="box" style="background:var(--gray);width:70px;height:42px">−0.1</div><span class="arrow">→</span>
      <div class="box" style="background:var(--green);width:70px;height:42px">+2.9</div>
    </div>
    <p>혼자 시행착오로 배우면 당장 손해인 길을 피하게 돼서, 이런 정리법을 찾기 어려워요</p>
  </div>
  <div class="card teal">
    <h3 class="k-teal">논문에서 찾은 힌트</h3>
    <p class="muted text-sm">비슷한 컨테이너 문제를 푼 논문 (L2BR, 2026)</p>
    <ul class="mt-3">
      <li>모범 답안을 따라 하게 한 AI(IL)가 혼자 배운 강화학습보다 훨씬 잘했어요</li>
      <li>큰 문제는 따라 하기 없이 시작하면 정리를 끝까지 해내지도 못했어요</li>
    </ul>
  </div>
</div>
<div class="card navy mt-6 text-lg font-bold"><span class="k-amber">그래서 → </span>빔 탐색으로 모범 답안을 만들고, 따라 하게 한 뒤(IL), PPO로 다듬자</div>

<!--
좋은 정리법은 처음 몇 수는 손해를 보고 나중에 크게 이득을 보는 경우가 많은데, 혼자 시행착오로 배우면 당장 손해인 길을 피하게 돼서 이런 정리법을 찾기 어렵습니다. 그래서 비슷한 컨테이너 문제를 푼 L2BR 논문에서 힌트를 얻었습니다. 모범 답안을 따라 하게 한 AI가 혼자 배운 강화학습보다 훨씬 잘했고, 큰 문제는 따라 하기 없이 시작하면 정리를 끝내지도 못했습니다. 그래서 빔 탐색으로 모범 답안을 만들고, 따라 하게 한 뒤, PPO로 다듬기로 했습니다.
-->

---
class: dark-bg
---

# 우리 최종 모델 = (빔 + IL) + PPO

<div class="flex items-center gap-3 mt-6">
  <div class="card flex-1" style="background:#243247;border:2px solid var(--amber);min-height:210px"><div class="text-3xl font-extrabold k-amber">빔 탐색</div><div class="font-bold mt-3 text-white">모범 답안 만들기</div><p class="mt-2" style="color:#cadce8">꼼꼼한 계산법이 연습 문제 2만 개(무작위형·상황형 각 1만)를 풀어 '모범 풀이'를 남겨요</p></div>
  <div class="text-3xl font-bold" style="color:#9fb0c4">+</div>
  <div class="card flex-1" style="background:#243247;border:2px solid var(--orange);min-height:210px"><div class="text-3xl font-extrabold k-orange">IL</div><div class="font-bold mt-3 text-white">모범 답안 따라 하기</div><p class="mt-2" style="color:#cadce8">매 순간 '이 상황엔 이 수'를 따라 배워요 (모델 하나당 약 12~13만 장면)</p></div>
  <div class="text-3xl font-bold" style="color:#9fb0c4">+</div>
  <div class="card flex-1" style="background:#243247;border:2px solid var(--teal);min-height:210px"><div class="text-3xl font-extrabold k-teal">PPO</div><div class="font-bold mt-3 text-white">스스로 연습하기</div><p class="mt-2" style="color:#cadce8">직접 풀고 점수를 보며 200만 수 동안 고쳐 나가요</p></div>
  <div class="text-2xl font-bold" style="color:#9fb0c4">→</div>
  <div class="card text-center text-white text-xl font-bold" style="background:var(--orange);padding:2rem 1.2rem">우리 모델<br/>IL + PPO</div>
</div>
<p class="mt-6" style="color:#cadce8">앞에서 본 '미리보기' 정보도 함께 써요</p>
<p class="mt-2 text-lg font-bold k-amber">이어서 석현: 빔 + IL을 어떻게 적용했는지, 최종 결과와 한계</p>

<!--
그래서 완성된 우리 최종 모델은 세 단계입니다. 빔 탐색이 연습 문제 2만 개를 풀어 모범 답안을 만들고, AI가 매 순간 '이 상황엔 이 수'를 따라 배우는 IL을 거친 뒤, PPO로 스스로 연습하며 다듬습니다. 즉 우리 모델은 IL과 PPO를 합친 모델입니다. 앞에서 본 미리보기 정보도 함께 씁니다. 자세한 적용 방법과 최종 결과, 한계는 석현이 이어서 설명하겠습니다.
-->

---

# 부록 ① 질문 대비: 게임 세부 설정

| 항목 | 설정 | 이유 |
|---|---|---|
| 야드 크기 | 줄 10개 × 최대 6층, 다 쌓으면 80% (48개) | 작은 문제부터 제대로 풀기 위해 줄 10개로 집중 |
| 보는 정보 | 층별 번호, 들어올 목록, 줄별 요약(높이·가장 급한 번호·잘못 쌓인 수), 방금 놓은 줄, 남은 이동 비율 + 미리보기 | 판단에 필요한 정보를 0~1로 맞춰 넣음 |
| 할 수 있는 수 | 옮기기 90가지 + 멈추기 (새 컨테이너 쌓기 번호는 있지만 항상 막음) | 새 컨테이너는 자동 규칙이 쌓음 |
| 반칙 가리기 | 빈 줄에서 꺼내기, 꽉 찬 줄에 놓기, 같은 줄로 옮기기, 방금 놓은 것 다시 들기 | 헛수고를 없애 빨리 배우게 |
| 판이 끝나는 때 | 멈추기를 고르거나 이동이 '처음 컨테이너 수 × 3'에 닿을 때 | 끝없이 옮기는 것 방지 |
| 점수 | 한 수마다 (예상 잘못 쌓임 감소) − 0.1, 멈추면 0 | 다 더하면 최종 점수와 같아짐 |

<!--
질문이 들어오면 쓰는 자료입니다. 게임의 세부 설정을 정리했습니다.
-->

---

# 부록 ② 질문 대비: PPO 학습 설정

| 항목 | 값 | 쉽게 말하면 |
|---|---|---|
| 학습 도구 | MaskablePPO (sb3-contrib 공개 라이브러리) | 반칙 수를 가리는 기능이 있는 PPO |
| 나중 점수 할인 (γ) | 1.0 (할인 없음) | 나중에 받는 점수도 똑같이 쳐서, 점수 합 = 최종 점수 |
| 학습 속도 (학습률) | 0.0003 | 한 번에 고치는 정도 (기본값) |
| 한 번에 모으는 경험 | 2,048수 → 64개씩 나눠 10번 반복 학습 | 기본값 |
| 한 번에 바뀌는 양 제한 (clip) | 0.2 | 확률을 한 번에 20% 넘게 못 바꿈 (기본값) |
| 신경망 | 입력 → 64 → 64 → 출력 | 기본 크기 (256으로 키워 봤지만 나빠짐) |
| 학습 길이 · 장치 | 500만 수 · CPU | 신경망이 작아 GPU 이득이 거의 없음 |

<p class="muted text-sm mt-4">γ = 1만 기본값에서 바꾸고 나머지는 기본값을 썼어요 (조건을 고정해야 비교가 공정해서).</p>

<!--
나중 점수를 할인하지 않는 값(감마 1)만 바꾸고 나머지는 라이브러리 기본값을 썼습니다.
-->
