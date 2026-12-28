/** How a heading of a page that GitHub renders reads as text, and the id GitHub gives it. */

/** A heading's text as rendered: links as their text, with no code marks, emphasis or HTML tags. */
export function headingText(raw: string): string {
  return raw.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "").replace(/<[^>]+>/g, "").trim();
}

/** GitHub's heading slug (github-slugger): lowercase, punctuation dropped, each space a hyphen. */
export function githubSlug(title: string): string {
  return title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "").replace(/ /g, "-");
}
