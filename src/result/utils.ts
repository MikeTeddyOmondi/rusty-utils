import { Result, ok, err, isOk, isErr, AsyncResult } from './types.js';

/**
 * Maps a `Result<T, E>` to `Result<U, E>` by applying `fn` to the
 * contained `Ok` value, leaving `Err` untouched.
 *
 * **Rust:** `result.map(|v| fn(v))`
 */
export const map = <T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => U
): Result<U, E> =>
  isOk(result) ? ok(fn(result.value)) : result;

/**
 * Maps a `Result<T, E>` to `Result<T, F>` by applying `fn` to the
 * contained `Err` value, leaving `Ok` untouched.
 *
 * **Rust:** `result.map_err(|e| fn(e))`
 */
export const mapErr = <T, E, F>(
  result: Result<T, E>,
  fn: (error: E) => F
): Result<T, F> =>
  isErr(result) ? err(fn(result.error)) : result;

/**
 * Calls `fn` if the result is `Ok`, otherwise returns the `Err` unchanged.
 *
 * **Rust:** `result.and_then(|v| fn(v))`
 */
export const andThen = <T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => Result<U, E>
): Result<U, E> =>
  isOk(result) ? fn(result.value) : result;

/**
 * Calls `fn` if the result is `Err`, otherwise returns the `Ok` unchanged.
 *
 * **Rust:** `result.or_else(|e| fn(e))`
 */
export const orElse = <T, E, F>(
  result: Result<T, E>,
  fn: (error: E) => Result<T, F>
): Result<T, F> =>
  isErr(result) ? fn(result.error) : result;

/**
 * Returns the contained `Ok` value or throws if `Err`.
 *
 * **Rust:** `result.unwrap()`
 *
 * ⚠️ Prefer `unwrapOr` or `unwrapOrElse` for safe access.
 */
export const unwrap = <T, E>(result: Result<T, E>): T => {
  if (isOk(result)) return result.value;
  const e = result.error;
  throw e instanceof Error
    ? e
    : new Error(`unwrap() called on Err: ${JSON.stringify(e)}`);
};

/**
 * Returns the contained `Ok` value or the provided default.
 *
 * **Rust:** `result.unwrap_or(default)`
 */
export const unwrapOr = <T, E>(result: Result<T, E>, defaultValue: T): T =>
  isOk(result) ? result.value : defaultValue;

/**
 * Returns the contained `Ok` value or computes it from `fn`.
 *
 * **Rust:** `result.unwrap_or_else(|e| fn(e))`
 */
export const unwrapOrElse = <T, E>(
  result: Result<T, E>,
  fn: (error: E) => T
): T =>
  isOk(result) ? result.value : fn(result.error);

/**
 * Returns the contained `Ok` value or throws with `message` if `Err`.
 *
 * **Rust:** `result.expect("message")`
 */
export const expect = <T, E>(result: Result<T, E>, message: string): T => {
  if (isOk(result)) return result.value;
  throw new Error(message);
};

/**
 * Pattern match over a `Result`, handling both `Ok` and `Err` branches.
 *
 * **Rust:**
 * ```rust
 * match result {
 *   Ok(v)  => ok_handler(v),
 *   Err(e) => err_handler(e),
 * }
 * ```
 */
export const match = <T, E, R>(
  result: Result<T, E>,
  patterns: {
    ok:  (value: T) => R;
    err: (error: E) => R;
  }
): R =>
  isOk(result) ? patterns.ok(result.value) : patterns.err(result.error);

/**
 * Keeps `Ok` only if `predicate` holds; converts to `Err` via `errorFn` otherwise.
 *
 * **Rust (approximate):** `result.ok().filter(predicate)`
 */
export const filter = <T, E>(
  result: Result<T, E>,
  predicate: (value: T) => boolean,
  errorFn: (value: T) => E
): Result<T, E> => {
  if (isOk(result)) {
    return predicate(result.value) ? result : err(errorFn(result.value));
  }
  return result;
};

/**
 * Collects an array of `Result<T, E>` into `Result<T[], E>`.
 * Returns the first `Err` encountered, or `Ok` with all values.
 *
 * **Rust:** `results.into_iter().collect::<Result<Vec<_>, _>>()`
 */
export const combine = <T, E>(results: Result<T, E>[]): Result<T[], E> => {
  const values: T[] = [];
  for (const result of results) {
    if (isErr(result)) return result;
    values.push(result.value);
  }
  return ok(values);
};

// ─── Async variants ───────────────────────────────────────────────────────────

/** Async version of `map`. */
export const mapAsync = async <T, U, E>(
  result: AsyncResult<T, E>,
  fn: (value: T) => U | Promise<U>
): AsyncResult<U, E> => {
  const resolved = await result;
  if (isOk(resolved)) return ok(await fn(resolved.value));
  return resolved;
};

/** Async version of `andThen`. */
export const andThenAsync = async <T, U, E>(
  result: AsyncResult<T, E>,
  fn: (value: T) => AsyncResult<U, E>
): AsyncResult<U, E> => {
  const resolved = await result;
  return isOk(resolved) ? fn(resolved.value) : resolved;
};

/** Async version of `combine`. */
export const combineAsync = async <T, E>(
  results: AsyncResult<T, E>[]
): AsyncResult<T[], E> =>
  combine(await Promise.all(results));

/**
 * Wraps a throwing function into a `Result`.
 * No direct Rust equivalent — bridges exception-based JS APIs.
 */
export const tryCatch = <T, E = Error>(
  fn: () => T,
  errorMapper?: (error: unknown) => E
): Result<T, E> => {
  try {
    return ok(fn());
  } catch (e) {
    return err((errorMapper ? errorMapper(e) : e) as E);
  }
};

/** Async version of `tryCatch`. */
export const tryCatchAsync = async <T, E = Error>(
  fn: () => Promise<T>,
  errorMapper?: (error: unknown) => E
): AsyncResult<T, E> => {
  try {
    return ok(await fn());
  } catch (e) {
    return err((errorMapper ? errorMapper(e) : e) as E);
  }
};
