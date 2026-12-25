/** A pseudocode line, optionally tagged so steps can point at it by name. */
export type CodeLine<Tag extends string> = string | readonly [tag: Tag, text: string];

/**
 * Line numbers a shared helper needs. A helper asks for, say,
 * `LineMap<"compare" | "swap">`, and passing `this.pseudocode.at` only
 * compiles if the algorithm's pseudocode tags those lines.
 */
export type LineMap<Tag extends string> = Readonly<Record<Tag, number>>;

/**
 * Pseudocode shown next to the bars. Lines are tagged by name so an
 * algorithm writes `arr.compare(i, j, L.compare)` instead of a raw line
 * number that silently breaks when a line is added.
 *
 *   const code = new Pseudocode(["for i ...", ["compare", "  if a[j] > a[j+1]:"]]);
 *   code.at.compare // 1, typed: only declared tags compile
 */
export class Pseudocode<const Tag extends string = string> {
  readonly lines: readonly string[];
  readonly at: Readonly<Record<Tag, number>>;

  constructor(source: readonly CodeLine<Tag>[]) {
    const at = {} as Record<Tag, number>;
    this.lines = source.map((line, index) => {
      if (typeof line === "string") return line;
      const [tag, text] = line;
      if (tag in at) throw new Error(`Duplicate pseudocode tag "${tag}"`);
      at[tag] = index;
      return text;
    });
    this.at = at;
  }
}
