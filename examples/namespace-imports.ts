/**
 * Namespace imports — use ResultUtils / OptionUtils / FnUtils when
 * Result and Option utilities share names (map, andThen, match, etc.)
 * and you need both in the same file without aliasing.
 */

import { ok, err, some, none, ResultUtils, OptionUtils, FnUtils } from '../src/index.js';

// ── Both map functions in one file, no conflict ───────────────────────────────

const doubled  = ResultUtils.map(ok(21), n => n * 2);      // Ok(42)
const uppercased = OptionUtils.map(some('hello'), s => s.toUpperCase()); // Some("HELLO")

// ── Chaining with namespaces ──────────────────────────────────────────────────

const result = ResultUtils.andThen(ok('42'), s => {
  const n = Number(s);
  return isNaN(n) ? err('not a number') : ok(n);
});

const option = OptionUtils.andThen(some([1, 2, 3]), arr =>
  arr.length > 0 ? some(arr[0]) : none
);

// ── FnUtils ───────────────────────────────────────────────────────────────────

const process = FnUtils.pipe(
  [1, 2, 3, 4, 5],
  (ns: number[]) => FnUtils.partition(ns, n => n % 2 === 0),
  ([evens, odds]: [number[], number[]]) => ({ evens, odds }),
);

console.log(process); // { evens: [2,4], odds: [1,3,5] }

// ── Mix freely ────────────────────────────────────────────────────────────────

const ids  = FnUtils.range(1, 4).map(String);
const opts = ids.map(id => (id === '2' ? none : some(id)));
const all  = OptionUtils.collectSome(opts); // ['1', '3']
console.log(all);
