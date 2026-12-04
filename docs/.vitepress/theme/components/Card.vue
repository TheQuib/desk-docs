<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { icons } from './icons'

const props = defineProps<{ title: string; icon?: string; href?: string }>()
const iconComponent = computed(() => (props.icon ? icons[props.icon as keyof typeof icons] : undefined))
const external = computed(() => !!props.href && /^[a-z]+:/i.test(props.href))
const link = computed(() => (props.href && !external.value ? withBase(props.href) : props.href))
if (import.meta.env.DEV && props.icon && !iconComponent.value) console.warn(`[Card] unknown icon "${props.icon}"; add it to icons.ts`)
</script>

<template>
  <component :is="href ? 'a' : 'div'" class="card" :href="link" :target="external ? '_blank' : undefined">
    <component :is="iconComponent" v-if="iconComponent" class="card-icon" :size="22" :stroke-width="1.75" />
    <p class="card-title">{{ title }}</p>
    <div class="card-body"><slot /></div>
  </component>
</template>

<style scoped>
.card {
  display: block;
  padding: 18px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  color: inherit;
  text-decoration: none;
  transition: border-color 0.2s;
}
a.card:hover { border-color: var(--vp-c-brand-1); }
.card-icon { color: var(--vp-c-brand-1); margin-bottom: 10px; }
.card-title { margin: 0; font-weight: 600; color: var(--vp-c-text-1); }
.card-body { font-size: 14px; color: var(--vp-c-text-2); }
.card-body :deep(p) { margin: 4px 0 0; line-height: 1.6; }
</style>
