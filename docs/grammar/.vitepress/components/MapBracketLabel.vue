<script setup lang="ts">
import { computed } from 'vue'
import type { Bracket } from '../../../../src/mind-map/types.ts'
import { bracketLabel, type PartMarks } from '../lib/mind-map-layout.ts'
import MapBadge from './MapBadge.vue'

/** A bracket's label; given `marks`, each frame in it can be chosen as the part to reply to. */
const props = defineProps<{ bracket: Bracket; marks?: PartMarks | undefined }>()
const emit = defineEmits<{ target: [words: number[]]; reply: [turn: number] }>()
const frames = computed(() => (props.marks ? (props.bracket.frames ?? []) : []))
const rest = computed(() => ({ ...props.bracket, badges: props.bracket.badges.slice(frames.value.length) }))
</script>

<template>
  {{ bracketLabel(rest) }}
  <template v-for="(frame, i) in frames" :key="i"> · <MapBadge :badge="frame" :marks="marks" @target="emit('target', $event)" @reply="emit('reply', $event)" /></template>
</template>
