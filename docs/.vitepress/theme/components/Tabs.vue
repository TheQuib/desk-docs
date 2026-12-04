<script setup lang="ts">
import { provide, ref, useSlots, computed, type VNode } from 'vue'

const slots = useSlots()
const titles = computed(() =>
  (slots.default?.() ?? []).flatMap(function walk(v: VNode): string[] {
    if ((v.type as any)?.__name === 'Tab') return [(v.props as any)?.title]
    return Array.isArray(v.children) ? (v.children as VNode[]).flatMap(walk) : []
  }),
)
const active = ref(0)
const order: string[] = []
provide('tabs', { active, register: (t: string) => order.push(t) - 1 })
</script>

<template>
  <div class="tabs">
    <div class="tab-bar" role="tablist">
      <button
        v-for="(t, i) in titles" :key="t" role="tab" :aria-selected="active === i"
        :class="{ active: active === i }" @click="active = i"
      >{{ t }}</button>
    </div>
    <div class="tab-panels"><slot /></div>
  </div>
</template>

<style scoped>
.tabs { margin: 16px 0; border: 1px solid var(--vp-c-divider); border-radius: 12px; }
.tab-bar { display: flex; gap: 4px; padding: 0 12px; border-bottom: 1px solid var(--vp-c-divider); overflow-x: auto; }
.tab-bar button {
  padding: 10px 8px; font-size: 14px; font-weight: 500; white-space: nowrap;
  color: var(--vp-c-text-2); border-bottom: 2px solid transparent; margin-bottom: -1px;
}
.tab-bar button:hover { color: var(--vp-c-text-1); }
.tab-bar button.active { color: var(--vp-c-brand-1); border-bottom-color: var(--vp-c-brand-1); }
.tab-panels { padding: 4px 20px; }
</style>
