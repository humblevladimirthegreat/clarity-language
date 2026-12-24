import { defineAsyncComponent, type AsyncComponentLoader } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import './custom.css'
import './highlight.css'
import { installPronounHover } from './highlight-hover.ts'
import Layout from './Layout.vue'
import IpaPlay from '../components/IpaPlay.vue'
import NameHelper from '../components/NameHelper.vue'
import PageBreak from '../components/PageBreak.vue'
import PrintButton from '../components/PrintButton.vue'
import SelfCode from '../components/SelfCode.vue'
import SelfGloss from '../components/SelfGloss.vue'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('IpaPlay', IpaPlay)
    app.component('NameHelper', NameHelper)
    app.component('PageBreak', PageBreak)
    app.component('PrintButton', PrintButton)
    app.component('SelfCode', SelfCode)
    app.component('SelfGloss', SelfGloss)
    if (!import.meta.env.SSR) installPronounHover(document)
    // The tools load as separate chunks, so a page fetches only the engines and data its own tools need.
    const tools: Record<string, AsyncComponentLoader> = {
      AgebenFlashcards: () => import('../components/AgebenFlashcards.vue'),
      AgebenInspect: () => import('../components/AgebenInspect.vue'),
      ArgumentMap: () => import('../components/ArgumentMap.vue'),
      ClaritishEditor: () => import('../components/ClaritishEditor.vue'),
      ClaritishFlashcards: () => import('../components/ClaritishFlashcards.vue'),
      DigitPegs: () => import('../components/DigitPegs.vue'),
      EnglishHelper: () => import('../components/EnglishHelper.vue'),
      FingerCode: () => import('../components/FingerCode.vue'),
      GlossViewer: () => import('../components/GlossViewer.vue'),
      LexiconSearch: () => import('../components/LexiconSearch.vue'),
      NameRespell: () => import('../components/NameRespell.vue'),
      PassageSearch: () => import('../components/PassageSearch.vue'),
      PitchDrill: () => import('../components/PitchDrill.vue'),
      WizardSandbox: () => import('../components/WizardSandbox.vue'),
    }
    for (const [name, load] of Object.entries(tools)) app.component(name, defineAsyncComponent(load))
  },
} satisfies Theme
