import { Registry } from "../util/Registry";
import { BucketSort } from "./distribution/BucketSort";
import { CountingSort } from "./distribution/CountingSort";
import { RadixSort } from "./distribution/RadixSort";
import { BitonicSort } from "./efficient/BitonicSort";
import { HeapSort } from "./efficient/HeapSort";
import { IntroSort } from "./efficient/IntroSort";
import { MergeSort } from "./efficient/MergeSort";
import { LastElementPivot, MedianOfThreePivot, RandomPivot } from "./efficient/quick/PivotStrategy";
import { QuickSort } from "./efficient/quick/QuickSort";
import { ThreeWayQuickSort } from "./efficient/quick/ThreeWayQuickSort";
import { ShellSort } from "./efficient/ShellSort";
import { TimSort } from "./efficient/TimSort";
import { BubbleSort } from "./simple/BubbleSort";
import { CocktailShakerSort } from "./simple/CocktailShakerSort";
import { CombSort } from "./simple/CombSort";
import { CycleSort } from "./simple/CycleSort";
import { GnomeSort } from "./simple/GnomeSort";
import { InsertionSort } from "./simple/InsertionSort";
import { OddEvenSort } from "./simple/OddEvenSort";
import { PancakeSort } from "./simple/PancakeSort";
import { SelectionSort } from "./simple/SelectionSort";
import type { SortAlgorithm } from "./SortAlgorithm";

export type AlgorithmRegistry = Registry<SortAlgorithm>;

/**
 * Adding an algorithm is one class plus one line here. Registration order
 * is display order, so keep each family together.
 */
export function createAlgorithmRegistry(): AlgorithmRegistry {
  return (
    new Registry<SortAlgorithm>("algorithm")
      // Simple
      .register(new BubbleSort())
      .register(new CocktailShakerSort())
      .register(new OddEvenSort())
      .register(new CombSort())
      .register(new GnomeSort())
      .register(new SelectionSort())
      .register(new InsertionSort())
      .register(new CycleSort())
      .register(new PancakeSort())
      // Efficient
      .register(new ShellSort())
      .register(new MergeSort())
      .register(new TimSort())
      .register(new QuickSort(new LastElementPivot()))
      .register(new QuickSort(new RandomPivot()))
      .register(new QuickSort(new MedianOfThreePivot()))
      .register(new ThreeWayQuickSort(new RandomPivot()))
      .register(new IntroSort(new MedianOfThreePivot()))
      .register(new HeapSort())
      .register(new BitonicSort())
      // Distribution
      .register(new CountingSort())
      .register(new BucketSort())
      .register(new RadixSort())
  );
}

export type { AlgorithmFamily, AlgorithmInfo, Complexity, SortContext } from "./SortAlgorithm";
export { FAMILY_LABELS, SortAlgorithm } from "./SortAlgorithm";
