import { computed, onMounted, ref, type ComputedRef, type Ref } from 'vue'

/**
 * `source`, held at `before` until the calling component has mounted. For state that components share: the build
 * renders each at `before`, and an async component may hydrate after another has changed the state, so its first
 * render must not show the change, or it does not match the built page. Call it in `setup`.
 */
export function afterMount<T>(source: Readonly<Ref<T>>, before: T): ComputedRef<T> {
  const mounted = ref(false)
  onMounted(() => {
    mounted.value = true
  })
  return computed(() => (mounted.value ? source.value : before))
}
