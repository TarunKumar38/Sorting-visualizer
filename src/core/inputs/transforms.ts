import { fisherYates, type Rng } from "../util/rng";

export const shuffled = (values: readonly number[], rng: Rng): number[] =>
  fisherYates(values.slice(), rng);

export const reversed = (values: readonly number[]): number[] => values.slice().reverse();
