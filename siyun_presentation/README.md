# 발표 자료 (01 문제 인식 ~ 03 환경 세팅)

| 파일 | 내용 |
|---|---|
| `시윤_파트1_발표.pptx` | PowerPoint 버전 (본편 16장 + 질문 대비 부록 2장, 모든 장에 발표 대본이 '슬라이드 노트'로 들어 있음) |
| `slidev/slides.md`, `slidev/style.css` | Slidev 버전 (같은 내용, 대본은 발표자 모드 노트) |
| **`발표자료.pdf`** | **최종 앞 발표 자료 (Slidev 에서 뽑은 PDF, 15쪽)** |
| **`발표자료_뒤.pdf`** | **뒤 발표 자료 (04 학습 ~ 06 해석·한계, 14쪽). 원본 `slidev/slides_back.md`** |
| **`발표_스크립트.md`** | **앞+뒤 합친 발표 대본 (약 8분 30초, 10분 이내) — 두괄식 · "~습니다" 체, 쪽마다 시간, 두 Slidev 발표자 노트에도 있음** |
| `선택_이유_정리.md` | 모든 설정값 · 방법을 왜 그렇게 했는지 (팀원 3명 브랜치 근거, 근거 종류 표시, 근거 없는 항목 목록) |
| `팀_실험_역사.md` · `팀_실험_지도.png/.pdf` | 팀원별 실험 역사와 한눈에 보는 그림 (원본 `slidev/team_map.md`) |
| `build/build_pptx.js` | PowerPoint 파일을 다시 만드는 스크립트 |

## 슬라이드 구성 (2026-12-05 최종 — 한 사람이 발표, 부록 없음)

목차: 01 문제 인식 · 02 주제 설정 · 03 환경 세팅 · 04 학습 · 05 결과 · 06 해석·한계 (이 자료는 01~03)

| 쪽 | 제목 | 핵심 |
|---|---|---|
| 1 | 표지 | |
| 2 | 목차 | 6구간 |
| 3 | 01 문제 인식 | |
| 4 · 5 | 컨테이너를 꺼낼 때 / 새 컨테이너가 들어올 때 | 장면 정지 그림 + 한 줄 요약 |
| 6 | 02 주제 설정 | |
| 7 | 주제 | 우리가 풀려는 문제 한 문장 |
| 8 | 왜 강화학습 | 결론 한 줄 + 이유 3가지 |
| 9 | MaskablePPO | 정의 + 선택 이유 한 줄 |
| 10 | 03 환경 세팅 · 모델 구성 | |
| 11 | 강화학습 방법 | 순환 그림 (쉬운 말 크게, 강화학습 용어는 작은 회색), 한 판 = 문제 하나 |
| 12 | 점수 규칙 | 줄인 오배치 − 0.1 × 옮긴 횟수, 앞의 9번 장면 = +0.9점, 안전장치 2가지. γ · ×3 · 마스크 6가지는 발표자 노트 '질문 대비' |
| 13 | 03 환경 세팅 · 시뮬레이션 구성 | |
| 14 | 데이터 생성 | 이유 한 줄 + 노드 도식 |
| 15 | 환경 세팅 완료 → 다음 04 학습 | |

부품 (`slidev/components/`): `YardFrame` (야드 한 장면), `RLPentagon`, `DataTree`, `SectionTitle` (`YardAnim` 은 지금 안 씀)

> PowerPoint 버전(`시윤_파트1_발표.pptx`)은 아직 예전 구성.

## Slidev 로 발표하기

```bash
cd slidev
npx @slidev/cli slides.md        # 브라우저에서 열림, 발표자 모드: 주소 뒤에 /presenter
npx @slidev/cli export slides.md --output ../발표자료.pdf --wait 2500  # PDF 다시 뽑기 (처음 한 번 playwright-chromium 설치 필요)
```

글꼴은 Noto Sans KR (인터넷 연결 시 자동), 없으면 맑은 고딕 / Apple SD Gothic Neo 로 보임.

## PowerPoint 파일 다시 만들기 (내용 고친 뒤)

```bash
mkdir -p /tmp/pptx_build && cd /tmp/pptx_build && npm init -y && npm install pptxgenjs@3
cd <이 폴더>/build
NODE_PATH=/tmp/pptx_build/node_modules PPTX_SKILL=<pptx 스킬 폴더> node build_pptx.js
```

PowerPoint 에서 직접 고쳐도 됩니다 (제목은 레이아웃 자리 표시자, 색은 테마 색이라 디자인 → 테마 색에서 한 번에 바뀜).
글꼴은 맑은 고딕 (Windows 기본, Mac PowerPoint 에도 들어 있음).

## 뒤 발표 자료 (`slidev/slides_back.md`, 2026-12-05 초안)

| 쪽 | 제목 | 핵심 |
|---|---|---|
| 1 | 04 학습 | |
| 2 | 처음 결과 | PPO만 3.36 < 단순 규칙 6.86 → 모범 답안을 따라 배우게 |
| 3 | 학습 3단계 | 빔 탐색(모범 답안) → 모방학습(따라 배우기) → PPO 파인튜닝(혼자 다듬기) |
| 4 | ① 빔 탐색 | 폭 2 나무 그림, 폭 16 · 6단계 멈춤, 장단점 |
| 5 | ② 모방학습 | 풀이 → 장면 쪼개기, 무작위형·시나리오형 각 1만 문제 → 합계 247,703장면, 11.20 (선생 빔 16 11.00) |
| 6 | ③ PPO 파인튜닝 | IL 한계 3가지 → PPO 보완, 11.20 → 12.06 |
| 7 | 05 결과 | |
| 8 | 점수 비교 | 무작위형 12.06 / 시나리오형 12.55, 빔 64보다 높음 |
| 9 | 오배치 · 이동 · 시간 | 99.9% · 13.2번 · 0.1초 |
| 10 | 최적값과 비교 | 최고 기록의 99.1% / 97.3%, 빔 1024(63초)보다 비슷하거나 높음 |
| 11 | 06 해석 · 한계 | |
| 12 | 왜 잘 됐나 | 모범 답안 출발 · 점수로 선생 넘음 · 배운 뒤 빠름 |
| 13 | 한계 | 역순 도착 · 줄 10개만 · 새 컨테이너는 규칙 · 최적 확인 일부 |
| 14 | 결론 | |

숫자 출처: 최종 모델 = `experiment/l2br-plus` 의 IL+PPO 2M (기본 풀이, 시드 3개 평균) `experiments/l2br_plus/results/RESULTS.md` · 처음 PPO / 미리보기 = `exp/finT` `experiments/improve_m10` · 최적값 비교 = `optimal-gap` `experiments/optimal_gap/README.md`
PDF 다시 뽑기: `npx @slidev/cli export slides_back.md --output ../발표자료_뒤.pdf --wait 2500`
