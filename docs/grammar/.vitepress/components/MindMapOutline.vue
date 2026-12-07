<script setup lang="ts">
import { computed } from 'vue'

import type { Bracket, MapNode } from '../../../../src/mind-map/types.ts'
import { bracketLabel, visibleNodes } from '../lib/mind-map-layout.ts'
import MindMapNode from './MindMapNode.vue'

const props = defineProps<{
  tree: MapNode
  folded: Set<string>
  english: boolean
  outlined: Set<string>
}>()

const emit = defineEmits<{
  toggle: [id: string]
  point: [target: { node: string } | { pair: number } | null]
  reveal: [path: string[]]
}>()

const rows = computed(() => visibleNodes(props.tree, props.folded))

/** The bracket that opens at each child, keyed by the child's id. */
const bracketAt = computed(() => {
  const out = new Map<string, Bracket>()
  for (const node of rows.value) {
    if (props.folded.has(node.id)) continue
    for (const b of node.brackets) {
      const first = node.children[b.from]
      if (first) out.set(first.id, b)
    }
  }
  return out
})
</script>

<template>
  <ul class="mm-outline">
    <li
      v-for="node in rows"
      :key="node.id"
      :style="{ paddingLeft: `${(node.depth - tree.depth) * 1.1}rem` }"
    >
      <p v-if="bracketAt.get(node.id)" class="bracket">┌ {{ bracketLabel(bracketAt.get(node.id)!, english) }}</p>
      <div class="row">
        <button
          v-if="node.children.length"
          type="button"
          class="twist"
          :aria-expanded="!folded.has(node.id)"
          :aria-label="folded.has(node.id) ? 'unfold' : 'fold'"
          @click="emit('toggle', node.id)"
        >
          {{ folded.has(node.id) ? '▸' : '▾' }}
        </button>
        <span v-else class="twist" aria-hidden="true"></span>
        <MindMapNode
          :node="node"
          :english="english"
          :folded="folded.has(node.id)"
          :outlined="outlined.has(node.id)"
          @toggle="emit('toggle', node.id)"
          @point="(target) => emit('point', target)"
          @reveal="(path) => emit('reveal', path)"
        />
      </div>
    </li>
  </ul>
</template>

<style scoped>
.mm-outline {
  margin: 0;
  padding: 0;
  list-style: none;
}
.mm-outline li {
  margin: 0 0 0.3rem;
}
.row {
  display: flex;
  align-items: flex-start;
  gap: 0.25rem;
}
.twist {
  flex: none;
  width: 1.2rem;
  padding: 0;
  border: 0;
  background: none;
  color: var(--vp-c-text-2);
  font: inherit;
  line-height: 1.6;
  cursor: pointer;
}
.bracket {
  margin: 0 0 0.15rem 1.45rem;
  color: var(--vp-c-text-2);
  font-size: 0.72rem;
}
</style>
