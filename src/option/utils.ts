import { Option, some, none, isSome, isNone, AsyncOption } from './types.js';

/**
 * Maps an `Option<T>` to `Option<U>` by applying `fn` to the contained value.
 *
 * **Rust:** `option.map(|v| fn(v))`
 */
export const map = <T, U>(
  option: Option<T>,
  fn: (value: T) => U
): Option<U> =>
  isSome(option) ? some(fn(option.value)) : none;

/**
 * Returns `None` if the option is `None`, otherwise calls `fn` with the
 * wrapped value and returns the result.
 *
 * **Rust:** `option.and_then(|v| fn(v))`
 */
export const andThen = <T, U>(
  option: Option<T>,
  fn: (value: T) => Option<U>
): Option<U> =>
  isSome(option) ? fn(option.value) : none;

/**
 * Returns the option if it contains a value, otherwise calls `fn`.
 *
 * **Rust:** `option.or_else(|| fn())`
 */
export const orElse = <T>(
  option: Option<T>,
  fn: () => Option<T>
): Option<T> =>
  isSome(option) ? option : fn();

/**
 * Returns the contained `Some` value or throws if `None`.
 *
 * **Rust:** `option.unwrap()`
 *
 * ⚠️ Prefer `unwrapOr` or `unwrapOrElse` for safe access.
 */
export const unwrap = <T>(option: Option<T>): T => {
  if (isSome(option)) return option.value;
  throw new Error('unwrap() called on None');
};

/**
 * Returns the contained `Some` value or a provided default.
 *
 * **Rust:** `option.unwrap_or(default)`
 */
export const unwrapOr = <T>(option: Option<T>, defaultValue: T): T =>
  isSome(option) ? option.value : defaultValue;

/**
 * Returns the contained `Some` value or computes it from `fn`.
 *
 * **Rust:** `option.unwrap_or_else(|| fn())`
 */
export const unwrapOrElse = <T>(option: Option<T>, fn: () => T): T =>
  isSome(option) ? option.value : fn();

/**
 * Returns the contained `Some` value or throws with `message` if `None`.
 *
 * **Rust:** `option.expect("message")`
 */
export const expect = <T>(option: Option<T>, message: string): T => {
  if (isSome(option)) return option.value;
  throw new Error(message);
};

/**
 * Returns `None` if the option is `None`, otherwise calls `predicate`
 * with the wrapped value and returns `Some(value)` if true, else `None`.
 *
 * **Rust:** `option.filter(|v| predicate(v))`
 */
export const filter = <T>(
  option: Option<T>,
  predicate: (value: T) => boolean
): Option<T> =>
  isSome(option) && predicate(option.value) ? option : none;

/**
 * Pattern match over an `Option`, handling both `Some` and `None` branches.
 *
 * **Rust:**
 * ```rust
 * match option {
 *   Some(v) => some_handler(v),
 *   None    => none_handler(),
 * }
 * ```
 */
export const match = <T, R>(
  option: Option<T>,
  patterns: {
    some: (value: T) => R;
    none: () => R;
  }
): R =>
  isSome(option) ? patterns.some(option.value) : patterns.none();

/**
 * Combines two `Option`s with a function.
 * Returns `Some` only if both are `Some`.
 *
 * **Rust:** `option1.zip(option2).map(|(a, b)| fn(a, b))`
 */
export const map2 = <T, U, V>(
  option1: Option<T>,
  option2: Option<U>,
  fn: (value1: T, value2: U) => V
): Option<V> =>
  isSome(option1) && isSome(option2)
    ? some(fn(option1.value, option2.value))
    : none;

/**
 * Combines three `Option`s with a function.
 * Returns `Some` only if all three are `Some`.
 */
export const map3 = <T, U, V, W>(
  option1: Option<T>,
  option2: Option<U>,
  option3: Option<V>,
  fn: (value1: T, value2: U, value3: V) => W
): Option<W> =>
  isSome(option1) && isSome(option2) && isSome(option3)
    ? some(fn(option1.value, option2.value, option3.value))
    : none;

/**
 * Collects an array of `Option<T>` into `Option<T[]>`.
 * Returns `None` if any element is `None`.
 *
 * **Rust:** `options.into_iter().collect::<Option<Vec<_>>>()`
 */
export const combine = <T>(options: Option<T>[]): Option<T[]> => {
  const values: T[] = [];
  for (const opt of options) {
    if (isNone(opt)) return none;
    values.push(opt.value);
  }
  return some(values);
};

/**
 * Returns the first `Some` value found in an array of `Option`s.
 *
 * **Rust (approximate):** `options.iter().find(|o| o.is_some()).copied()`
 */
export const findSome = <T>(options: Option<T>[]): Option<T> => {
  for (const opt of options) {
    if (isSome(opt)) return opt;
  }
  return none;
};

/**
 * Collects only the `Some` values from an array of `Option`s.
 *
 * **Rust:** `options.into_iter().flatten().collect::<Vec<_>>()`
 */
export const collectSome = <T>(options: Option<T>[]): T[] =>
  options.flatMap(opt => isSome(opt) ? [opt.value] : []);

// ─── Async variants ───────────────────────────────────────────────────────────

/** Async version of `map`. */
export const mapAsync = async <T, U>(
  option: AsyncOption<T>,
  fn: (value: T) => U | Promise<U>
): AsyncOption<U> => {
  const resolved = await option;
  if (isSome(resolved)) return some(await fn(resolved.value));
  return none;
};

/** Async version of `andThen`. */
export const andThenAsync = async <T, U>(
  option: AsyncOption<T>,
  fn: (value: T) => AsyncOption<U>
): AsyncOption<U> => {
  const resolved = await option;
  return isSome(resolved) ? fn(resolved.value) : none;
};

/** Async version of `combine`. */
export const combineAsync = async <T>(
  options: AsyncOption<T>[]
): AsyncOption<T[]> =>
  combine(await Promise.all(options));
