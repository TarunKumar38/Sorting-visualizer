import { Registry } from "../util/Registry";
import {
  FewUniqueInput,
  NearlySortedInput,
  RandomInput,
  ReversedInput,
  SortedInput,
  type InputGenerator,
} from "./InputGenerator";

export type InputRegistry = Registry<InputGenerator>;

export function createInputRegistry(): InputRegistry {
  return new Registry<InputGenerator>("input")
    .register(new RandomInput())
    .register(new NearlySortedInput())
    .register(new ReversedInput())
    .register(new SortedInput())
    .register(new FewUniqueInput());
}

export type { InputGenerator } from "./InputGenerator";
export { reversed, shuffled } from "./transforms";
