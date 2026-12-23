// Two async components on one shared ref, as the Inspect page's are on `useClassifyTables`: built with the ref at
// `loading`, then hydrated in either order, the first to mount setting it to `ready`.
import assert from 'node:assert/strict'
import { Window } from 'happy-dom'
import { after, describe, it } from 'node:test'

// Vue reads `document` once, as it loads, so the DOM globals come first and Vue is imported after them.
const window = new Window()
const GLOBALS = ['window', 'document', 'Element', 'HTMLElement', 'SVGElement', 'ShadowRoot', 'Node'] as const
const kept = GLOBALS.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const)
for (const name of GLOBALS) {
  const value: unknown = name === 'window' ? window : (window as unknown as Record<string, unknown>)[name]
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true })
}
const { createSSRApp, defineAsyncComponent, defineComponent, h, nextTick, onMounted, ref } = await import('vue')
const { renderToString } = await import('vue/server-renderer')
const { afterMount } = await import('./afterMount.js')

after(() => {
  for (const [name, was] of kept) {
    if (was) Object.defineProperty(globalThis, name, was)
    else Reflect.deleteProperty(globalThis, name)
  }
})

/** A page of a viewer (more elements once ready) and a search input (disabled until ready); `load` lets each one's chunk arrive. */
function page() {
  const shared = ref<'loading' | 'ready'>('loading')
  const useStatus = () => {
    onMounted(() => {
      shared.value = 'ready'
    })
    return afterMount(shared, 'loading')
  }
  const Viewer = defineComponent(() => {
    const status = useStatus()
    return () => h('section', [status.value === 'ready' ? h('p', 'gloss') : null, h('textarea')])
  })
  const Search = defineComponent(() => {
    const status = useStatus()
    return () => h('form', [h('input', { disabled: status.value !== 'ready' })])
  })
  const load: Record<'viewer' | 'search', () => void> = { viewer: () => {}, search: () => {} }
  const app = createSSRApp(
    defineComponent(() => {
      const LateViewer = defineAsyncComponent(() => new Promise<typeof Viewer>((resolve) => (load.viewer = () => resolve(Viewer))))
      const LateSearch = defineAsyncComponent(() => new Promise<typeof Search>((resolve) => (load.search = () => resolve(Search))))
      return () => h('main', [h(LateViewer), h(LateSearch)])
    }),
  )
  return { app, load }
}

/** One turn of the event loop, then Vue's own flush. */
const settle = async () => {
  await new Promise((resolve) => setImmediate(resolve))
  await nextTick()
}

/** The page as the build renders it: both chunks there, nothing mounted. */
async function built(): Promise<string> {
  const { app, load } = page()
  const html = renderToString(app)
  await settle()
  load.viewer()
  load.search()
  return html
}

describe('afterMount', () => {
  for (const order of [['viewer', 'search'], ['search', 'viewer']] as const) {
    it(`hydrates the built page with no mismatch and follows the shared state after, ${order[0]} first`, async (t) => {
      const root = document.createElement('div')
      root.innerHTML = await built()
      assert.equal(root.querySelector('input')?.hasAttribute('disabled'), true, 'the built input is disabled')
      const logged: unknown[][] = []
      for (const method of ['error', 'warn'] as const) t.mock.method(console, method, (...args: unknown[]) => void logged.push(args))
      const { app, load } = page()
      app.mount(root)
      for (const name of order) {
        load[name]()
        await settle()
      }
      assert.deepEqual(logged.map((args) => String(args[0])), [])
      assert.equal(root.querySelector('p')?.textContent, 'gloss')
      assert.equal(root.querySelector('input')?.hasAttribute('disabled'), false, 'the input ends enabled')
      app.unmount()
    })
  }
})
