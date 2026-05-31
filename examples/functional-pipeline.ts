/**
 * Functional pipeline — pipe, compose, curry, and array utilities
 */

import {
  pipe, compose,
  curry2, curry3, partial, flip,
  memoize,
  chunk, groupBy, unique, zip, partition, range,
  createFilter, createMapper, createReducer,
} from '../src/functional/index.js';

import { isSome, unwrapOr, collectSome } from '../src/option/index.js';
import { safeGet, safeProp, safeJsonParse } from '../src/functional/index.js';

// ── pipe — left-to-right, fully typed ────────────────────────────────────────

const result = pipe(
  '  hello world  ',
  s  => s.trim(),
  s  => s.split(' '),
  ws => ws.map(w => w[0].toUpperCase() + w.slice(1)),
  ws => ws.join(' '),
);
console.log(result); // "Hello World"

// ── compose — right-to-left ───────────────────────────────────────────────────

const addTax    = (rate: number) => (price: number) => price * (1 + rate);
const formatUSD = (n: number) => `$${n.toFixed(2)}`;

const priceWithTax = compose(formatUSD, addTax(0.1));
console.log(priceWithTax(100)); // "$110.00"

// ── curry2 / curry3 ───────────────────────────────────────────────────────────

const add  = curry2((a: number, b: number) => a + b);
const add5 = add(5);
console.log(add5(3));  // 8
console.log(add5(10)); // 15

const clamp = curry3((min: number, max: number, n: number) =>
  Math.min(Math.max(n, min), max)
);
const clamp0to100 = clamp(0)(100);
console.log(clamp0to100(150)); // 100
console.log(clamp0to100(-10)); // 0

// ── partial ───────────────────────────────────────────────────────────────────

const multiply = (a: number, b: number) => a * b;
const double   = partial(multiply, 2);
console.log(double(21)); // 42

// ── flip ─────────────────────────────────────────────────────────────────────

const divide     = (a: number, b: number) => a / b;
const divideInto = flip(divide);
console.log(divideInto(2, 10)); // 5 (10 / 2)

// ── memoize ───────────────────────────────────────────────────────────────────

let calls = 0;
const fib = memoize((n: number): number => {
  calls++;
  return n <= 1 ? n : fib(n - 1) + fib(n - 2);
});
console.log(fib(10)); // 55
const callsAfterFirst = calls;
fib(10);
console.log(calls === callsAfterFirst); // true — cached

// ── Array utilities ───────────────────────────────────────────────────────────

const numbers = range(1, 11); // [1..10]

const [evens, odds] = partition(numbers, n => n % 2 === 0);
console.log(evens); // [2, 4, 6, 8, 10]
console.log(odds);  // [1, 3, 5, 7, 9]

const _chunks = chunk(numbers, 3);                   // [[1,2,3],[4,5,6],[7,8,9],[10]]
const zipped  = zip([1, 2, 3], ['a', 'b', 'c']);     // [[1,'a'],[2,'b'],[3,'c']]

interface Product { id: number; category: string; price: number }
const products: Product[] = [
  { id: 1, category: 'fruit',  price: 1.5 },
  { id: 2, category: 'veggie', price: 0.8 },
  { id: 3, category: 'fruit',  price: 2.0 },
];

const byCategory       = groupBy(products, p => p.category);
const uniqueCategories = unique(products.map(p => p.category)); // ['fruit','veggie']

// ── createFilter / createMapper / createReducer ───────────────────────────────

const cheapFilter = createFilter<Product>(p => p.price < 1.0);
const toPrice     = createMapper<Product, number>(p => p.price);
const sumReducer  = createReducer<number, number>((acc, n) => acc + n, 0);

const cheapTotal = pipe(products, cheapFilter, toPrice, sumReducer);
console.log(cheapTotal); // 0.8

// ── Safe accessors (return Option) ───────────────────────────────────────────

const arr  = [10, 20, 30];
const item = safeGet(arr, 1);  // Some(20)
const oob  = safeGet(arr, 99); // None

console.log(unwrapOr(item, 0)); // 20
console.log(unwrapOr(oob,  0)); // 0

const obj  = { name: 'Alice', age: 30 };
const name = safeProp(obj, 'name'); // Some("Alice")
console.log(isSome(name) ? name.value : 'missing'); // "Alice"

const json = safeJsonParse<{ x: number }>('{"x":42}') ; // Some({x:42})
const bad  = safeJsonParse('not json');                  // None

console.log(isSome(json) ? (json.value as { x: number }).x : 'fail'); // 42

// ── collectSome with safe accessors ──────────────────────────────────────────

const indices = [0, 1, 5, 2]; // 5 is out of bounds
const found   = collectSome(indices.map(i => safeGet(arr, i)));
console.log(found); // [10, 20, 30]
