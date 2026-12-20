/**
 * Hovering a pronoun outlines its antecedents (docs/meta/structure-highlighting.md#grammar-pages): the pronoun's
 * `data-to` names the `data-ab-id` of each, which the build wrote on a grammar page and the Inspect page's viewer
 * writes in its passage (ids `gv1`, `gv2`, …, apart from the build's). No parser is loaded. It only listens, so the
 * viewer's own hover and click on the same word still work.
 */
export function installPronounHover(root: Document): void {
  let lit: Element[] = []
  root.addEventListener('mouseover', (event) => {
    for (const el of lit) el.classList.remove('ab-lit')
    lit = []
    const target = event.target instanceof Element ? event.target : null
    const pronoun = target?.closest<HTMLElement>('.ab-pronoun[data-to]')
    if (!pronoun) return
    for (const id of (pronoun.dataset['to'] ?? '').split(' ').filter(Boolean)) {
      for (const el of root.querySelectorAll(`[data-ab-id="${id}"]`)) {
        el.classList.add('ab-lit')
        lit.push(el)
      }
    }
  })
}
