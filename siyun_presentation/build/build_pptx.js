// 시윤 파트 발표 자료 (PowerPoint) 생성기
// 실행: NODE_PATH=/tmp/pptx_build/node_modules node build_pptx.js
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");

const OUT = path.join(__dirname, "..", "시윤_파트1_발표.pptx");

const THEME = {
  name: "Container Yard",
  headFontFace: "Malgun Gothic",
  bodyFontFace: "Malgun Gothic",
  colors: {
    dk1: "17212F", lt1: "FFFFFF", dk2: "2B3A55", lt2: "EEF2F6",
    accent1: "E8702A", accent2: "2A9D8F", accent3: "D64545", accent4: "F2B134",
    accent5: "6B7A90", accent6: "4C9F70", hlink: "2A9D8F", folHlink: "6B7A90",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.title = "컨테이너 야드 미리 정리하기 — 파트 1 (시윤)";
pres.author = "시윤";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

// ------------------------------------------------------------------ 레이아웃
pres.defineSlideMaster({
  title: "TITLE",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 2.0, w: 7.6, h: 1.9, fontSize: 40, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.7, y: 4.15, w: 7.6, h: 1.7, fontSize: 18, color: "CADCE8", valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontSize: 30, bold: true, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { text: { text: "파트 1 · 시윤", options: { x: 0.6, y: 7.0, w: 3, h: 0.3, fontSize: 10, color: C.accent5, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.accent5, align: "right" },
});
pres.defineSlideMaster({
  title: "DARK",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontSize: 30, bold: true, color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: "9FB0C4", align: "right" },
});

// ------------------------------------------------------------------ 도우미
const T = (slide, text, o) => slide.addText(text, { isTextBox: true, margin: 0, fontSize: 16, color: C.text1, valign: "top", ...o });

const KIND = {
  ok: { fill: C.accent1, text: C.background1 },
  bad: { fill: C.accent3, text: C.background1 },
  new: { fill: C.accent2, text: C.background1 },
  muted: { fill: C.background2, text: C.text2 },
};
function box(slide, x, y, w, h, num, kind = "ok", fontSize = 16) {
  const k = KIND[kind];
  slide.addText(String(num), {
    shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, x, y, w, h,
    fill: { color: k.fill }, line: { color: "FFFFFF", width: 1.5 },
    fontSize, bold: true, color: k.text, align: "center", valign: "middle", margin: 0, isTextBox: true,
  });
}
// 야드 그리기: cols = [[바닥..꼭대기], ...], bad = Set("열-층")
function yard(slide, x0, ground, cols, bad, o = {}) {
  const bw = o.bw || 0.85, bh = o.bh || 0.5, gap = o.gap || 0.2, fs = o.fs || 16;
  cols.forEach((col, i) => {
    const x = x0 + i * (bw + gap);
    col.forEach((n, j) => box(slide, x, ground - (j + 1) * bh, bw, bh, n, bad.has(`${i}-${j}`) ? "bad" : "ok", fs));
    if (o.labels !== false) T(slide, `${i + 1}줄`, { x, y: ground + 0.08, w: bw, h: 0.3, fontSize: 12, color: C.accent5, align: "center" });
  });
  const width = cols.length * (bw + gap) - gap;
  slide.addShape(pres.shapes.LINE, { x: x0 - 0.15, y: ground, w: width + 0.3, h: 0, line: { color: HEX.accent5, width: 1.5 } });
}
function circleNum(slide, x, y, n, color = C.accent1, d = 0.5, fs = 16) {
  slide.addText(String(n), { shape: pres.shapes.OVAL, x, y, w: d, h: d, fill: { color }, color: C.background1, fontSize: fs, bold: true, align: "center", valign: "middle", margin: 0, isTextBox: true });
}
function card(slide, x, y, w, h, fill = C.background2) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: fill } });
}
function arrow(slide, x, y, w, color = HEX.accent5, h = 0) {
  slide.addShape(pres.shapes.LINE, { x, y, w, h, line: { color, width: 2.5, endArrowType: "triangle" } });
}
const bullets = (items, o = {}) => items.map((t, i) => ({ text: t, options: { bullet: { indent: 16 }, breakLine: i < items.length - 1, paraSpaceAfter: o.space ?? 6 } }));

let sec = "";
const add = (masterName, title) => {
  const s = pres.addSlide({ masterName, sectionTitle: sec });
  if (title) s.addText(title, { placeholder: "title" });
  return s;
};

// ================================================================== 1. 표지
sec = "시작"; pres.addSection({ title: sec });
{
  const s = add("TITLE", "컨테이너 야드,\n미리 정리하기");
  s.addText("새로 들어올 컨테이너와 옮기는 횟수까지 생각하는 강화학습\n파트 1 · 문제 정의부터 PPO 적용까지   |   발표: 시윤", { placeholder: "body" });
  // 오른쪽 장식: 컨테이너 더미
  const cols = [[9, 7, 3], [8, 6, 5, 2], [10, 4], [9, 8, 6, 3, 1]];
  cols.forEach((col, i) => col.forEach((n, j) => box(s, 8.9 + i * 0.95, 6.0 - (j + 1) * 0.55, 0.85, 0.55, n, "ok", 15)));
  box(s, 11.75, 1.25, 0.85, 0.55, 5, "new", 15);
  s.addShape(pres.shapes.LINE, { x: 12.17, y: 1.85, w: 0, h: 0.95, line: { color: HEX.accent2, width: 2, dashType: "dash", endArrowType: "triangle" } });
  s.addShape(pres.shapes.LINE, { x: 8.75, y: 6.0, w: 3.95, h: 0, line: { color: "6B7A90", width: 1.5 } });
  s.addNotes("안녕하세요, 파트 1을 맡은 시윤입니다. 저희 주제는 항구 컨테이너 야드를 '미리 정리하는' 문제입니다. 특히 앞으로 들어올 컨테이너와 크레인이 옮기는 횟수까지 함께 생각하도록 강화학습으로 풀었습니다. 저는 문제를 어떻게 정의했는지부터, 학습 방법으로 PPO를 고르고 적용한 결과까지 말씀드리고, 이어서 석현이 최종 모델을 설명하겠습니다.");
}

// ================================================================== 2. 순서
{
  const s = add("CONTENT", "오늘 이야기할 순서");
  const steps = [
    ["문제 상황", "야드와 잘못 쌓인 컨테이너"],
    ["기존 연구와\n우리의 시도", "무엇이 달랐나"],
    ["문제를\n게임으로", "크레인이 하는 일"],
    ["시뮬레이션", "연습·학습·평가"],
    ["PPO 결과와\n시행착오", "PPO 혼자 배우기"],
    ["최종 모델로", "(빔 + IL) + PPO"],
  ];
  const w = 1.85, gap = 0.2, x0 = 0.6, y = 2.3;
  steps.forEach(([h, d], i) => {
    const x = x0 + i * (w + gap);
    const last = i === steps.length - 1;
    card(s, x, y, w, 2.6, last ? C.text1 : C.background2);
    circleNum(s, x + 0.2, y + 0.25, i + 1, last ? C.accent2 : C.accent1);
    T(s, h, { x: x + 0.2, y: y + 0.95, w: w - 0.35, h: 0.85, fontSize: 17, bold: true, color: last ? C.background1 : C.text1 });
    T(s, d, { x: x + 0.2, y: y + 1.85, w: w - 0.35, h: 0.6, fontSize: 13, color: last ? "CADCE8" : C.accent5 });
  });
  // 발표자 구분
  T(s, "시윤", { x: 0.6, y: 5.25, w: 9.9, h: 0.35, fontSize: 14, bold: true, color: C.accent1, align: "center" });
  s.addShape(pres.shapes.LINE, { x: 0.6, y: 5.15, w: 9.85, h: 0, line: { color: HEX.accent1, width: 2 } });
  T(s, "석현", { x: 10.85, y: 5.25, w: 1.85, h: 0.35, fontSize: 14, bold: true, color: C.accent2, align: "center" });
  s.addShape(pres.shapes.LINE, { x: 10.85, y: 5.15, w: 1.85, h: 0, line: { color: HEX.accent2, width: 2 } });
  T(s, "1~5는 제가, 6의 최종 모델과 결과는 석현이 이어서 발표합니다.", { x: 0.6, y: 6.0, w: 12.1, h: 0.4, fontSize: 15, color: C.text2 });
  s.addNotes("오늘 순서입니다. 먼저 어떤 문제인지, 기존 연구와 무엇이 다른지 말씀드리고, 이 문제를 강화학습이 풀 수 있는 '게임'으로 어떻게 바꿨는지, 그리고 시뮬레이션을 어떻게 만들었는지 설명하겠습니다. 다음으로 PPO라는 학습 방법을 적용한 결과와 시행착오를 보여 드리고, 최종 모델로 넘어가는 부분부터는 석현이 이어서 발표합니다.");
}

// ================================================================== 3. 문제 상황 (야드)
sec = "문제 정의"; pres.addSection({ title: sec });
{
  const s = add("CONTENT", "컨테이너 야드는 이렇게 생겼어요");
  // 범례
  box(s, 0.6, 1.55, 0.45, 0.3, "", "ok"); T(s, "제자리", { x: 1.15, y: 1.55, w: 1.2, h: 0.3, fontSize: 13, color: C.text2, valign: "middle" });
  box(s, 2.3, 1.55, 0.45, 0.3, "", "bad"); T(s, "잘못 쌓인 컨테이너", { x: 2.85, y: 1.55, w: 2.4, h: 0.3, fontSize: 13, color: C.text2, valign: "middle" });
  yard(s, 0.9, 5.75, [[9, 6, 2], [3, 8], [7, 5, 4, 1], [], [6, 2, 5]], new Set(["1-1", "4-2"]));
  T(s, "실제 문제는 줄 10개 × 최대 6층 (그림은 일부)", { x: 0.6, y: 6.3, w: 5.8, h: 0.35, fontSize: 13, color: C.accent5 });

  const pts = [
    ["컨테이너마다 '나가는 순서' 번호가 있어요", "1번이 가장 먼저, 10번이 가장 늦게 나가요"],
    ["크레인은 맨 위에서만 꺼낼 수 있어요", "아래 것을 꺼내려면 위의 것을 먼저 치워야 해요"],
    ["먼저 나갈 컨테이너 위에\n늦게 나갈 컨테이너가 있으면 = 잘못 쌓임", "2줄: 3번 위에 8번 → 3번을 꺼내려면 8번을 치워야 해요"],
  ];
  pts.forEach(([h, d], i) => {
    const y = 1.6 + i * 1.6;
    circleNum(s, 6.9, y, i + 1, i === 2 ? C.accent3 : C.accent1);
    T(s, h, { x: 7.6, y: y - 0.02, w: 5.1, h: 0.75, fontSize: 18, bold: true });
    T(s, d, { x: 7.6, y: y + 0.8, w: 5.1, h: 0.55, fontSize: 15, color: C.text2 });
  });
  s.addNotes("야드에는 컨테이너가 줄마다 층층이 쌓여 있습니다. 실제 문제는 줄 10개, 줄마다 최대 6층입니다. 컨테이너마다 '나가는 순서' 번호가 있는데, 1번이 가장 먼저 나갑니다. 크레인은 맨 위에서만 꺼낼 수 있기 때문에, 먼저 나갈 컨테이너 위에 늦게 나갈 컨테이너가 올라가 있으면 꺼낼 때 위의 것을 먼저 치워야 합니다. 이렇게 된 컨테이너를 '잘못 쌓인 컨테이너'라고 부르겠습니다. 그림에서 빨간 것들이 그렇습니다. 좋은 줄은 아래로 갈수록 번호가 큰 모양입니다.");
}

// ================================================================== 4. 새 컨테이너
{
  const s = add("CONTENT", "새 컨테이너가 계속 들어와요");
  T(s, "들어올 컨테이너 (도착 순서대로, 미리 알고 있음)", { x: 0.6, y: 1.5, w: 6, h: 0.35, fontSize: 14, bold: true, color: C.accent2 });
  [8, 2, 9, 5, 1, 7].forEach((n, i) => box(s, 0.6 + i * 0.75, 1.95, 0.7, 0.48, n, "new", 15));
  T(s, "…", { x: 5.15, y: 1.95, w: 0.5, h: 0.48, fontSize: 20, color: C.accent2, valign: "middle" });
  s.addShape(pres.shapes.LINE, { x: 2.85, y: 2.6, w: 0, h: 0.6, line: { color: HEX.accent2, width: 2.5, dashType: "dash", endArrowType: "triangle" } });
  yard(s, 0.9, 6.05, [[9, 6, 2], [3, 8], [7, 5, 4, 1], [], [6, 2, 5]], new Set(["1-1", "4-2"]), { bh: 0.45 });

  card(s, 6.9, 1.5, 5.8, 2.55);
  T(s, "새 컨테이너는 정해진 규칙이 자동으로 쌓아요", { x: 7.2, y: 1.7, w: 5.3, h: 0.4, fontSize: 17, bold: true });
  T(s, bullets([
    "위에 올려도 잘못 쌓이지 않는 줄이 있으면 → 그중 가장 알맞은 줄",
    "그런 줄이 없으면 → 가장 덜 손해 보는 줄",
    "다 쌓으면 전체 칸의 80%가 차요 (기존 36 + 새 12개)",
  ]), { x: 7.2, y: 2.25, w: 5.3, h: 1.7, fontSize: 15, color: C.text2 });
  card(s, 6.9, 4.35, 5.8, 1.7, "FCE9DC");
  T(s, [
    { text: "핵심  ", options: { bold: true, color: C.accent1 } },
    { text: "지금 야드를 어떻게 정리해 두느냐에 따라 새 컨테이너가 잘 쌓일지가 결정돼요." },
  ], { x: 7.2, y: 4.6, w: 5.3, h: 1.3, fontSize: 17 });
  s.addNotes("여기에 새 컨테이너가 계속 들어옵니다. 들어올 컨테이너의 번호와 도착 순서는 미리 안다고 가정했습니다. 새 컨테이너는 사람이 고르지 않고 정해진 규칙이 자동으로 쌓습니다. 위에 올려도 잘못 쌓이지 않는 줄이 있으면 그중 가장 알맞은 줄에, 없으면 가장 덜 손해 보는 줄에 놓습니다. 그래서 핵심은, 새 컨테이너가 오기 전에 야드를 어떻게 정리해 두느냐가 결과를 좌우한다는 것입니다.");
}

// ================================================================== 5. 풀 문제
{
  const s = add("CONTENT", "우리가 풀 문제");
  card(s, 0.6, 1.55, 12.1, 1.45, C.text1);
  T(s, "새 컨테이너가 들어오기 전에, 크레인으로 몇 번 옮겨 두어서\n최종적으로 잘못 쌓인 컨테이너를 최소로 만들자 — 단, 옮길 때마다 비용이 들어요", { x: 1.0, y: 1.72, w: 11.3, h: 1.15, fontSize: 21, bold: true, color: C.background1, valign: "middle" });

  // 점수 식
  T(s, "점수", { x: 0.6, y: 3.55, w: 1.1, h: 0.9, fontSize: 26, bold: true, valign: "middle" });
  T(s, "=", { x: 1.6, y: 3.55, w: 0.5, h: 0.9, fontSize: 26, bold: true, valign: "middle", align: "center" });
  card(s, 2.2, 3.5, 3.6, 1.0, "FCE9DC");
  T(s, "줄인 '잘못 쌓임' 개수", { x: 2.3, y: 3.5, w: 3.4, h: 1.0, fontSize: 18, bold: true, align: "center", valign: "middle", color: C.accent1 });
  T(s, "−", { x: 5.85, y: 3.55, w: 0.5, h: 0.9, fontSize: 26, bold: true, valign: "middle", align: "center" });
  card(s, 6.4, 3.5, 3.2, 1.0, "DDF1EE");
  T(s, "0.1 × 옮긴 횟수", { x: 6.5, y: 3.5, w: 3.0, h: 1.0, fontSize: 18, bold: true, align: "center", valign: "middle", color: C.accent2 });

  card(s, 0.6, 4.95, 7.6, 1.6);
  T(s, "예시", { x: 0.9, y: 5.1, w: 2, h: 0.35, fontSize: 15, bold: true, color: C.accent5 });
  T(s, "그냥 두면 10개가 잘못 쌓임 → 5번 옮겨서 2개로 줄임\n점수 = (10 − 2) − 0.1 × 5 = 7.5", { x: 0.9, y: 5.5, w: 7.1, h: 0.9, fontSize: 17 });
  card(s, 8.5, 4.95, 4.2, 1.6, "FCE9DC");
  T(s, "왜 0.1인가요?", { x: 8.8, y: 5.1, w: 3.7, h: 0.35, fontSize: 15, bold: true, color: C.accent1 });
  T(s, "1개 줄이는 가치(1점)보다 훨씬 작게 → 줄일 수 있으면 옮기고, 헛이동은 손해", { x: 8.8, y: 5.5, w: 3.7, h: 0.95, fontSize: 14, color: C.text2 });
  s.addNotes("그래서 저희가 푼 문제를 한 문장으로 하면 이렇습니다. 새 컨테이너가 들어오기 전에 크레인으로 몇 번 옮겨 두어서, 최종적으로 잘못 쌓인 컨테이너를 최소로 만드는 것. 단, 옮길 때마다 비용이 듭니다. 점수는 줄인 개수에서 0.1 곱하기 옮긴 횟수를 뺍니다. 예를 들어 그냥 두면 10개가 잘못 쌓이는데 5번 옮겨서 2개로 줄였다면 8에서 0.5를 빼서 7.5점입니다. 0.1은 1개를 줄이는 가치보다 훨씬 작게 잡아서, 줄일 수 있으면 옮기되 쓸데없는 이동은 손해가 되도록 했습니다.");
}

// ================================================================== 6. 기존 연구 vs 우리
{
  const s = add("CONTENT", "기존 연구와 우리의 시도");
  T(s, "기존 연구", { x: 0.6, y: 1.5, w: 5.7, h: 0.4, fontSize: 18, bold: true, color: C.accent5 });
  const old = [
    ["꺼낼 때 다시 쌓기 · 미리 정리하기", "지금 있는 컨테이너만 봐요 → 새로 들어올 컨테이너는 고려하지 않아요"],
    ["새 컨테이너 자리 정하기", "새 컨테이너를 어디에 놓을지만 정해요 → 이미 있는 컨테이너는 옮기지 않아요"],
    ["공통점", "'완벽한 정리'나 '최소 이동' 하나만 목표 → 정리 효과와 옮기는 비용 사이의 손익은 따지지 않아요"],
  ];
  old.forEach(([h, d], i) => {
    const y = 2.0 + i * 1.5;
    card(s, 0.6, y, 5.7, 1.32);
    T(s, h, { x: 0.85, y: y + 0.15, w: 5.2, h: 0.4, fontSize: 16, bold: true });
    T(s, d, { x: 0.85, y: y + 0.58, w: 5.2, h: 0.7, fontSize: 14, color: C.text2 });
  });
  arrow(s, 6.55, 4.0, 0.7, HEX.accent1);
  T(s, "우리의 시도", { x: 7.5, y: 1.5, w: 5.2, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  card(s, 7.5, 2.0, 5.2, 4.32, "FCE9DC");
  const ours = [
    ["새로 들어올 컨테이너까지", "지금 정리가 새 컨테이너 쌓임에 미칠 영향까지 점수에 넣음"],
    ["옮기는 횟수까지", "정리 효과와 이동 비용을 한 점수로 함께 따짐"],
    ["강화학습으로", "정답 풀이 없이, 점수만 보고 스스로 정리법을 배움"],
  ];
  ours.forEach(([h, d], i) => {
    const y = 2.3 + i * 1.3;
    circleNum(s, 7.8, y, "✓", C.accent1, 0.45, 15);
    T(s, h, { x: 8.45, y: y - 0.02, w: 4.0, h: 0.4, fontSize: 17, bold: true });
    T(s, d, { x: 8.45, y: y + 0.42, w: 4.0, h: 0.7, fontSize: 14, color: C.text2 });
  });
  s.addNotes("기존 연구를 보면, 컨테이너를 꺼낼 때 다시 쌓는 연구나 미리 정리하는 연구는 지금 있는 컨테이너만 보고, 앞으로 들어올 컨테이너는 고려하지 않습니다. 반대로 새 컨테이너의 자리를 정하는 연구는 이미 있는 컨테이너를 옮기지는 않습니다. 또 대부분 '완벽한 정리'나 '최소 이동' 하나만 목표로 해서, 정리 효과와 옮기는 비용 사이의 손익은 따지지 않습니다. 저희는 새 컨테이너와 옮기는 횟수를 한 점수 안에 함께 넣고, 이걸 강화학습으로 풀어 보았습니다.");
}

// ================================================================== 7. 왜 강화학습
{
  const s = add("CONTENT", "왜 강화학습으로 풀었나요?");
  const cards = [
    ["90가지", "한 번에 둘 수 있는 수 (최대)", "10번만 옮겨도 경우의 수가 약 10의 19제곱 → 정답 풀이를 직접 구하기가 매우 어려워요", C.accent1],
    ["정답 없이", "점수만 보고 스스로 배워요", "점수 규칙만 정하면 새 컨테이너·옮기는 비용 같은 조건이 그대로 반영돼요", C.accent2],
    ["1초 미만", "한 번 배우고 나면", "새 문제를 오래 계산하지 않고 바로 풀어요 (꼼꼼한 계산법은 문제당 수 초 이상)", C.text2],
  ];
  cards.forEach(([big, label, desc, color], i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.6, 3.85, 3.65);
    T(s, big, { x: x + 0.3, y: 1.9, w: 3.3, h: 1.0, fontSize: 40, bold: true, color });
    T(s, label, { x: x + 0.3, y: 3.0, w: 3.3, h: 0.5, fontSize: 18, bold: true });
    T(s, desc, { x: x + 0.3, y: 3.6, w: 3.3, h: 1.5, fontSize: 15, color: C.text2 });
  });
  card(s, 0.6, 5.6, 12.1, 0.95, C.text1);
  T(s, "→ 정답 없이 점수로 배우고, 배운 뒤엔 빠르게 푸는 강화학습이 이 문제에 맞다고 판단했어요", { x: 0.9, y: 5.65, w: 11.6, h: 0.85, fontSize: 17, bold: true, color: C.background1, valign: "middle" });
  s.addNotes("왜 강화학습인지 세 가지 이유입니다. 첫째, 한 번에 둘 수 있는 수가 최대 90가지라서 10번만 옮겨도 경우의 수가 10의 19제곱 정도로 폭발합니다. 그래서 정답 풀이를 직접 구하기가 매우 어렵습니다. 둘째, 강화학습은 정답 없이 점수만 보고 배웁니다. 점수 규칙만 잘 정하면 새 컨테이너나 이동 비용 같은 조건이 그대로 반영됩니다. 셋째, 한 번 배우고 나면 새 문제를 1초도 안 걸려 바로 풉니다. 꼼꼼하게 계산하는 방법은 문제당 수 초 이상 걸립니다.");
}

// ================================================================== 8. 게임으로 바꾸기
sec = "문제를 게임으로"; pres.addSection({ title: sec });
{
  const s = add("CONTENT", "문제를 '게임'으로 바꾸기");
  const cards = [
    ["플레이어", C.accent1, [{ text: "크레인 (= AI)", options: { bold: true, breakLine: true } }, { text: "야드를 보고 한 번에 컨테이너 하나를 옮길지, 멈출지 정해요. 한 판 = 문제 하나 (줄 10개 × 최대 6층)", options: { color: C.text2 } }]],
    ["보는 것", C.accent2, bullets(["줄마다, 층마다 놓인 컨테이너 번호", "들어올 컨테이너 목록 (도착 순서)", "방금 컨테이너를 놓은 줄", "남은 이동 기회"], { space: 3 })],
    ["할 수 있는 것", C.text2, bullets(["옮기기: 한 줄 맨 위 → 다른 줄 맨 위 (10 × 9 = 90가지)", "멈추기: 새 컨테이너가 자동 규칙으로 쌓이고 판 끝", "새 컨테이너 쌓기는 자동 규칙이 담당"], { space: 3 })],
    ["반칙은 아예 못 고르게 가려요", C.accent3, bullets(["빈 줄에서 꺼내기", "6층까지 꽉 찬 줄에 놓기", "방금 놓은 컨테이너를 바로 다시 들기", "최대 이동 = 처음 컨테이너 수 × 3"], { space: 3 })],
  ];
  cards.forEach(([h, color, body], i) => {
    const x = 0.6 + (i % 2) * 6.15, y = 1.55 + Math.floor(i / 2) * 2.75;
    card(s, x, y, 5.95, 2.5);
    circleNum(s, x + 0.25, y + 0.22, i + 1, color, 0.42, 14);
    T(s, h, { x: x + 0.85, y: y + 0.2, w: 4.9, h: 0.45, fontSize: 18, bold: true, valign: "middle" });
    T(s, body, { x: x + 0.3, y: y + 0.85, w: 5.4, h: 1.55, fontSize: 15 });
  });
  s.addNotes("이제 이 문제를 강화학습이 배울 수 있는 게임으로 바꿨습니다. 플레이어는 크레인, 즉 AI입니다. AI는 줄마다 층마다 놓인 번호, 들어올 컨테이너 목록, 방금 놓은 줄, 남은 이동 기회를 봅니다. 할 수 있는 일은 한 줄의 맨 위 컨테이너를 다른 줄로 옮기는 것, 90가지, 그리고 멈추는 것입니다. 멈추면 새 컨테이너가 자동 규칙으로 쌓이고 판이 끝납니다. 빈 줄에서 꺼내기, 꽉 찬 줄에 놓기, 방금 놓은 걸 바로 다시 드는 왔다 갔다 같은 반칙은 아예 고를 수 없게 가려 줬습니다. 그래야 헛수고 없이 빨리 배웁니다. 끝없이 옮기지 않도록 최대 이동 횟수도 정했습니다.");
}

// ================================================================== 9. 점수
{
  const s = add("CONTENT", "한 수마다 점수를 이렇게 줘요");
  const hdr = { bold: true, color: C.background1, fill: { color: C.text1 }, fontSize: 15 };
  const rows = [
    [{ text: "상황", options: hdr }, { text: "이번 수의 점수", options: { ...hdr, align: "center" } }],
    ["옮겼더니 '예상 잘못 쌓임'이 20 → 18개", { text: "+1.9  (2 − 0.1)", options: { color: C.accent6, bold: true, align: "center" } }],
    ["옮겼는데 그대로 20개", { text: "−0.1", options: { color: C.accent5, bold: true, align: "center" } }],
    ["옮겼더니 20 → 21개 (오히려 나빠짐)", { text: "−1.1", options: { color: C.accent3, bold: true, align: "center" } }],
    ["멈추기", { text: "0", options: { bold: true, align: "center" } }],
  ];
  s.addTable(rows, { x: 0.6, y: 1.6, w: 7.2, colW: [4.8, 2.4], rowH: 0.68, fontSize: 15, color: C.text1, border: { type: "solid", pt: 0.75, color: "D5DCE4" }, valign: "middle", margin: [0, 8, 0, 8] });
  card(s, 8.2, 1.6, 4.5, 3.4, "DDF1EE");
  T(s, "'예상 잘못 쌓임'이란?", { x: 8.5, y: 1.8, w: 4.0, h: 0.4, fontSize: 17, bold: true, color: C.accent2 });
  T(s, "지금 멈추고 새 컨테이너를 자동 규칙대로 다 쌓았을 때 잘못 쌓일 개수예요.\n\n그래서 한 수 한 수가 새 컨테이너까지 생각한 점수를 받아요.", { x: 8.5, y: 2.3, w: 4.0, h: 2.3, fontSize: 15, color: C.text2 });
  card(s, 0.6, 5.35, 12.1, 1.35, "FCE9DC");
  T(s, [
    { text: "한 판의 점수를 다 더하면  ", options: { bold: true } },
    { text: "(처음 예상 − 최종) − 0.1 × 옮긴 횟수", options: { bold: true, color: C.accent1 } },
    { text: "\n= 앞에서 정한 '우리가 원하는 점수'와 정확히 같아요. 그래서 AI가 점수를 많이 받으려 할수록 우리 목표에 가까워져요.", options: { color: C.text2, fontSize: 15 } },
  ], { x: 0.9, y: 5.45, w: 11.5, h: 1.15, fontSize: 17, valign: "middle" });
  s.addNotes("점수는 한 수마다 바로 줍니다. 기준은 '예상 잘못 쌓임'인데, 지금 멈추고 새 컨테이너를 자동 규칙대로 다 쌓았을 때 잘못 쌓일 개수입니다. 한 번 옮겨서 이 예상이 20개에서 18개로 줄면 2에서 0.1을 뺀 1.9점, 그대로면 −0.1, 오히려 늘면 −1.1점입니다. 멈추면 0점입니다. 이렇게 매 수의 점수를 다 더하면 앞에서 정한 최종 점수와 정확히 같아지도록 설계했습니다. 그래서 AI가 점수를 많이 받으려 할수록 우리 목표에 가까워집니다.");
}

// ================================================================== 10. 연습 문제
sec = "시뮬레이션"; pres.addSection({ title: sec });
{
  const s = add("CONTENT", "시뮬레이션 ① 연습 문제를 만드는 기계");
  const two = [
    ["무작위형", C.accent5, "컨테이너 하나하나의 번호와 자리를 무작위로", ["주사위를 수십 번 던지면 결과가 늘 비슷하듯", "늘 '평범한' 야드만 나와요", "→ '전부 무작위면 얼마나 부족한가' 확인용"]],
    ["상황형", C.accent2, "야드의 '성격'을 먼저 고르고, 그대로 만들기", ["지금 있는 것: 쌓인 모양 · 정렬 정도 · 번호 분포", "기존:새 비율, 새 것: 도착 순서 · 번호 분포", "→ 조합하면 1,350가지 상황을 골고루"]],
  ];
  two.forEach(([h, color, lead, items], i) => {
    const x = 0.6 + i * 6.15;
    card(s, x, 1.55, 5.95, 2.75);
    T(s, h, { x: x + 0.3, y: 1.75, w: 5.3, h: 0.45, fontSize: 20, bold: true, color });
    T(s, lead, { x: x + 0.3, y: 2.3, w: 5.4, h: 0.4, fontSize: 16, bold: true });
    T(s, bullets(items, { space: 4 }), { x: x + 0.3, y: 2.85, w: 5.4, h: 1.75, fontSize: 15, color: C.text2 });
  });
  const stats = [
    ["매 판 새 문제", "연습 문제", "같은 문제를 외우지 않게"],
    ["100 + 100", "모의고사", "학습 중 실력 점검용"],
    ["1,000 + 6,750", "시험 (무작위형 + 상황형)", "상황형 중 10%는 연습 때 안 보여 준 상황"],
  ];
  stats.forEach(([big, label, d], i) => {
    const x = 0.6 + i * 4.1;
    T(s, big, { x, y: 4.75, w: 3.9, h: 0.6, fontSize: 26, bold: true, color: C.accent1 });
    T(s, label, { x, y: 5.4, w: 3.9, h: 0.35, fontSize: 15, bold: true });
    T(s, d, { x, y: 5.8, w: 3.9, h: 0.6, fontSize: 13, color: C.accent5 });
  });
  s.addNotes("AI에게 줄 연습 문제는 직접 만드는 기계를 만들었습니다. 두 가지 방식입니다. 무작위형은 컨테이너 하나하나를 무작위로 만드는데, 주사위를 수십 번 던지면 결과가 늘 비슷하듯 늘 평범한 야드만 나옵니다. 그래서 야드의 '성격'을 먼저 고르는 상황형을 만들었습니다. 쌓인 모양, 정렬 정도, 번호 분포, 기존과 새 컨테이너의 비율, 새 컨테이너의 도착 순서와 번호 분포, 이 여섯 가지를 조합하면 1,350가지 상황이 나옵니다. 연습 문제는 외우지 않도록 매 판 새로 만들고, 시험은 한 번도 안 본 문제 7,750개로 봤습니다. 상황형 중 10%는 연습 때 일부러 안 보여 줘서, 처음 보는 상황도 잘 푸는지 확인했습니다.");
}

// ================================================================== 11. PPO 선택
{
  const s = add("CONTENT", "시뮬레이션 ② 학습 방법으로 PPO를 골랐어요");
  // 순환 그림
  const nodes = [["해 보기", 1.2, 2.0], ["점수 보기", 3.8, 2.0], ["조금씩 고치기", 2.5, 4.05]];
  nodes.forEach(([t, x, y], i) => s.addText(t, { shape: pres.shapes.OVAL, x, y, w: 1.9, h: 1.25, fill: { color: [C.accent1, C.accent2, C.text2][i] }, color: C.background1, fontSize: 16, bold: true, align: "center", valign: "middle", margin: 0, isTextBox: true }));
  arrow(s, 3.15, 2.62, 0.6);
  s.addShape(pres.shapes.LINE, { x: 4.4, y: 3.3, w: -0.55, h: 0.75, line: { color: HEX.accent5, width: 2.5, endArrowType: "triangle" } });
  s.addShape(pres.shapes.LINE, { x: 2.5, y: 4.15, w: -0.55, h: -0.9, line: { color: HEX.accent5, width: 2.5, endArrowType: "triangle" } });
  T(s, "좋았던 수는 더 자주, 나빴던 수는 덜 자주.\n단, 한 번에 너무 많이 바꾸지 않아요.", { x: 0.6, y: 5.55, w: 5.9, h: 0.9, fontSize: 15, color: C.text2 });

  T(s, "PPO를 고른 이유", { x: 7.0, y: 1.55, w: 5.7, h: 0.45, fontSize: 19, bold: true });
  const why = [
    ["'정해진 선택지 중 하나 고르기'에 잘 맞아요", "우리 문제는 90가지 옮기기 + 멈추기 중 하나를 고르는 문제"],
    ["반칙 수를 가려 주는 기능이 이미 있어요", "공개된 'MaskablePPO'를 그대로 쓸 수 있었어요"],
    ["안정적이고 가장 널리 검증됐어요", "조금씩 고쳐서 학습이 잘 무너지지 않고, 기본 설정으로도 잘 동작"],
  ];
  why.forEach(([h, d], i) => {
    const y = 2.2 + i * 1.25;
    circleNum(s, 7.0, y, i + 1, C.accent1, 0.45, 15);
    T(s, h, { x: 7.65, y: y - 0.02, w: 5.05, h: 0.4, fontSize: 16, bold: true });
    T(s, d, { x: 7.65, y: y + 0.42, w: 5.05, h: 0.6, fontSize: 14, color: C.text2 });
  });
  card(s, 7.0, 5.95, 5.7, 0.75, "DDF1EE");
  T(s, "덤: '수 고르는 부분 + 점수 예상하는 부분'이 함께 있어 나중에 모범 답안 따라 하기(IL)와 이어 붙일 수 있었어요", { x: 7.2, y: 6.0, w: 5.35, h: 0.65, fontSize: 13, color: C.text2, valign: "middle" });
  s.addNotes("학습 방법으로는 PPO를 골랐습니다. PPO는 간단히 말하면 해 보고, 점수를 보고, 좋았던 수는 더 자주, 나빴던 수는 덜 자주 하도록 고치는데, 한 번에 너무 많이 바꾸지 않는 방법입니다. 고른 이유는 세 가지입니다. 첫째, 우리 문제는 정해진 선택지 중 하나를 고르는 문제라서 PPO와 잘 맞습니다. 둘째, 반칙 수를 가려 주는 기능이 들어간 MaskablePPO가 공개돼 있어서 바로 쓸 수 있었습니다. 셋째, 조금씩 고치기 때문에 학습이 안정적이고, 가장 널리 쓰여서 기본 설정으로도 잘 동작합니다. 덤으로, PPO는 수를 고르는 부분과 점수를 예상하는 부분이 함께 있어서, 나중에 석현이 설명할 '모범 답안 따라 하기'와 이어 붙일 수 있었습니다.");
}

// ================================================================== 12. 학습·평가
{
  const s = add("CONTENT", "시뮬레이션 ③ 학습하고 평가하는 방법");
  const steps = [
    ["연습", "매 판 새 문제로\n500만 수를 둬 봐요"],
    ["모의고사", "5만 수마다\n100문제를 풀어 봐요"],
    ["저장", "가장 잘한 순간의\nAI를 남겨요"],
    ["시험", "한 번도 안 본\n문제로 평가해요"],
  ];
  steps.forEach(([h, d], i) => {
    const x = 0.6 + i * 3.1;
    card(s, x, 1.6, 2.7, 1.7);
    T(s, h, { x: x + 0.25, y: 1.8, w: 2.2, h: 0.45, fontSize: 19, bold: true, color: C.accent1 });
    T(s, d, { x: x + 0.25, y: 2.35, w: 2.3, h: 1.0, fontSize: 15, color: C.text2 });
    if (i < steps.length - 1) arrow(s, x + 2.75, 2.45, 0.3);
  });
  T(s, "점수를 재는 두 가지 자 (학습 없이 계산으로 푸는 방법)", { x: 0.6, y: 3.95, w: 12, h: 0.4, fontSize: 17, bold: true });
  const rulers = [
    ["단순 규칙", "매번 '지금 당장 가장 이득인 한 수'만 골라요. 빠르지만 몇 수 앞은 못 봐요."],
    ["모범 답안 = 빔 탐색 (폭 64)", "여러 갈래를 64개씩 동시에 따져 보는 꼼꼼한 계산. 문제당 2~3초 걸려요. 이 점수를 100%로 놓고 비교해요."],
  ];
  rulers.forEach(([h, d], i) => {
    const x = 0.6 + i * 6.15;
    card(s, x, 4.5, 5.95, 1.55, i ? "FCE9DC" : C.background2);
    T(s, h, { x: x + 0.3, y: 4.68, w: 5.4, h: 0.4, fontSize: 17, bold: true, color: i ? C.accent1 : C.text1 });
    T(s, d, { x: x + 0.3, y: 5.15, w: 5.4, h: 1.1, fontSize: 15, color: C.text2 });
  });
  s.addNotes("학습은 이렇게 진행했습니다. 매 판 새 문제로 500만 수를 둬 보면서 연습하고, 5만 수마다 모의고사 100문제를 풀게 해서 가장 잘한 순간의 AI를 저장했습니다. 마지막으로 한 번도 안 본 시험 문제로 평가했습니다. 점수를 비교할 자는 두 가지입니다. 하나는 매번 당장 가장 이득인 한 수만 고르는 단순 규칙이고, 다른 하나는 여러 갈래를 64개씩 동시에 따져 보는 꼼꼼한 계산법인 빔 탐색입니다. 빔 탐색은 문제당 2~3초 걸리지만 거의 최선이라서, 이 점수를 100%로 놓고 비교하겠습니다.");
}

// ================================================================== 13. PPO 결과
sec = "PPO 결과"; pres.addSection({ title: sec });
{
  const s = add("CONTENT", "PPO 결과: 단순 규칙 수준까지 올라왔어요");
  const labels = ["처음 모델\n(줄 10·20·40 공용)", "줄 10 전용", "+ 미리보기", "단순 규칙", "모범 답안\n(빔 64)"];
  s.addChart(pres.charts.BAR, [
    { name: "무작위형 시험", labels, values: [24, 29, 59, 60, 100] },
    { name: "상황형 시험", labels, values: [32, 40, 61, 61, 100] },
  ], {
    x: 0.6, y: 1.5, w: 8.1, h: 5.2, barDir: "col", barGrouping: "clustered", barGapWidthPct: 60,
    chartColors: [HEX.accent1, HEX.accent2],
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0"%"', dataLabelFontSize: 12, dataLabelColor: HEX.dk1, dataLabelFontFace: "+mn-lt",
    catAxisLabelFontSize: 12, catAxisLabelColor: HEX.dk2, catAxisLabelFontFace: "+mn-lt",
    valAxisMaxVal: 110, valAxisMinVal: 0, valAxisMajorUnit: 20, valAxisHidden: true,
    valGridLine: { style: "none" }, catGridLine: { style: "none" },
    showLegend: true, legendPos: "t", legendFontSize: 13, legendFontFace: "+mn-lt", legendColor: HEX.dk2,
    showTitle: true, title: "모범 답안 점수 = 100%로 놓은 값", titleFontSize: 14, titleColor: HEX.accent5, titleFontFace: "+mn-lt",
  });
  card(s, 9.1, 1.6, 3.6, 2.4, "FCE9DC");
  T(s, "약 2배", { x: 9.4, y: 1.8, w: 3.1, h: 0.8, fontSize: 38, bold: true, color: C.accent1 });
  T(s, "처음 모델 → 미리보기 추가\n(무작위형 24% → 59%)", { x: 9.4, y: 2.7, w: 3.1, h: 1.1, fontSize: 14, color: C.text2 });
  card(s, 9.1, 4.25, 3.6, 2.4);
  T(s, "약 60%", { x: 9.4, y: 4.45, w: 3.1, h: 0.8, fontSize: 38, bold: true, color: C.text2 });
  T(s, "그래도 모범 답안의 60%\n= 단순 규칙과 비슷한 수준", { x: 9.4, y: 5.35, w: 3.1, h: 1.1, fontSize: 14, color: C.text2 });
  s.addNotes("PPO 결과입니다. 막대는 모범 답안 점수를 100으로 놓은 값입니다. 처음에는 한 모델이 줄 10개, 20개, 40개짜리 야드를 모두 풀게 했는데 모범 답안의 24~32%밖에 안 나왔습니다. 그래서 줄 10개짜리 문제에 집중하게 했더니 조금 올랐고, 다음 장에서 설명할 '미리보기'를 넣자 약 2배인 60% 수준까지 올라왔습니다. 하지만 이건 단순 규칙과 비슷한 수준이고, 모범 답안에는 아직 한참 못 미쳤습니다. 참고로 실제 점수는 무작위형 시험에서 처음 2.76, 줄 10 전용 3.36, 미리보기 6.70, 단순 규칙 6.86, 모범 답안 11.40입니다.");
}

// ================================================================== 14. 시행착오
{
  const s = add("CONTENT", "시행착오: 무엇이 효과 있었나");
  const rows = [
    [false, "더 오래 연습시키기", "100만 수 → 500만 수 (1,000만으로 시작)", "300만 수부터 제자리"],
    [false, "일부러 이것저것 시도하게 하기", "엉뚱한 수에도 보너스 점수", "보너스가 클수록 나빠짐"],
    [false, "AI의 뇌 키우기", "신경망 크기 64 → 256", "오히려 나빠짐"],
    [false, "배우는 속도 조절", "한 번에 고치는 양을 줄이는 설정", "너무 소극적이 되어 나빠짐"],
    [true, "줄 10개 문제에 집중", "줄 10·20·40 공용 → 줄 10 전용", "조금 좋아짐 (+0.6 ~ 0.9점)"],
    [true, "미리보기 추가", "90가지 수마다 '두면 잘못 쌓임이 몇 개 바뀌나' 보여 주기", "가장 큰 효과 (+2.8 ~ 3.3점)"],
  ];
  T(s, "시도", { x: 1.35, y: 1.45, w: 3.6, h: 0.3, fontSize: 13, bold: true, color: C.accent5 });
  T(s, "무엇을 했나", { x: 4.75, y: 1.45, w: 4.9, h: 0.3, fontSize: 13, bold: true, color: C.accent5 });
  T(s, "결과", { x: 9.85, y: 1.45, w: 2.9, h: 0.3, fontSize: 13, bold: true, color: C.accent5 });
  rows.forEach(([ok, h, what, res], i) => {
    const y = 1.85 + i * 0.66;
    if (i === rows.length - 1) card(s, 0.5, y - 0.07, 12.3, 0.62, "FCE9DC");
    circleNum(s, 0.7, y + 0.04, ok ? "✓" : "✕", ok ? C.accent6 : C.accent3, 0.4, 14);
    T(s, h, { x: 1.35, y, w: 3.3, h: 0.48, fontSize: 15, bold: true, valign: "middle" });
    T(s, what, { x: 4.75, y, w: 4.95, h: 0.48, fontSize: 13, color: C.text2, valign: "middle" });
    T(s, res, { x: 9.85, y, w: 2.9, h: 0.48, fontSize: 14, bold: ok, color: ok ? C.accent6 : C.accent3, valign: "middle" });
  });
  card(s, 0.6, 5.95, 12.1, 0.8, C.text1);
  T(s, "문제는 연습량·뇌 크기가 아니라 '이 수를 두면 어떻게 될지 못 봐서'였어요 → 미리보기는 최종 모델에도 들어가요", { x: 0.9, y: 6.0, w: 11.6, h: 0.7, fontSize: 15, bold: true, color: C.background1, valign: "middle" });
  s.addNotes("점수를 올리려고 여러 가지를 시도했습니다. 더 오래 연습시켜도 300만 수부터는 제자리였고, 엉뚱한 수에 보너스를 줘서 이것저것 시도하게 하거나, AI의 뇌를 키우거나, 배우는 속도를 조절하는 것은 오히려 나빠졌습니다. 효과가 있었던 건 줄 10개 문제에 집중한 것, 그리고 무엇보다 '미리보기'였습니다. 미리보기는 90가지 수 각각에 대해 '이 수를 두면 잘못 쌓임 예상이 몇 개 바뀌는지'를 AI에게 직접 보여 주는 것입니다. 이것 하나로 3점 가까이 올랐습니다. 즉 문제는 연습량이나 뇌 크기가 아니라, 수를 두면 어떻게 될지 AI가 볼 수 없었던 것이었습니다. 이 미리보기는 최종 모델에도 그대로 들어갑니다.");
}

// ================================================================== 15. 한계 → 다음
{
  const s = add("CONTENT", "PPO 혼자서는 한계가 있었어요");
  card(s, 0.6, 1.55, 5.95, 3.9);
  T(s, "왜 혼자서는 어려웠나", { x: 0.9, y: 1.75, w: 5.4, h: 0.45, fontSize: 18, bold: true });
  T(s, "좋은 정리법은 '처음 몇 수는 손해, 나중에 크게 이득'인 경우가 많아요", { x: 0.9, y: 2.3, w: 5.4, h: 0.75, fontSize: 15, color: C.text2 });
  const seq = [["−0.1", C.accent5], ["−0.1", C.accent5], ["+2.9", C.accent6]];
  seq.forEach(([t, color], i) => {
    s.addText(t, { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, x: 0.9 + i * 1.75, y: 3.2, w: 1.4, h: 0.65, fill: { color }, color: C.background1, fontSize: 18, bold: true, align: "center", valign: "middle", margin: 0, isTextBox: true });
    if (i < 2) arrow(s, 2.35 + i * 1.75, 3.52, 0.3);
  });
  T(s, "혼자 시행착오로 배우면 당장 손해인 길을 피하게 돼서, 이런 정리법을 찾기 어려워요", { x: 0.9, y: 4.1, w: 5.4, h: 1.1, fontSize: 15, color: C.text2 });

  card(s, 6.75, 1.55, 5.95, 3.9, "DDF1EE");
  T(s, "논문에서 찾은 힌트", { x: 7.05, y: 1.75, w: 5.4, h: 0.45, fontSize: 18, bold: true, color: C.accent2 });
  T(s, "비슷한 컨테이너 문제를 푼 논문 (L2BR, 2026)", { x: 7.05, y: 2.25, w: 5.4, h: 0.4, fontSize: 14, color: C.accent5 });
  T(s, bullets([
    "모범 답안을 따라 하게 한 AI(IL)가 혼자 배운 강화학습보다 훨씬 잘했어요",
    "큰 문제는 따라 하기 없이 시작하면 정리를 끝까지 해내지도 못했어요",
  ], { space: 10 }), { x: 7.05, y: 2.8, w: 5.4, h: 2.4, fontSize: 15 });

  card(s, 0.6, 5.75, 12.1, 0.95, C.text1);
  T(s, [
    { text: "그래서 →  ", options: { bold: true, color: C.accent4 } },
    { text: "빔 탐색으로 모범 답안을 만들고, 따라 하게 한 뒤(IL), PPO로 다듬자", options: { bold: true, color: C.background1 } },
  ], { x: 0.9, y: 5.8, w: 11.6, h: 0.85, fontSize: 18, valign: "middle" });
  s.addNotes("왜 PPO 혼자서는 한계가 있었을까요. 좋은 정리법은 처음 몇 수는 손해를 보고 나중에 크게 이득을 보는 경우가 많습니다. 그런데 혼자 시행착오로 배우면 당장 손해인 길을 피하게 돼서 이런 정리법을 찾기 어렵습니다. 그래서 논문을 찾아봤고, 비슷한 컨테이너 문제를 푼 L2BR 논문에서 힌트를 얻었습니다. 모범 답안을 따라 하게 한 AI가 혼자 배운 강화학습보다 훨씬 잘했고, 큰 문제는 따라 하기 없이 시작하면 정리를 끝까지 해내지도 못했습니다. 그래서 빔 탐색으로 모범 답안을 만들고, 그걸 따라 하게 한 뒤, PPO로 다듬기로 했습니다.");
}

// ================================================================== 16. 최종 모델 (넘기기)
sec = "다음 발표로"; pres.addSection({ title: sec });
{
  const s = add("DARK", "우리 최종 모델 = (빔 + IL) + PPO");
  const stages = [
    ["빔 탐색", "모범 답안 만들기", "꼼꼼한 계산법이 연습 문제 2만 개(무작위형·상황형 각 1만)를 풀어 '모범 풀이'를 남겨요", C.accent4],
    ["IL", "모범 답안 따라 하기", "매 순간 '이 상황엔 이 수'를 따라 배워요 (모델 하나당 약 12~13만 장면)", C.accent1],
    ["PPO", "스스로 연습하기", "직접 풀고 점수를 보며 200만 수 동안 고쳐 나가요", C.accent2],
  ];
  const bw = 2.95, pitch = 3.4;
  stages.forEach(([big, h, d, color], i) => {
    const x = 0.6 + i * pitch;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.75, w: bw, h: 3.3, rectRadius: 0.12, fill: { color: "243247" }, line: { color, width: 2 } });
    T(s, big, { x: x + 0.3, y: 1.95, w: bw - 0.5, h: 0.75, fontSize: 30, bold: true, color });
    T(s, h, { x: x + 0.3, y: 2.75, w: bw - 0.5, h: 0.45, fontSize: 17, bold: true, color: C.background1 });
    T(s, d, { x: x + 0.3, y: 3.3, w: bw - 0.5, h: 1.6, fontSize: 14, color: "CADCE8" });
    if (i < 2) T(s, "+", { x: x + bw, y: 3.1, w: pitch - bw, h: 0.6, fontSize: 30, bold: true, color: "9FB0C4", align: "center", valign: "middle" });
  });
  arrow(s, 0.6 + 2 * pitch + bw + 0.15, 3.4, 0.5, "9FB0C4");
  s.addText("우리 모델\nIL + PPO", { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.12, x: 10.95, y: 2.4, w: 1.75, h: 2.0, fill: { color: C.accent1 }, color: C.background1, fontSize: 19, bold: true, align: "center", valign: "middle", margin: 0, isTextBox: true });
  T(s, "앞에서 본 '미리보기' 정보도 함께 써요", { x: 0.6, y: 5.4, w: 10, h: 0.4, fontSize: 15, color: "CADCE8" });
  T(s, "이어서 석현: 빔 + IL을 어떻게 적용했는지, 최종 결과와 한계", { x: 0.6, y: 6.2, w: 12, h: 0.5, fontSize: 18, bold: true, color: C.accent4 });
  s.addNotes("그래서 완성된 우리 최종 모델은 이렇게 세 단계입니다. 먼저 빔 탐색이 연습 문제 2만 개를 풀어 모범 답안을 만들고, AI가 매 순간 '이 상황엔 이 수'를 따라 배우는 IL을 거친 뒤, 마지막으로 PPO로 스스로 연습하며 다듬습니다. 즉 우리 모델은 IL과 PPO를 합친 모델입니다. 앞에서 본 미리보기 정보도 함께 씁니다. 빔과 IL을 어떻게 적용했는지, 그리고 최종 결과와 한계는 석현이 이어서 설명하겠습니다.");
}

// ================================================================== 부록
sec = "부록 (질문 대비)"; pres.addSection({ title: sec });
{
  const s = add("CONTENT", "부록 ① 질문 대비: 게임 세부 설정");
  const hdr = { bold: true, color: C.background1, fill: { color: C.text1 } };
  const rows = [
    [{ text: "항목", options: hdr }, { text: "설정", options: hdr }, { text: "이유", options: hdr }],
    ["야드 크기", "줄 10개 × 최대 6층, 다 쌓으면 80% (48개)", "작은 문제부터 제대로 풀기 위해 줄 10개로 집중"],
    ["보는 정보", "층별 번호, 들어올 목록, 줄별 요약(높이·가장 급한 번호·잘못 쌓인 수), 방금 놓은 줄, 남은 이동 비율 + 미리보기", "판단에 필요한 정보를 0~1로 맞춰 넣음"],
    ["할 수 있는 수", "옮기기 90가지 + 멈추기 (새 컨테이너 쌓기 번호는 있지만 항상 막음)", "새 컨테이너는 자동 규칙이 쌓음"],
    ["반칙 가리기", "빈 줄에서 꺼내기, 꽉 찬 줄에 놓기, 같은 줄로 옮기기, 방금 놓은 것 다시 들기", "헛수고를 없애 빨리 배우게"],
    ["판이 끝나는 때", "멈추기를 고르거나 이동이 '처음 컨테이너 수 × 3'에 닿을 때", "끝없이 옮기는 것 방지"],
    ["점수", "한 수마다 (예상 잘못 쌓임 감소) − 0.1, 멈추면 0", "다 더하면 최종 점수와 같아짐"],
  ];
  s.addTable(rows, { x: 0.6, y: 1.5, w: 12.1, colW: [2.0, 6.0, 4.1], fontSize: 13, color: C.text1, border: { type: "solid", pt: 0.75, color: "D5DCE4" }, valign: "middle", margin: [4, 8, 4, 8], rowH: [0.45, 0.62, 0.85, 0.62, 0.62, 0.62, 0.62] });
  s.addNotes("질문이 들어오면 쓰는 자료입니다. 게임의 세부 설정을 정리했습니다.");
}
{
  const s = add("CONTENT", "부록 ② 질문 대비: PPO 학습 설정");
  const hdr = { bold: true, color: C.background1, fill: { color: C.text1 } };
  const rows = [
    [{ text: "항목", options: hdr }, { text: "값", options: hdr }, { text: "쉽게 말하면", options: hdr }],
    ["학습 도구", "MaskablePPO (sb3-contrib 공개 라이브러리)", "반칙 수를 가리는 기능이 있는 PPO"],
    ["나중 점수 할인 (γ)", "1.0 (할인 없음)", "나중에 받는 점수도 똑같이 쳐서, 점수 합 = 최종 점수"],
    ["학습 속도 (학습률)", "0.0003", "한 번에 고치는 정도 (기본값)"],
    ["한 번에 모으는 경험", "2,048수 → 64개씩 나눠 10번 반복 학습", "기본값"],
    ["한 번에 바뀌는 양 제한 (clip)", "0.2", "확률을 한 번에 20% 넘게 못 바꿈 (기본값)"],
    ["신경망", "입력 → 64 → 64 → 출력", "기본 크기 (256으로 키워 봤지만 나빠짐)"],
    ["학습 길이 · 장치", "500만 수 · CPU", "신경망이 작아 GPU 이득이 거의 없음"],
  ];
  s.addTable(rows, { x: 0.6, y: 1.5, w: 12.1, colW: [3.3, 4.4, 4.4], fontSize: 13, color: C.text1, border: { type: "solid", pt: 0.75, color: "D5DCE4" }, valign: "middle", margin: [4, 8, 4, 8], rowH: 0.55 });
  T(s, "γ = 1만 기본값에서 바꾸고 나머지는 기본값을 썼어요 (조건을 고정해야 비교가 공정해서).", { x: 0.6, y: 6.35, w: 12.1, h: 0.4, fontSize: 14, color: C.text2 });
  s.addNotes("PPO 학습 설정입니다. 나중 점수를 할인하지 않는 값(감마 1)만 바꾸고 나머지는 라이브러리 기본값을 썼습니다.");
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("저장:", OUT);
})();
