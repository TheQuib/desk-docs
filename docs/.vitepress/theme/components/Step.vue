<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <div class="step">
    <p class="step-title">{{ title }}</p>
    <div class="step-body"><slot /></div>
  </div>
</template>

<style scoped>
.step { counter-increment: step; position: relative; padding: 0 0 20px 44px; }
.step::before {
  content: counter(step);
  position: absolute; left: 0; top: 0;
  width: 28px; height: 28px; border-radius: 50%;
  display: grid; place-items: center;
  font-size: 13px; font-weight: 600;
  background: var(--vp-c-default-soft); color: var(--vp-c-text-1);
}
.step:not(:last-child)::after {
  content: ''; position: absolute; left: 13.5px; top: 34px; bottom: 6px;
  width: 1px; background: var(--vp-c-divider);
}
.step-title { margin: 2px 0 0; font-weight: 600; line-height: 24px; }
.step-body :deep(> :first-child) { margin-top: 4px; }
.step-body :deep(> :last-child) { margin-bottom: 0; }
</style>
