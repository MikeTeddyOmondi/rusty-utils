/**
 * Option basics — nullable safety without null checks
 *
 * Mirrors Rust's std::option::Option<T>
 */

import {
  some, none, isSome, isNone,
  fromNullable, toNullable, toUndefined,
  map, andThen, orElse, filter,
  unwrap, unwrapOr, unwrapOrElse, expect,
  match, combine, findSome, collectSome,
  map2, map3,
  type Option,
} from '../src/option/index.js';

// ── Constructors & guards ────────────────────────────────────────────────────

const present: Option<number> = some(42);
const absent: Option<number>  = none;

console.log(isSome(present)); // true
console.log(isNone(absent));  // true

// ── fromNullable bridges JS nullable values ──────────────────────────────────

const a = fromNullable(42);          // Some(42)
const b = fromNullable(null);        // None
const c = fromNullable(undefined);   // None

console.log(toNullable(b));    // null
console.log(toUndefined(c));   // undefined

// ── Transforming ─────────────────────────────────────────────────────────────

const doubled = map(present, n => n * 2);  // Some(84)
const _noop   = map(absent,  (n: number) => n * 2);  // None — fn never called

// ── Chaining ─────────────────────────────────────────────────────────────────

interface User { id: string; name: string; email?: string }

const users: User[] = [
  { id: '1', name: 'Alice', email: 'alice@example.com' },
  { id: '2', name: 'Bob' },
];

const findUser  = (id: string): Option<User>   => fromNullable(users.find(u => u.id === id));
const userEmail = (id: string): Option<string> =>
  andThen(findUser(id), u => fromNullable(u.email));

console.log(unwrapOr(userEmail('1'), 'none')); // "alice@example.com"
console.log(unwrapOr(userEmail('2'), 'none')); // "none"

// ── orElse fallback ──────────────────────────────────────────────────────────

const fallback = orElse(userEmail('2'), () => some('noreply@example.com'));
console.log(unwrap(fallback)); // "noreply@example.com"

// ── filter ───────────────────────────────────────────────────────────────────

const big   = filter(some(100), n => n > 50); // Some(100)
const small = filter(some(10),  n => n > 50); // None

// ── Pattern matching ─────────────────────────────────────────────────────────

const label = match(present, {
  some: n  => `value is ${n}`,
  none: () => 'nothing here',
});
console.log(label); // "value is 42"

// ── Combining multiple Options ────────────────────────────────────────────────

const all  = combine([some(1), some(2), some(3)]); // Some([1,2,3])
const miss = combine([some(1), none,    some(3)]); // None

// map2 / map3 — combine with a function
const sum2 = map2(some(10), some(32), (x, y) => x + y);         // Some(42)
const sum3 = map3(some(10), some(20), some(12), (x, y, z) => x + y + z); // Some(42)

// ── Array helpers ─────────────────────────────────────────────────────────────

const options = [some(1), none, some(3), none, some(5)];

const first = findSome(options);    // Some(1)
const vals  = collectSome(options); // [1, 3, 5]

console.log(vals);  // [1, 3, 5]

// ── unwrapOrElse / expect ─────────────────────────────────────────────────────

const computed = unwrapOrElse(absent, () => -1);  // -1
// expect throws if None:
// const boom = expect(absent, 'expected a number'); // throws
