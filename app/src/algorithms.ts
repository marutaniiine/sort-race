import type { SortStep } from './types';

function makeStep(
  array: number[],
  comparing: number[],
  swapping: number[],
  sorted: number[],
  done: boolean,
  comparisons: number,
  swaps: number
): SortStep {
  return { array: [...array], comparing, swapping, sorted: [...sorted], done, comparisons, swaps };
}

export function bubbleSort(initial: number[]): SortStep[] {
  const steps: SortStep[] = [];
  const arr = [...initial];
  const sorted: number[] = [];
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      comparisons++;
      steps.push(makeStep(arr, [j, j + 1], [], sorted, false, comparisons, swaps));
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps++;
        steps.push(makeStep(arr, [], [j, j + 1], sorted, false, comparisons, swaps));
      }
    }
    sorted.unshift(n - 1 - i);
  }
  sorted.unshift(0);
  steps.push(makeStep(arr, [], [], sorted, true, comparisons, swaps));
  return steps;
}

export function selectionSort(initial: number[]): SortStep[] {
  const steps: SortStep[] = [];
  const arr = [...initial];
  const sorted: number[] = [];
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;

  for (let i = 0; i < n; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      comparisons++;
      steps.push(makeStep(arr, [minIdx, j], [], sorted, false, comparisons, swaps));
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      swaps++;
      steps.push(makeStep(arr, [], [i, minIdx], sorted, false, comparisons, swaps));
    }
    sorted.push(i);
  }
  steps.push(makeStep(arr, [], [], sorted, true, comparisons, swaps));
  return steps;
}

export function insertionSort(initial: number[]): SortStep[] {
  const steps: SortStep[] = [];
  const arr = [...initial];
  const sorted: number[] = [0];
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;

  for (let i = 1; i < n; i++) {
    let j = i;
    while (j > 0) {
      comparisons++;
      steps.push(makeStep(arr, [j - 1, j], [], sorted, false, comparisons, swaps));
      if (arr[j] < arr[j - 1]) {
        [arr[j], arr[j - 1]] = [arr[j - 1], arr[j]];
        swaps++;
        steps.push(makeStep(arr, [], [j, j - 1], sorted, false, comparisons, swaps));
        j--;
      } else {
        break;
      }
    }
    sorted.push(i);
  }
  steps.push(makeStep(arr, [], [], Array.from({ length: n }, (_, i) => i), true, comparisons, swaps));
  return steps;
}

export function mergeSort(initial: number[]): SortStep[] {
  const steps: SortStep[] = [];
  const arr = [...initial];
  let comparisons = 0;
  let swaps = 0;

  function merge(arr: number[], left: number, mid: number, right: number) {
    const leftArr = arr.slice(left, mid + 1);
    const rightArr = arr.slice(mid + 1, right + 1);
    let i = 0, j = 0, k = left;
    while (i < leftArr.length && j < rightArr.length) {
      comparisons++;
      steps.push(makeStep(arr, [left + i, mid + 1 + j], [], [], false, comparisons, swaps));
      if (leftArr[i] <= rightArr[j]) {
        arr[k] = leftArr[i]; i++;
      } else {
        arr[k] = rightArr[j]; j++;
        swaps++;
      }
      steps.push(makeStep(arr, [], [k], [], false, comparisons, swaps));
      k++;
    }
    while (i < leftArr.length) { arr[k] = leftArr[i]; i++; k++; }
    while (j < rightArr.length) { arr[k] = rightArr[j]; j++; k++; }
  }

  function sort(arr: number[], left: number, right: number) {
    if (left < right) {
      const mid = Math.floor((left + right) / 2);
      sort(arr, left, mid);
      sort(arr, mid + 1, right);
      merge(arr, left, mid, right);
    }
  }

  sort(arr, 0, arr.length - 1);
  steps.push(makeStep(arr, [], [], Array.from({ length: arr.length }, (_, i) => i), true, comparisons, swaps));
  return steps;
}

export function quickSort(initial: number[]): SortStep[] {
  const steps: SortStep[] = [];
  const arr = [...initial];
  let comparisons = 0;
  let swaps = 0;

  function partition(arr: number[], low: number, high: number): number {
    const pivot = arr[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
      comparisons++;
      steps.push(makeStep(arr, [j, high], [], [], false, comparisons, swaps));
      if (arr[j] <= pivot) {
        i++;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        swaps++;
        steps.push(makeStep(arr, [], [i, j], [], false, comparisons, swaps));
      }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    swaps++;
    steps.push(makeStep(arr, [], [i + 1, high], [], false, comparisons, swaps));
    return i + 1;
  }

  function sort(arr: number[], low: number, high: number) {
    if (low < high) {
      const pi = partition(arr, low, high);
      sort(arr, low, pi - 1);
      sort(arr, pi + 1, high);
    }
  }

  sort(arr, 0, arr.length - 1);
  steps.push(makeStep(arr, [], [], Array.from({ length: arr.length }, (_, i) => i), true, comparisons, swaps));
  return steps;
}

export function heapSort(initial: number[]): SortStep[] {
  const steps: SortStep[] = [];
  const arr = [...initial];
  const sorted: number[] = [];
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;

  function heapify(arr: number[], n: number, i: number) {
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < n) {
      comparisons++;
      steps.push(makeStep(arr, [largest, l], [], sorted, false, comparisons, swaps));
      if (arr[l] > arr[largest]) largest = l;
    }
    if (r < n) {
      comparisons++;
      steps.push(makeStep(arr, [largest, r], [], sorted, false, comparisons, swaps));
      if (arr[r] > arr[largest]) largest = r;
    }
    if (largest !== i) {
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      swaps++;
      steps.push(makeStep(arr, [], [i, largest], sorted, false, comparisons, swaps));
      heapify(arr, n, largest);
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(arr, n, i);
  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    swaps++;
    sorted.push(i);
    steps.push(makeStep(arr, [], [0, i], sorted, false, comparisons, swaps));
    heapify(arr, i, 0);
  }
  sorted.push(0);
  steps.push(makeStep(arr, [], [], sorted, true, comparisons, swaps));
  return steps;
}
