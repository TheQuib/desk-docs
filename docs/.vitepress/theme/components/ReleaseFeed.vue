<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { data as releases } from '../releases.data'
import type { Audience } from '../../releases'
import Update from './Update.vue'

const props = defineProps<{ audience: Audience }>()
const entries = computed(() => releases.filter((r) => r.audiences.includes(props.audience)))
// Tags only add information when the feed mixes audiences.
const shownTags = (tags: string[]) => (props.audience === 'users' ? tags : tags.filter((t) => t !== 'Administrators only'))
</script>

<template>
  <Update v-for="r in entries" :key="r.id" :label="r.label" :description="r.date" :tags="shownTags(r.tags)">
    <div v-html="r.html" />
  </Update>
  <p class="all-releases">
    <a :href="withBase('/release-notes')">See every release</a>
  </p>
</template>

<style scoped>
.all-releases { padding-top: 24px; border-top: 1px solid var(--vp-c-divider); }
</style>
