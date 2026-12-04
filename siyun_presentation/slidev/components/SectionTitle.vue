<!--
  구간 표지: 큰 번호 + 단어 제목 + 아래에 전체 목차 띠 (지금 구간 강조)
  사용: <SectionTitle :no="1" title="문제 인식" />   또는   <SectionTitle :no="3" title="환경 세팅" sub="모델 구성" />
-->
<script setup>
defineProps({ no: { type: Number, required: true }, title: { type: String, required: true }, sub: { type: String, default: '' } })
const TOC = [
  { t: '문제 인식', who: '시윤' }, { t: '주제 설정', who: '시윤' }, { t: '환경 세팅', who: '시윤' },
  { t: '학습', who: '석현' }, { t: '결과', who: '석현' }, { t: '해석 · 한계', who: '석현' },
]
</script>

<template>
  <div class="st">
    <div class="st-no">{{ String(no).padStart(2, '0') }}</div>
    <div class="st-title">{{ title }}<span v-if="sub" class="st-sub"> · {{ sub }}</span></div>
    <div class="st-strip">
      <div v-for="(s, k) in TOC" :key="k" class="st-item" :class="{ on: k + 1 === no, done: k + 1 < no, them: s.who === '석현' }">
        <span>{{ String(k + 1).padStart(2, '0') }}</span>{{ s.t }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.st { height: 100%; display: flex; flex-direction: column; justify-content: center; }
.st-no { font-size: 4.2rem; font-weight: 800; color: var(--orange); line-height: 1; }
.st-title { font-size: 3rem; font-weight: 800; color: var(--navy); margin-top: .4rem; }
.st-sub { color: var(--gray); font-weight: 700; }
.st-strip { display: flex; gap: 8px; margin-top: 2.6rem; }
.st-item { flex: 1; font-size: .78rem; font-weight: 700; color: #94a3b8; border-top: 3px solid #e2e8f0; padding-top: .5rem; }
.st-item span { margin-right: .35rem; font-weight: 800; }
.st-item.done { color: #64748b; border-color: #fbd5bd; }
.st-item.on { color: var(--orange); border-color: var(--orange); }
.st-item.them { border-color: #d5ece9; }
</style>
