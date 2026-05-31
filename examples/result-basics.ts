/**
 * Result basics — safe error handling without try/catch
 *
 * Mirrors Rust's std::result::Result<T, E>
 */

import {
  ok, err, isOk, isErr,
  map, mapErr, andThen, orElse,
  unwrap, unwrapOr, unwrapOrElse, expect,
  match, filter, combine, tryCatch,
  type Result,
} from '../src/result/index.js';

// ── Constructors & guards ────────────────────────────────────────────────────

const success: Result<number, string> = ok(42);
const failure: Result<number, string> = err('not found');

console.log(isOk(success));  // true
console.log(isErr(failure)); // true

// ── Transforming values ──────────────────────────────────────────────────────

const doubled = map(success, n => n * 2);              // Ok(84)
const tagged  = mapErr(failure, e => `[ERR] ${e}`);    // Err("[ERR] not found")

// ── Chaining ─────────────────────────────────────────────────────────────────

const parsePositive = (s: string): Result<number, string> => {
  const n = Number(s);
  return isNaN(n) ? err(`"${s}" is not a number`)
       : n <= 0   ? err(`${n} is not positive`)
       : ok(n);
};

const doubled2 = andThen(parsePositive('21'), n => ok(n * 2)); // Ok(42)
const recover  = orElse(parsePositive('abc'), () => ok(0));    // Ok(0)

// ── Extracting values ────────────────────────────────────────────────────────

console.log(unwrapOr(failure, 0));                    // 0
console.log(unwrapOrElse(failure, e => e.length));    // 9
console.log(expect(success, 'should have a number')); // 42

// ── Pattern matching ─────────────────────────────────────────────────────────

const message = match(doubled, {
  ok:  n => `got ${n}`,
  err: e => `failed: ${e}`,
});
console.log(message); // "got 84"

// ── filter ───────────────────────────────────────────────────────────────────

const big  = filter(success, n => n > 10,  n => `${n} is too small`); // Ok(42)
const zero = filter(ok(3),   n => n > 10,  n => `${n} is too small`); // Err("3 is too small")

// ── combine ──────────────────────────────────────────────────────────────────

const all = combine([ok(1), ok(2), ok(3)]);           // Ok([1, 2, 3])
const any = combine([ok(1), err('x'), ok(3)]);        // Err("x") — first error

// ── tryCatch ─────────────────────────────────────────────────────────────────

const parsed = tryCatch(() => JSON.parse('{"n":1}') as { n: number });
const broken = tryCatch(
  () => JSON.parse('not json') as unknown,
  (e) => `parse error: ${(e as SyntaxError).message}`,
);

console.log(isOk(parsed));  // true
console.log(isErr(broken)); // true
