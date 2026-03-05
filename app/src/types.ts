export type AlgorithmName =
  | 'bubble'
  | 'selection'
  | 'insertion'
  | 'merge'
  | 'quick'
  | 'heap';

export interface SortStep {
  array: number[];
  comparing: number[];
  swapping: number[];
  sorted: number[];
  done: boolean;
  comparisons: number;
  swaps: number;
}

export interface RacerState {
  name: AlgorithmName;
  label: string;
  color: string;
  steps: SortStep[];
  currentStep: number;
  finished: boolean;
  finishOrder?: number;
}

export type ArrayOrder = 'random' | 'reversed' | 'nearly';
