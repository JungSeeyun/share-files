<!--
  가로 막대 비교
  사용: <ScoreBars :max="13" :rows="[{ label: '빔 64', value: 11.40, kind: 'beam', note: '' }, ...]" />
  kind: ours(주황) | beam(파랑) | base(회색) | weak(연한 회색)
-->
<script setup>
const props = defineProps({
  rows: { type: Array, required: true },
  max: { type: Number, required: true },
  unit: { type: String, default: '' },
  digits: { type: Number, default: 2 },
  labelWidth: { type: Number, default: 150 },
})
const fmt = v => v.toFixed(props.digits) + props.unit
</script>

<template>
  <div class="sb">
    <div v-for="(r, k) in rows" :key="k" class="sb-row">
      <div class="sb-label" :style="{ width: labelWidth + 'px' }"><b>{{ r.label }}</b><small v-if="r.sub">{{ r.sub }}</small></div>
      <div class="sb-track">
        <div class="sb-bar" :class="r.kind" :style="{ width: `calc((100% - 64px) * ${r.value / max})` }" />
        <span class="sb-val" :class="r.kind">{{ fmt(r.value) }}</span>
        <span v-if="r.note" class="sb-note">{{ r.note }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sb { display: flex; flex-direction: column; gap: 9px; }
.sb-row { display: flex; align-items: center; gap: 10px; }
.sb-label { flex: none; display: flex; flex-direction: column; line-height: 1.2; }
.sb-label b { font-size: .8rem; color: var(--navy); }
.sb-label small { font-size: .62rem; color: var(--gray); }
.sb-track { flex: 1; display: flex; align-items: center; gap: 8px; }
.sb-bar { height: 18px; border-radius: 5px; flex: none; }
.sb-bar.ours { background: var(--orange); }
.sb-bar.beam { background: #8fb2ec; }
.sb-bar.base { background: #b8c2d0; }
.sb-bar.weak { background: #dde3ea; }
.sb-val { font-size: .8rem; font-weight: 800; color: var(--slate); white-space: nowrap; }
.sb-val.ours { color: var(--orange); }
.sb-note { font-size: .66rem; color: var(--gray); white-space: nowrap; }
</style>
