/**
 * Registry pattern: a typed lookup of interchangeable strategies by id.
 * New algorithms or input presets are added by registering them; nothing
 * that consumes the registry changes (open/closed principle).
 */
export interface Identifiable {
  readonly id: string;
}

export class Registry<T extends Identifiable> {
  private readonly items = new Map<string, T>();
  private readonly kind: string;

  constructor(kind: string) {
    this.kind = kind;
  }

  register(item: T): this {
    if (this.items.has(item.id)) throw new Error(`Duplicate ${this.kind} id "${item.id}"`);
    this.items.set(item.id, item);
    return this;
  }

  has(id: string): boolean {
    return this.items.has(id);
  }

  get(id: string): T {
    const item = this.items.get(id);
    if (!item) throw new Error(`Unknown ${this.kind} "${id}"`);
    return item;
  }

  list(): T[] {
    return [...this.items.values()];
  }
}
