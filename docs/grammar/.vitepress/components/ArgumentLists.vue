<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { LISTS, WHAT_THE_LISTS_HOLD, sakeQuestions, standText, type ArgumentLists } from '@argument-browser'

/** Where the two people of an exchange agree and differ (docs/meta/argument-map.md#lists), each line with both people's words. */
const props = defineProps<{ lists: ArgumentLists; names: readonly [string, string] }>()
const emit = defineEmits<{ show: [turn: number] }>()

const title = (name: string) => name[0]!.toUpperCase() + name.slice(1)
const held = computed(() => LISTS.map((list) => ({ list, lines: props.lists.lines.filter((l) => l.list === list) })).filter((l) => l.lines.length))
const questions = computed(() => sakeQuestions(props.lists))
</script>

<template>
  <section class="lists" aria-label="Where you agree and differ" aria-live="polite">
    <p v-if="!held.length" class="none">No claim of one matches a claim of the other yet. That does not mean that you agree on nothing.</p>
    <div v-for="{ list, lines } in held" :key="list">
      <h4>{{ title(list) }}</h4>
      <ul>
        <li v-for="(line, i) in lines" :key="i">
          <p v-for="(stand, k) in line.claims" :key="k">
            <button type="button" @click="emit('show', stand.turn)">{{ names[stand.by] }}, turn {{ stand.turn + 1 }}</button>
            {{ standText(stand).does }}: <code>{{ standText(stand).words }}</code>
            <template v-if="stand.yesTo"> to <code>{{ standText(stand).yesTo }}</code></template>
            <span class="known"> ({{ standText(stand).known }}<template v-if="standText(stand).sakes">; for <code>{{ standText(stand).sakes }}</code></template>)</span>
          </p>
          <template v-if="line.why">
            <p v-for="(reason, k) in line.why.reasons" :key="`r${k}`">The reason, {{ names[reason.by] }}: <code>{{ reason.text }}</code></p>
            <p>{{ names[line.why.deniedBy] }} denies the link.</p>
          </template>
        </li>
      </ul>
    </div>
    <div v-if="questions.length">
      <h4>What do you want it for?</h4>
      <p>You want opposite things, and neither of you denies what the other claims.</p>
      <ul>
        <li v-for="{ call } in questions" :key="call.by">
          <button type="button" @click="emit('show', call.turn)">{{ names[call.by] }}, turn {{ call.turn + 1 }}</button>, you {{ call.side === 'calls for' ? 'call for this' : 'call against this' }}: <code>{{ call.text }}</code>. What sake is that for?
        </li>
      </ul>
      <p class="known">To answer, say the act again with a <a :href="withBase('/ought-for-a-sake')">word for the sake</a>.</p>
    </div>
    <div v-if="lists.noes.length">
      <h4>No to a whole sentence: which part is meant?</h4>
      <ul>
        <li v-for="(no, i) in lists.noes" :key="i">
          <button type="button" @click="emit('show', no.turn)">{{ names[no.by] }}, turn {{ no.turn + 1 }}</button>: <code>{{ no.text }}</code> to <code>{{ no.to.text }}</code>
        </li>
      </ul>
    </div>
    <div v-if="lists.notRead.length">
      <h4>Turns that do not parse</h4>
      <ul>
        <li v-for="turn in lists.notRead" :key="turn.turn">{{ names[turn.by] }}, turn {{ turn.turn + 1 }}: {{ turn.error }}</li>
      </ul>
    </div>
    <p class="known">{{ WHAT_THE_LISTS_HOLD }} They miss half of an <em>and</em>, and a claim said with more detail.</p>
  </section>
</template>

<style scoped>
.lists {
  margin: 1rem 0;
  padding: 0.6rem 0.85rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  overflow-wrap: anywhere;
}
h4 {
  margin: 0.5rem 0 0.25rem;
}
ul {
  margin: 0;
  padding-left: 1.1rem;
}
p {
  margin: 0.15rem 0;
}
button {
  color: var(--vp-c-brand-1);
}
.known {
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
}
</style>
