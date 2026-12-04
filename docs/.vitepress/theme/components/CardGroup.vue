<script setup lang="ts">
withDefaults(defineProps<{ cols?: number }>(), { cols: 2 })
</script>

<template>
  <div class="card-group" :style="{ '--cols': cols }"><slot /></div>
</template>

<style scoped>
.card-group { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 16px; margin: 16px 0; }
@media (max-width: 640px) { .card-group { grid-template-columns: 1fr; } }
</style>
