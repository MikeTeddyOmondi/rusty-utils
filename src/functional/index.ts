/**
 * Functional programming utilities inspired by Rust and functional languages.
 *
 * Where a direct Rust equivalent exists it is noted in the JSDoc.
 */

import { Option, some, none } from '../option/index.js';

// ─── pipe ────────────────────────────────────────────────────────────────────

/**
 * Applies functions from **left to right**, threading the value through each.
 * Fully typed for up to 9 steps.
 *
 * **Rust (approximate):** no built-in; resembles method-chaining on iterators.
 *
 * @example
 * const result = pipe(
 *   [1, 2, 3],
 *   arr => arr.filter(n => n > 1),  // number[]
 *   arr => arr.map(n => n * 2),     // number[]
 *   arr => arr.join(', ')           // string  ← TypeScript infers this
 * );
 */
export function pipe<A>(value: A): A;
export function pipe<A, B>(value: A, f1: (a: A) => B): B;
export function pipe<A, B, C>(value: A, f1: (a: A) => B, f2: (b: B) => C): C;
export function pipe<A, B, C, D>(value: A, f1: (a: A) => B, f2: (b: B) => C, f3: (c: C) => D): D;
export function pipe<A, B, C, D, E>(value: A, f1: (a: A) => B, f2: (b: B) => C, f3: (c: C) => D, f4: (d: D) => E): E;
export function pipe<A, B, C, D, E, F>(value: A, f1: (a: A) => B, f2: (b: B) => C, f3: (c: C) => D, f4: (d: D) => E, f5: (e: E) => F): F;
export function pipe<A, B, C, D, E, F, G>(value: A, f1: (a: A) => B, f2: (b: B) => C, f3: (c: C) => D, f4: (d: D) => E, f5: (e: E) => F, f6: (f: F) => G): G;
export function pipe<A, B, C, D, E, F, G, H>(value: A, f1: (a: A) => B, f2: (b: B) => C, f3: (c: C) => D, f4: (d: D) => E, f5: (e: E) => F, f6: (f: F) => G, f7: (g: G) => H): H;
export function pipe<A, B, C, D, E, F, G, H, I>(value: A, f1: (a: A) => B, f2: (b: B) => C, f3: (c: C) => D, f4: (d: D) => E, f5: (e: E) => F, f6: (f: F) => G, f7: (g: G) => H, f8: (h: H) => I): I;
export function pipe<A, B, C, D, E, F, G, H, I, J>(value: A, f1: (a: A) => B, f2: (b: B) => C, f3: (c: C) => D, f4: (d: D) => E, f5: (e: E) => F, f6: (f: F) => G, f7: (g: G) => H, f8: (h: H) => I, f9: (i: I) => J): J;
export function pipe(value: unknown, ...fns: Array<(x: unknown) => unknown>): unknown {
  return fns.reduce((acc, fn) => fn(acc), value);
}

// ─── compose ─────────────────────────────────────────────────────────────────

/**
 * Applies functions from **right to left** (mathematical composition).
 * Fully typed for up to 5 steps.
 *
 * @example
 * const process = compose(
 *   (n: number) => n.toFixed(2),  // applied last  → string
 *   (n: number) => n * 1.1,       // applied first → number
 * );
 * process(100); // "110.00"
 */
export function compose<A, B>(f1: (a: A) => B): (a: A) => B;
export function compose<A, B, C>(f2: (b: B) => C, f1: (a: A) => B): (a: A) => C;
export function compose<A, B, C, D>(f3: (c: C) => D, f2: (b: B) => C, f1: (a: A) => B): (a: A) => D;
export function compose<A, B, C, D, E>(f4: (d: D) => E, f3: (c: C) => D, f2: (b: B) => C, f1: (a: A) => B): (a: A) => E;
export function compose<A, B, C, D, E, F>(f5: (e: E) => F, f4: (d: D) => E, f3: (c: C) => D, f2: (b: B) => C, f1: (a: A) => B): (a: A) => F;
export function compose(...fns: Array<(x: unknown) => unknown>) {
  return (value: unknown) => fns.reduceRight((acc, fn) => fn(acc), value);
}

// ─── Currying ─────────────────────────────────────────────────────────────────

/**
 * Curries a binary function.
 *
 * **Rust (approximate):** `|a| move |b| f(a, b)`
 */
export const curry2 = <A, B, C>(fn: (a: A, b: B) => C) =>
  (a: A) => (b: B): C => fn(a, b);

/**
 * Curries a ternary function.
 *
 * **Rust (approximate):** `|a| move |b| move |c| f(a, b, c)`
 */
export const curry3 = <A, B, C, D>(fn: (a: A, b: B, c: C) => D) =>
  (a: A) => (b: B) => (c: C): D => fn(a, b, c);

/**
 * Partially applies a function with the given arguments.
 */
export const partial = <T extends unknown[], U>(
  fn: (...args: T) => U,
  ...partialArgs: Partial<T>
) => (...remainingArgs: unknown[]): U =>
  fn(...([...partialArgs, ...remainingArgs] as T));

// ─── Basic combinators ────────────────────────────────────────────────────────

/**
 * Returns its argument unchanged.
 *
 * **Rust:** `std::convert::identity`
 */
export const identity = <T>(value: T): T => value;

/**
 * Returns a function that always returns `value`.
 *
 * **Rust (approximate):** `|_| constant_value`
 */
export const constant = <T>(value: T) => (): T => value;

/**
 * Swaps the arguments of a binary function.
 *
 * **Rust (approximate):** `|b, a| fn(a, b)`
 */
export const flip = <A, B, C>(fn: (a: A, b: B) => C) =>
  (b: B, a: A): C => fn(a, b);

// ─── Performance helpers ──────────────────────────────────────────────────────

/**
 * Returns a memoized version of `fn`, caching results by serialised arguments.
 */
export const memoize = <T extends unknown[], U>(
  fn: (...args: T) => U,
  keyFn: (...args: T) => string = (...args) => JSON.stringify(args)
): ((...args: T) => U) => {
  const cache = new Map<string, U>();
  return (...args: T): U => {
    const key = keyFn(...args);
    if (cache.has(key)) return cache.get(key)!;
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
};

/**
 * Returns a debounced version of `fn` that delays invocation by `delay` ms.
 */
export const debounce = <T extends unknown[]>(
  fn: (...args: T) => void,
  delay: number
): ((...args: T) => void) => {
  let id: ReturnType<typeof setTimeout>;
  return (...args: T): void => {
    clearTimeout(id);
    id = setTimeout(() => fn(...args), delay);
  };
};

/**
 * Returns a throttled version of `fn`, invokable at most once per `interval` ms.
 */
export const throttle = <T extends unknown[]>(
  fn: (...args: T) => void,
  interval: number
): ((...args: T) => void) => {
  let last = 0;
  return (...args: T): void => {
    const now = Date.now();
    if (now - last >= interval) {
      last = now;
      fn(...args);
    }
  };
};

// ─── Array helpers ────────────────────────────────────────────────────────────

/** Returns a filter function bound to a predicate. */
export const createFilter = <T>(predicate: (item: T) => boolean) =>
  (items: readonly T[]): T[] => items.filter(predicate);

/** Returns a mapper function bound to a transform. */
export const createMapper = <T, U>(transform: (item: T) => U) =>
  (items: readonly T[]): U[] => items.map(transform);

/** Returns a reducer function bound to a reducer and initial value. */
export const createReducer = <T, U>(reducer: (acc: U, item: T) => U, initial: U) =>
  (items: readonly T[]): U => items.reduce(reducer, initial);

/**
 * Splits `array` into chunks of `size`.
 *
 * **Rust:** `slice.chunks(size)`
 */
export const chunk = <T>(array: readonly T[], size: number): T[][] => {
  if (size <= 0) return [];
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

/**
 * Groups array elements by the key returned by `keyFn`.
 *
 * **Rust (approximate):** fold into `HashMap`
 */
export const groupBy = <T, K extends PropertyKey>(
  array: readonly T[],
  keyFn: (item: T) => K
): Record<K, T[]> =>
  array.reduce((groups, item) => {
    const key = keyFn(item);
    (groups[key] = groups[key] ?? []).push(item);
    return groups;
  }, {} as Record<K, T[]>);

/**
 * Returns an array with duplicate values removed.
 *
 * **Rust:** `items.iter().collect::<HashSet<_>>()`
 */
export const unique = <T>(array: readonly T[]): T[] => [...new Set(array)];

/**
 * Returns an array with duplicates removed, comparing by `keyFn`.
 */
export const uniqueBy = <T, K>(array: readonly T[], keyFn: (item: T) => K): T[] => {
  const seen = new Set<K>();
  return array.filter(item => {
    const key = keyFn(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

/**
 * Zips two arrays into an array of tuples, stopping at the shorter length.
 *
 * **Rust:** `a.iter().zip(b.iter())`
 */
export const zip = <T, U>(a: readonly T[], b: readonly U[]): Array<[T, U]> => {
  const len = Math.min(a.length, b.length);
  const result: Array<[T, U]> = [];
  for (let i = 0; i < len; i++) result.push([a[i], b[i]]);
  return result;
};

/**
 * Partitions an array into `[truthy[], falsy[]]` based on `predicate`.
 *
 * **Rust:** `iter.partition(|v| predicate(v))`
 */
export const partition = <T>(
  array: readonly T[],
  predicate: (item: T) => boolean
): [T[], T[]] => {
  const truthy: T[] = [];
  const falsy: T[] = [];
  for (const item of array) {
    (predicate(item) ? truthy : falsy).push(item);
  }
  return [truthy, falsy];
};

/**
 * Generates a range of numbers.
 *
 * **Rust:** `(start..end).step_by(step).collect::<Vec<_>>()`
 */
export const range = (start: number, end?: number, step = 1): number[] => {
  if (end === undefined) { end = start; start = 0; }
  const result: number[] = [];
  for (let i = start; i < end; i += step) result.push(i);
  return result;
};

// ─── Safe accessors ───────────────────────────────────────────────────────────

/**
 * Returns `Some(array[index])` or `None` if out of bounds.
 *
 * **Rust:** `slice.get(index)` → `Option<&T>`
 */
export const safeGet = <T>(array: readonly T[], index: number): Option<T> =>
  index >= 0 && index < array.length ? some(array[index]) : none;

/**
 * Returns `Some(obj[key])` or `None` if the property is `null`/`undefined`.
 *
 * **Rust (approximate):** `map.get(&key)` → `Option<&V>`
 */
export const safeProp = <T, K extends keyof T>(
  obj: T,
  key: K
): Option<NonNullable<T[K]>> => {
  const v = obj[key];
  return v != null ? some(v as NonNullable<T[K]>) : none;
};

/**
 * Parses a JSON string, returning `Some(parsed)` or `None` on failure.
 *
 * **Rust (approximate):** `serde_json::from_str(&s).ok()` → `Option<T>`
 */
export const safeJsonParse = <T = unknown>(json: string): Option<T> => {
  try {
    return some(JSON.parse(json) as T);
  } catch {
    return none;
  }
};
