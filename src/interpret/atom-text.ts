// The text of a solver atom, taken apart: no solver is loaded here, so the row checks read a template with it too.

/** Split `f(a,g(b),"c,d")` into its name and top-level arguments. */
export function splitAtom(atom: string): { name: string; args: string[] } {
  const open = atom.indexOf("(");
  if (open < 0) return { name: atom, args: [] };
  const args: string[] = [];
  let depth = 0;
  let quoted = false;
  let start = open + 1;
  for (let i = open + 1; i < atom.length - 1; i++) {
    const ch = atom[i]!;
    if (quoted) {
      if (ch === "\\") i++;
      else if (ch === '"') quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === "," && depth === 0) {
      args.push(atom.slice(start, i));
      start = i + 1;
    }
  }
  args.push(atom.slice(start, atom.length - 1));
  return { name: atom.slice(0, open), args };
}
