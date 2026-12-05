<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { data as screenshots } from '../screenshots.data'

// Images are captured at 2x, so they display at half their pixel size. `width` shrinks one further, in CSS pixels.
const props = defineProps<{ id: string; alt: string; width?: number | string }>()
const info = computed(() => screenshots[props.id])

function dims(size: { width: number; height: number }) {
  const width = Math.min(Number(props.width) || Infinity, size.width / 2)
  return { width: Math.round(width), height: Math.round((size.height * width) / size.width) }
}
</script>

<template>
  <figure class="screenshot">
    <template v-if="info">
      <img :src="withBase(`/screenshots/${id}.png`)" :alt="alt" v-bind="dims(info)" loading="lazy" :class="{ 'light-only': info.dark }" />
      <img v-if="info.dark" :src="withBase(`/screenshots/${id}.dark.png`)" :alt="alt" v-bind="dims(info.dark)" loading="lazy" class="dark-only" />
    </template>
    <div v-else class="missing">Screenshot "{{ id }}" isn't captured yet. Add it to screenshots/shots.ts and run <code>npm run screenshots</code>.</div>
    <figcaption v-if="$slots.default"><slot /></figcaption>
  </figure>
</template>

<style scoped>
.screenshot { margin: 20px 0; }
.screenshot img {
  max-width: 100%;
  height: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}
.missing {
  padding: 24px;
  border: 2px dashed var(--vp-c-warning-1);
  border-radius: 8px;
  color: var(--vp-c-text-2);
  font-size: 14px;
}
figcaption { margin-top: 8px; font-size: 14px; color: var(--vp-c-text-2); }
figcaption :deep(p) { margin: 0; }
</style>
