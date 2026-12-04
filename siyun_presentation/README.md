# 발표 자료 (01 문제 인식 ~ 03 환경 세팅)

| 파일 | 내용 |
|---|---|
| `시윤_파트1_발표.pptx` | PowerPoint 버전 (본편 16장 + 질문 대비 부록 2장, 모든 장에 발표 대본이 '슬라이드 노트'로 들어 있음) |
| `slidev/slides.md`, `slidev/style.css` | Slidev 버전 (같은 내용, 대본은 발표자 모드 노트) |
| `slidev/시윤_파트1_slidev.pdf` | Slidev 버전을 PDF로 뽑은 것 (설치 없이 미리 보기) |
| `선택_이유_정리.md` | 모든 선택의 이유, 발표에 넣은 것 / 뺀 것 표시, 쉬운 말 ↔ 원래 용어 표 |
| `build/build_pptx.js` | PowerPoint 파일을 다시 만드는 스크립트 |

## 슬라이드 구성 (Slidev, 2026-12-05 3차 — 한 사람이 발표하는 구성, 부록 없음)

목차: 01 문제 인식 · 02 주제 설정 · 03 환경 세팅 · 04 학습 · 05 결과 · 06 해석·한계 (이 자료는 01~03)

| 쪽 | 제목 | 핵심 |
|---|---|---|
| 1 | 표지 | |
| 2 | 목차 | 6구간 |
| 3 | 01 문제 인식 | 구간 표지 (번호 + 단어 + 목차 띠) |
| 4 · 5 | 컨테이너를 꺼낼 때 / 새 컨테이너가 들어올 때 | 애니메이션 (들어오면 한 번) |
| 6 | 02 주제 설정 | |
| 7 · 8 | 주제 (안 A · 안 B) | A: 기존 연구와 비교 / B: 주제만 — 둘 중 하나만 쓰기 |
| 9 | 왜 강화학습 | 시뮬레이션 관점 4가지 |
| 10 | MaskablePPO | 정의 + 선택 이유 한 줄 |
| 11 | 03 환경 세팅 · 모델 구성 | |
| 12 | 강화학습 구성 | 오각형 5요소 |
| 13~15 | 보상 / 패널티 / 행동 마스크 | 오각형에서 확대해 들어가는 애니메이션 |
| 16 | 03 환경 세팅 · 시뮬레이션 구성 | |
| 17 | 데이터 생성 | 이유 한 줄 + 노드 도식 |
| 18 | 환경 세팅 완료 → 다음 04 학습 | |

부품 (`slidev/components/`): `YardAnim`, `RLPentagon`, `DataTree`, `SectionTitle`

> PowerPoint 버전(`시윤_파트1_발표.pptx`)은 아직 예전 구성. Slidev 확정 후 맞출 예정.

## Slidev 로 발표하기

```bash
cd slidev
npx @slidev/cli slides.md        # 브라우저에서 열림, 발표자 모드: 주소 뒤에 /presenter
npx @slidev/cli export slides.md # PDF 다시 뽑기 (처음 한 번 playwright-chromium 설치 필요)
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
