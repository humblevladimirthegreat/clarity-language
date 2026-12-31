/**
 * A crude English stem, the same on both sides of a lookup (a row's cue and the input's word): it only has to make
 * *walks*, *walked* and *walking* meet, so a wrong stem costs nothing as long as both sides get it.
 */
export function stem(word: string): string {
  let w = word.toLowerCase().replace(/['’]s?$/, "");
  if (w.length > 4 && w.endsWith("ies")) w = `${w.slice(0, -3)}y`;
  else if (w.length > 4 && /(?:ss|sh|ch|x|z)es$/.test(w)) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !/(?:ss|us|is)$/.test(w)) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith("ing")) w = undouble(w.slice(0, -3));
  else if (w.length > 4 && w.endsWith("ed")) w = undouble(w.slice(0, -2));
  return w.length > 3 && w.endsWith("e") ? w.slice(0, -1) : w;
}

/** *runn* → *run*; a double that ends the word itself (*fall*, *kiss*) stays. */
function undouble(w: string): string {
  return /([bdgmnprt])\1$/.test(w) ? w.slice(0, -1) : w;
}
