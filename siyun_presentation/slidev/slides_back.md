---
theme: default
title: 컨테이너 야드, 미리 정리하기 (뒤)
info: 학습 · 결과 · 해석과 한계
fonts:
  sans: Noto Sans KR
  weights: '400,700,800'
aspectRatio: 16/9
canvasWidth: 980
transition: fade
layout: center
---

<SectionTitle :no="4" title="학습" />

<!--
이제 이 환경에서 모델을 어떻게 학습시켰는지 말씀드리겠습니다.
-->

---

# 처음 결과

<p class="lead"><span class="pick-tag">한 줄로</span><b>PPO만으로 배우게 했더니, 단순 규칙보다도 못했다</b></p>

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
처음에는 앞에서 만든 환경에서 PPO만으로, 즉 강화학습 모델이 혼자 약 500만 수를 두며 배우게 했습니다. 비교 대상은 두 가지입니다. 단순 규칙은 학습 없이 매번 점수가 가장 많이 오르는 한 수를 두고, 오르는 수가 없으면 멈추는 방법입니다. 빔 탐색은 여러 길을 동시에 끝까지 따져 보는 방법으로, 다음 장에서 설명드리겠습니다. 그런데 결과는 3.36점으로, 매번 당장 가장 좋은 한 수만 두는 단순 규칙의 6.86점보다도 낮았습니다.
이유는 한 번에 고를 수 있는 수가 최대 90가지나 돼서, 아무것도 모르는 상태로는 좋은 수를 우연히 찾기 어렵기 때문입니다. 가능한 수마다 "두면 오배치가 몇 개 줄어드나"를 미리 보여 주는 정보를 더했더니 두 배로 올랐지만 그래도 단순 규칙 수준이었습니다.
그래서 잘 푸는 방법의 풀이를 먼저 보여 주고 따라 배우게 하기로 했습니다.
-->

---

# 학습 3단계

<p class="lead"><span class="pick-tag">한 줄로</span><b>모범 답안을 만들고 → 따라 배우고 → 혼자 풀며 다듬는다</b></p>

<div class="steps3">
  <div class="step3">
    <div class="step3-no">①</div>
    <div class="step3-title">빔 탐색</div>
    <div class="step3-sub">모범 답안 만들기</div>
    <p>여러 길을 따져 보는 방법으로 연습 문제를 풀어 <b>좋은 풀이</b>를 모음</p>
    <div class="step3-like">선생님이 푼 풀이</div>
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
그래서 학습을 세 단계로 나눴습니다. 첫째, 빔 탐색이라는 방법으로 연습 문제를 풀어 모범 답안을 만듭니다. 둘째, 모델이 그 모범 답안을 따라 배웁니다. 이것을 모방학습, 이렇게 만든 모델을 모방학습 모델이라고 합니다. 셋째, 이렇게 만든 모방학습 모델이 혼자 문제를 풀고 점수를 보면서 조금씩 다듬습니다. 앞에서 설명한 PPO로 이어서 학습하는 것이고, 이걸 파인튜닝이라고 합니다.
선생님의 풀이를 보고 따라 쓴 다음, 혼자 문제를 풀며 채점받는 공부와 같습니다.
-->

---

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
첫 번째 단계인 빔 탐색은, 매 단계 가장 좋아 보이는 몇 개만 남기면서 끝까지 가 보는 방법입니다.
그림은 폭이 2인 예시입니다. 시작에서 가능한 이동을 모두 해 보고, 지금 멈추면 받을 점수가 높은 두 개만 남깁니다. 남긴 두 개에서 또 이동을 모두 해 보고 다시 두 개만 남깁니다. 이렇게 하다가 최고 기록이 더 이상 깨지지 않으면 멈추고, 최고 기록까지 간 길을 답으로 씁니다.
저희는 매 단계 16개를 남기는 폭 16으로 모범 답안을 만들었습니다. 빔 탐색은 잘 풀지만, 폭 64면 문제 하나에 약 3초가 걸릴 만큼 느립니다.
-->

---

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
      <div class="pb-1"><div class="text-lg font-bold" style="color:var(--slate)">11.00</div><div class="text-xs muted">선생 (빔 16)</div></div>
    </div>
    <p class="mt-1">처음 PPO 모델(3.36)의 3배 이상, <b>선생 수준까지</b> 올라옴</p>
  </div>
</div>
</div>

<!--
두 번째 단계는 모방학습입니다. 같은 상황에서 모범 답안과 같은 수를 고르도록 배우는 것입니다.
빔 탐색이 문제 하나를 푼 풀이를 장면으로 쪼갭니다. 처음 야드에서는 3줄에서 1줄로, 한 번 옮긴 뒤에는 7줄에서 2줄로, 이런 식으로 상황과 정답 수의 짝을 만듭니다. 마지막에 멈추기도 정답으로 넣어서 언제 멈출지도 배웁니다.
연습 문제 1만 개를 이렇게 쪼개면 약 12에서 13만 개 장면이 나옵니다. 무작위형과 시나리오형 모델을 따로 학습해서, 두 모델을 합치면 2만 문제, 약 25만 개 장면입니다. 모방학습 모델에게 장면을 보여 주고, 정답 수를 고를 확률이 커지도록 조금씩 고칩니다.
그 결과 모방학습 모델은 11.20점으로, 처음 PPO 모델의 3배가 넘고, 선생인 빔 16의 11.00점 수준까지 올라왔습니다.
-->

---

# ③ PPO 파인튜닝

<p class="lead"><span class="pick-tag">한 줄로</span><b>따라 배우기만으로는 선생을 넘기 어려워서, 혼자 풀며 점수로 다듬는다</b></p>

<div class="grid grid-cols-[1.3fr_1fr] gap-6 items-start">
<div class="flex flex-col gap-2">
  <div class="vs-row"><div class="vs-l"><b>선생만큼만 잘함</b><small>정답이 선생의 수라서 선생 수준에서 멈춤</small></div><span>→</span><div class="vs-r"><b>선생보다 잘하게 됨</b><small>선생과 상관없이 점수가 오르는 쪽으로 고침</small></div></div>
  <div class="vs-row"><div class="vs-l"><b>선생이 지나간 상황만 연습</b><small>선생과 다른 수를 두면 처음 보는 상황</small></div><span>→</span><div class="vs-r"><b>자기가 만나는 상황에서 연습</b><small>자기가 둔 수 다음 상황에서 직접 연습</small></div></div>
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
    <p class="mt-1">선생(빔 16 · 11.00)도, 빔 64(11.40)도 넘음</p>
  </div>
</div>
</div>

<!--
세 번째 단계는 PPO 파인튜닝입니다. 따라 배우기만으로는 선생을 넘기 어려워서, 혼자 풀며 점수로 다듬었습니다.
따라 배우기에는 세 가지 한계가 있습니다. 정답이 선생의 수라서 선생 수준에서 멈추고, 선생이 지나간 상황만 연습하며, 왜 좋은 수인지는 모릅니다. PPO는 점수가 오르는 쪽으로 고치고, 자기가 실제로 만나는 상황에서 연습하고, 결과를 보고 배우기 때문에 이 한계를 보완합니다.
모방학습 모델에서 출발해 앞에서 정한 점수 규칙 그대로 약 200만 수를 더 연습했고, 배운 것을 망치지 않도록 한 번에 조금씩만 고쳤습니다. 그 결과 11.20점에서 12.06점으로 올라, 선생인 빔 16은 물론 빔 64보다도 높아졌습니다.
-->

---
layout: center
---

<SectionTitle :no="5" title="결과" />

<!--
다음은 결과입니다.
-->

---

# 점수 비교

<p class="lead"><span class="pick-tag">한 줄로</span><b>최종 모델(IL + PPO)이 두 시험 모두 가장 높은 점수</b></p>

<div class="grid grid-cols-2 gap-5">
<div class="card soft">
  <div class="text-sm font-bold mb-3" style="color:var(--navy)">무작위형 시험 <span class="muted font-normal">1,000문제</span></div>
  <ScoreBars :max="13" :label-width="118" :rows="[
    { label: 'IL + PPO (최종)', value: 12.06, kind: 'ours' },
    { label: 'IL', value: 11.20, kind: 'ours' },
    { label: '빔 64', value: 11.40, kind: 'beam' },
    { label: '빔 16 (선생)', value: 11.00, kind: 'beam' },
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
    { label: '빔 16 (선생)', value: 11.48, kind: 'beam' },
    { label: '단순 규칙', value: 7.30, kind: 'base' },
    { label: '처음 PPO 모델', value: 4.76, kind: 'weak' },
  ]" />
</div>
</div>

<p class="note mt-3">모두 학습 때 한 번도 안 본 시험 문제 · 점수 = 줄인 오배치 − 0.1 × 이동 수 · 학습한 모델(처음 PPO · IL · IL + PPO)은 학습을 3번 반복한 평균</p>

<!--
결과입니다. 최종 모델인 IL 더하기 PPO가 두 시험 모두에서 가장 높은 점수를 받았습니다.
무작위형 시험에서는 12.06점으로 빔 64의 11.40점보다 높았고, 시나리오형 시험에서도 12.55점으로 빔 64의 11.97점보다 높았습니다. 처음 PPO 모델과 비교하면 무작위형에서 약 3.6배입니다.
모두 학습 때 한 번도 보지 않은 시험 문제이고, 학습한 모델은 학습을 세 번 반복한 평균입니다.
-->

---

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
점수를 나눠 보면, 최종 모델은 처음에 있던 오배치의 99.9퍼센트를 없앴습니다. 시나리오형에서도 97.8퍼센트로, 빔 64보다 많이 없앴습니다.
이동은 평균 13번 정도로 빔 64보다 한 번쯤 더 옮기지만, 그만큼 오배치를 더 많이 없앴습니다.
그리고 문제 하나를 0.1초에 풉니다. 한 번 배운 뒤에는 여러 길을 따져 보지 않고 바로 답을 내기 때문에, 빔 64보다 약 20에서 30배 빠릅니다.
-->

---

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
그럼 최적값과는 얼마나 차이 날까요. 가능한 풀이를 빠짐없이 따지는 정확해법으로 진짜 최적을 구하려 했지만, 문제 하나에 900초를 줘도 절반 이상은 끝나지 않았습니다. 그래서 모든 방법이 찾은 답 중 가장 좋은 점수를 최고 기록으로 놓고 비교했습니다. 진짜 최적은 이것과 같거나 조금 높습니다.
최종 모델은 문제당 0.1초 만에 최고 기록의 99.1퍼센트를 받았습니다. 빔 탐색은 폭을 1024로 넓혀 63초를 써도 97.7퍼센트였습니다. 시나리오형에서도 97.3퍼센트로 빔 1024와 비슷하거나 높았습니다.
-->

---
layout: center
---

<SectionTitle :no="6" title="해석 · 한계" />

<!--
마지막으로 결과의 해석과 한계입니다.
-->

---

# 왜 잘 됐나

<p class="lead"><span class="pick-tag">한 줄로</span><b>모범 답안으로 좋은 출발을 하고, 점수로 선생을 넘었다</b></p>

<div class="grid grid-cols-3 gap-5 mt-2">
  <div class="why">
    <div class="why-n">1</div>
    <h3>모범 답안으로 출발</h3>
    <p>혼자 해 볼 때는 좋은 수를 찾기 어려웠지만, 풀이를 보고 따라 하니 처음부터 헤매지 않음</p>
    <div class="why-num">3.36 → <b>11.20</b></div>
  </div>
  <div class="why">
    <div class="why-n">2</div>
    <h3>점수로 선생을 넘음</h3>
    <p>따라 하기만 하면 선생 수준에서 멈추지만, PPO가 점수를 직접 보며 더 좋은 수를 찾음</p>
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
왜 잘 됐는지 정리하면 세 가지입니다.
첫째, 모범 답안으로 출발했습니다. 혼자 해 볼 때는 좋은 수를 찾기 어려웠지만, 풀이를 보고 따라 하니 처음부터 헤매지 않았습니다. 3.36점에서 11.20점이 됐습니다.
둘째, 점수로 선생을 넘었습니다. 따라 하기만 하면 선생 수준에서 멈추지만, PPO가 점수를 직접 보며 더 좋은 수를 찾아 12.06점이 됐습니다.
셋째, 배운 뒤에는 빠릅니다. 빔 탐색은 풀 때마다 여러 길을 따져야 하지만, 학습한 모델은 보자마자 바로 수를 둡니다.
-->

---

# 한계

<p class="lead"><span class="pick-tag">한 줄로</span><b>잘 푸는 조건이 정해져 있고, 아직 사람이 정한 부분이 남아 있다</b></p>

<div class="grid grid-cols-2 gap-5 mt-1">
<div class="flex flex-col gap-3">
  <div class="lim"><span class="lim-x">1</span><div><b>먼저 나갈 컨테이너가 먼저 도착하면 약함</b><small>쌓기 어려운 역순 도착 조건에서 멈출 때를 놓침 → 최고 기록의 94.6% (빔 1024는 97.2%)</small></div></div>
  <div class="lim"><span class="lim-x">2</span><div><b>줄 10개 야드에서만 확인</b><small>더 큰 야드(줄 20 · 40개)에서도 잘 되는지는 아직 확인 안 함</small></div></div>
  <div class="lim"><span class="lim-x">3</span><div><b>새 컨테이너는 정해진 규칙이 쌓음</b><small>최종 모델은 미리 정리까지만 하고, 새 컨테이너 놓을 자리는 정하지 않음</small></div></div>
  <div class="lim"><span class="lim-x">4</span><div><b>최적인지 확인된 문제는 일부</b><small>정확해법이 끝난 문제는 무작위형 37% · 시나리오형 49%</small></div></div>
</div>
<div class="card soft">
  <h3>앞으로 할 일</h3>
  <ul class="next-ul">
    <li><b>멈출 때 판단 개선</b> · 역순 도착처럼 어려운 상황의 모범 답안을 더 보여 주기</li>
    <li><b>큰 야드로 넓히기</b> · 줄 수가 달라도 쓸 수 있는 모델</li>
    <li><b>새 컨테이너 자리까지 모델이</b> · 정리와 쌓기를 함께 결정</li>
  </ul>
</div>
</div>

<!--
한계도 있습니다. 첫째, 먼저 나갈 컨테이너가 먼저 도착하는, 쌓기 어려운 조건에서는 멈출 때를 놓쳐 최고 기록의 94.6퍼센트에 그쳤습니다. 이 조건에서는 빔 1024가 97.2퍼센트로 더 좋았습니다. 둘째, 줄 10개짜리 야드에서만 확인했습니다. 셋째, 새 컨테이너를 놓을 자리는 여전히 정해진 규칙이 정합니다. 넷째, 최적인지 확인된 문제는 일부입니다.
앞으로는 멈출 때 판단을 개선하고, 더 큰 야드로 넓히고, 새 컨테이너 자리까지 모델이 정하도록 해 보려 합니다.
-->

---
class: dark-bg
---

# 결론

<div class="concl">새로 들어올 컨테이너까지 생각해서 야드를 미리 정리하는 문제를,<br/><b>모범 답안 따라 배우기 + 강화학습</b>으로 풀었다</div>

<div class="grid grid-cols-3 gap-4 mt-8">
  <div class="card" style="background:#243247;border:2px solid var(--orange)"><div class="text-3xl font-extrabold k-orange">12.06</div><p style="color:#cadce8">무작위형 시험 점수 · 빔 64(11.40)보다 높음</p></div>
  <div class="card" style="background:#243247;border:2px solid var(--blue)"><div class="text-3xl font-extrabold k-blue">99.9%</div><p style="color:#cadce8">오배치를 없앤 비율</p></div>
  <div class="card" style="background:#243247;border:2px solid var(--teal)"><div class="text-3xl font-extrabold k-teal">0.1초</div><p style="color:#cadce8">문제 하나 푸는 시간 · 최고 기록의 99%</p></div>
</div>

<p class="mt-10 text-2xl font-bold k-amber">감사합니다</p>

<!--
정리하겠습니다. 저희는 새로 들어올 컨테이너까지 생각해서 야드를 미리 정리하는 문제를, 모범 답안을 따라 배운 뒤 강화학습으로 다듬는 방법으로 풀었습니다.
최종 모델은 빔 64보다 높은 점수를 받았고, 오배치를 99.9퍼센트 없앴으며, 문제 하나를 0.1초 만에 최고 기록의 99퍼센트 수준으로 풉니다. 감사합니다.
-->
