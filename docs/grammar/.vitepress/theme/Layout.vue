<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { getScrollOffset, useData, useRoute, withBase } from 'vitepress'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import RootsTableSort from '../components/RootsTableSort'
import NameChip from '../components/NameChip.vue'
import { applyHashRedirect, stripSiteBase } from '../lib/hash-redirect'
import { data as hashRows } from '../lib/hash-redirects.data'

const siteBuildIso = __SITE_BUILD_ISO__
const siteBuildEt = __SITE_BUILD_ET__

const route = useRoute()
const { site } = useData()

watch(
  () => route.data.isNotFound,
  (isNotFound) => {
    if (isNotFound) {
      route.data.frontmatter['sidebar'] = true
    }
  },
  { immediate: true },
)

// VitePress's Route has no hash, so the page's hash is kept here, from `location.hash` (without its `#`) at mount and on each `hashchange`.
const hash = ref('')
const readHash = () => {
  if (typeof location === 'undefined') return
  hash.value = location.hash.replace(/^#/, '')
}
onMounted(() => {
  readHash()
  window.addEventListener('hashchange', readHash)
})
onUnmounted(() => {
  if (typeof window === 'undefined') return
  window.removeEventListener('hashchange', readHash)
})

watch(
  () => [route.path, hash.value] as const,
  ([fullPath, hash]) => {
    if (typeof location === 'undefined') return
    const path = stripSiteBase(fullPath, site.value.base)
    const next = applyHashRedirect(path, hash, hashRows)
    if (!next) return
    const dest = withBase(next.path) + location.search + (next.hash ? `#${next.hash}` : '')
    if (next.path === path) {
      history.replaceState(history.state, '', dest)
      const target = next.hash ? document.getElementById(next.hash) : null
      if (target) window.scrollTo(0, window.scrollY + target.getBoundingClientRect().top - getScrollOffset() + parseInt(getComputedStyle(target).paddingTop, 10))
      else window.scrollTo(0, 0)
      return
    }
    location.replace(dest)
  },
  { immediate: true },
)
</script>

<template>
  <DefaultTheme.Layout>
    <template #nav-bar-content-after>
      <NameChip placement="bar" />
    </template>
    <template #nav-screen-content-after>
      <NameChip placement="screen" />
    </template>
    <template #sidebar-nav-after>
      <p class="site-build-stamp-wrap">
        <time class="site-build-stamp" :datetime="siteBuildIso">
          {{ siteBuildEt }}
        </time>
      </p>
    </template>
    <template #layout-bottom>
      <RootsTableSort />
    </template>
  </DefaultTheme.Layout>
</template>
