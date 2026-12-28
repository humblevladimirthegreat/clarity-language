/** The token estimate every size figure uses: a quarter of the character count. */
export const tokensOf = (s: string): number => Math.round(s.length / 4);
