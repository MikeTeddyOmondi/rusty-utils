/**
 * @locci/rusty-utils - Rust-inspired utilities for TypeScript
 *
 * Naming follows Rust's std::result::Result and std::option::Option
 * conventions as closely as possible.
 *
 * Result methods:  map, map_err, and_then, or_else, unwrap, unwrap_or,
 *                  unwrap_or_else, expect, is_ok, is_err
 * Option methods:  map, and_then, or_else, unwrap, unwrap_or,
 *                  unwrap_or_else, expect, is_some, is_none, filter
 *
 * Since TypeScript identifiers can't use underscores as Rust does,
 * we use camelCase equivalents: map_err → mapErr, and_then → andThen, etc.
 */

// ─── Result ──────────────────────────────────────────────────────────────────

export {
  type Result,
  type Ok,
  type Err,
  type AsyncResult,
  type MaybeAsyncResult,
  // Constructors — mirrors Rust's Ok(v) / Err(e)
  ok,
  err,
  // Type guards — mirrors Rust's result.is_ok() / result.is_err()
  isOk,
  isErr,
} from './result/types.js';

export {
  // map(f)       — Rust: result.map(|v| f(v))
  map        as Result_map,
  // mapErr(f)    — Rust: result.map_err(|e| f(e))
  mapErr     as Result_mapErr,
  // andThen(f)   — Rust: result.and_then(|v| f(v))
  andThen    as Result_andThen,
  // orElse(f)    — Rust: result.or_else(|e| f(e))
  orElse     as Result_orElse,
  // unwrap()     — Rust: result.unwrap()
  unwrap     as Result_unwrap,
  // unwrapOr(d)  — Rust: result.unwrap_or(d)
  unwrapOr   as Result_unwrapOr,
  // unwrapOrElse(f) — Rust: result.unwrap_or_else(|e| f(e))
  unwrapOrElse as Result_unwrapOrElse,
  // expect(msg)  — Rust: result.expect("msg")
  expect     as Result_expect,
  // match        — Rust: match result { Ok(v) => .., Err(e) => .. }
  match      as Result_match,
  // tryCatch     — no direct Rust equivalent; wraps throwing fn
  tryCatch,
  tryCatchAsync,
  // combine      — Rust: itertools / collect into Result<Vec<_>, _>
  combine    as Result_combine,
  combineAsync as Result_combineAsync,
  mapAsync   as Result_mapAsync,
  andThenAsync as Result_andThenAsync,
  filter     as Result_filter,
} from './result/utils.js';

// Convenience re-export under clean names (no prefix needed when imported
// directly from the /result subpath)
export {
  map,
  mapErr,
  andThen,
  orElse,
  unwrap,
  unwrapOr,
  unwrapOrElse,
  expect,
  match,
  mapAsync,
  andThenAsync,
  combine,
  combineAsync,
  filter,
} from './result/utils.js';

// ─── Option ──────────────────────────────────────────────────────────────────

export {
  type Option,
  type Some,
  type None,
  type AsyncOption,
  // Constructors — mirrors Rust's Some(v) / None
  some,
  none,
  // Type guards — mirrors Rust's option.is_some() / option.is_none()
  isSome,
  isNone,
  // fromNullable — no direct Rust equivalent; bridges nullable JS values
  fromNullable,
  toNullable,
  toUndefined,
} from './option/types.js';

export {
  map        as Option_map,
  andThen    as Option_andThen,
  orElse     as Option_orElse,
  unwrap     as Option_unwrap,
  unwrapOr   as Option_unwrapOr,
  unwrapOrElse as Option_unwrapOrElse,
  expect     as Option_expect,
  match      as Option_match,
  filter     as Option_filter,
  mapAsync   as Option_mapAsync,
  andThenAsync as Option_andThenAsync,
  combine    as Option_combine,
  combineAsync as Option_combineAsync,
  map2,
  map3,
  findSome,
  collectSome,
} from './option/utils.js';

// ─── Functional utilities ────────────────────────────────────────────────────

export {
  pipe,
  compose,
  curry2,
  curry3,
  partial,
  identity,
  constant,
  flip,
  memoize,
  debounce,
  throttle,
  createFilter,
  createMapper,
  createReducer,
  chunk,
  groupBy,
  unique,
  uniqueBy,
  zip,
  partition,
  range,
  safeGet,
  safeProp,
  safeJsonParse,
} from './functional/index.js';

// ─── Namespaced exports (use when names clash) ───────────────────────────────

import * as ResultUtils from './result/utils.js';
import * as OptionUtils from './option/utils.js';
import * as FnUtils     from './functional/index.js';

export { ResultUtils, OptionUtils, FnUtils };
