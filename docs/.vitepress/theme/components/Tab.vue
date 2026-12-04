<script setup lang="ts">
import { inject, type Ref } from 'vue'

defineProps<{ title: string }>()
const tabs = inject<{ active: Ref<number>; register: (t: string) => number }>('tabs')!
const index = tabs.register('')
</script>

<template>
  <div v-show="tabs.active.value === index" role="tabpanel"><slot /></div>
</template>
