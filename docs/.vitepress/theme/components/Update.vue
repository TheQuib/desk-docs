<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ label: string; description?: string; tags?: string[] }>()
const id = computed(() => props.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
</script>

<template>
  <section class="update" :id="id">
    <div class="update-meta">
      <a class="update-label" :href="`#${id}`">{{ label }}</a>
      <span v-if="description" class="update-date">{{ description }}</span>
      <span v-for="tag in tags" :key="tag" class="update-tag">{{ tag }}</span>
    </div>
    <div class="update-body"><slot /></div>
  </section>
</template>

<style scoped>
.update { display: grid; grid-template-columns: 160px minmax(0, 1fr); gap: 24px; padding: 24px 0; border-top: 1px solid var(--vp-c-divider); scroll-margin-top: calc(var(--vp-nav-height) + 16px); }
.update-meta { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
.update-label { font-size: 14px; font-weight: 600; padding: 2px 10px; border-radius: 999px; background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); text-decoration: none; }
.update-date { font-size: 13px; color: var(--vp-c-text-2); }
.update-tag { font-size: 12px; color: var(--vp-c-text-2); border: 1px solid var(--vp-c-divider); border-radius: 6px; padding: 0 6px; }
.update-body :deep(> :first-child) { margin-top: 0; }
@media (max-width: 640px) { .update { grid-template-columns: 1fr; gap: 12px; } .update-meta { flex-direction: row; flex-wrap: wrap; align-items: center; } }
</style>
