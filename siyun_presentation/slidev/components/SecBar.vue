<!--
  쪽 위쪽 가운데의 작고 연한 목차 (지금 구간만 진하게)
  사용: <SecBar :no="3" />
-->
<script setup>
defineProps({ no: { type: Number, required: true } })
const TOC = ['문제 인식', '주제 설정', '환경 세팅', '학습', '결과', '해석 · 한계']
</script>

<template>
  <div class="secbar">
    <template v-for="(t, k) in TOC" :key="k">
      <span v-if="k" class="sb-dot">·</span>
      <span class="sb-item" :class="{ on: k + 1 === no }">{{ String(k + 1).padStart(2, '0') }} {{ t }}</span>
    </template>
  </div>
</template>

<style scoped>
.secbar { position: absolute; top: 14px; left: 0; right: 0; display: flex; justify-content: center; align-items: center; gap: 7px; font-size: .58rem; font-weight: 600; color: #b6bfcc; letter-spacing: .01em; pointer-events: none; z-index: 5; }
.sb-dot { color: #d5dbe3; }
.sb-item.on { color: #e8702a; font-weight: 800; opacity: .85; }
</style>
