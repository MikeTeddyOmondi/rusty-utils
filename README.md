# Rusty Utils

[![npm version](https://badge.fury.io/js/@locci%2Frusty-utils.svg?icon=si%3Anpm)](https://badge.fury.io/js/@locci%2Frusty-utils)
[![Build Status](https://github.com/MikeTeddyOmondi/rusty-utils/actions/workflows/ci.yml/badge.svg)](https://github.com/MikeTeddyOmondi/rusty-utils/actions)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Rust-inspired error handling and functional programming utilities for TypeScript. Bring the power of Rust's `Result<T, E>` and `Option<T>` types to your TypeScript projects with full type safety and ergonomic APIs.

## 🚀 Features

- **Result Type**: Rust-style error handling without exceptions
- **Option Type**: Safe nullable value handling
- **Functional Utilities**: Pipe, compose, curry, and more
- **Full Type Safety**: Comprehensive TypeScript support
- **Zero Dependencies**: Lightweight and focused
- **Tree Shakeable**: Import only what you need
- **Extensive Testing**: 100% test coverage

## 📦 Installation

```bash
npm install @locci/rusty-utils
```

```bash
yarn add @locci/rusty-utils
```

```bash
pnpm add @locci/rusty-utils
```

## 🔧 Usage

### Result Type - Error Handling

Replace try-catch blocks and error-prone nullable returns with expressive, type-safe error handling:

```typescript
import {
  ok,
  err,
  andThen,
  match,
  Result,
} from "@locci/rusty-utils";

interface User {
  email: string;
  age: number;
}

// Define your domain errors
type ValidationError =
  | { type: "InvalidEmail"; email: string }
  | { type: "TooYoung"; age: number };

// Functions that can fail return Result<T, E>
const validateEmail = (email: string): Result<string, ValidationError> => {
  return email.includes("@") ? ok(email) : err({ type: "InvalidEmail", email });
};

const validateAge = (age: number): Result<number, ValidationError> => {
  return age >= 18 ? ok(age) : err({ type: "TooYoung", age });
};

// Chain operations safely
const createUser = (email: string, age: number) =>
  andThen(validateEmail(email), (validEmail) =>
    andThen(validateAge(age), (validAge) =>
      ok({ email: validEmail, age: validAge })
    )
  );

// Handle results with pattern matching
const handleResult = (result: Result<User, ValidationError>) =>
  match(result, {
    ok: (user) => `Created user: ${user.email}`,
    err: (error) => {
      switch (error.type) {
        case "InvalidEmail":
          return `Invalid email: ${error.email}`;
        case "TooYoung":
          return `Too young: ${error.age}`;
      }
    },
  });

// Usage
const result = createUser("john@example.com", 20);
console.log(handleResult(result)); // "Created user: john@example.com"
```

### Option Type - Nullable Safety

Handle nullable values without null/undefined errors:

```typescript
import { some, none, Option, map, andThen, unwrapOr } from "@locci/rusty-utils";

interface User {
  id: string;
  name: string;
  email?: string;
}

const users: User[] = [
  { id: "1", name: "Alice", email: "alice@example.com" },
  { id: "2", name: "Bob" },
];

// Safe array access
const findUser = (id: string): Option<User> => {
  const user = users.find((u) => u.id === id);
  return user ? some(user) : none;
};

// Chain operations safely
const getUserEmail = (id: string): Option<string> =>
  andThen(findUser(id), (user) => (user.email ? some(user.email) : none));

// Transform values safely
const getEmailDomain = (id: string): Option<string> =>
  map(getUserEmail(id), (email) => email.split("@")[1]);

// Provide defaults
const displayEmail = (id: string): string =>
  unwrapOr(getUserEmail(id), "No email provided");

console.log(displayEmail("1")); // "alice@example.com"
console.log(displayEmail("2")); // "No email provided"
```

### Functional Programming Utilities

```typescript
import { pipe, compose, memoize, debounce, groupBy } from "@locci/rusty-utils";

interface User {
  id: string;
  name: string;
  email?: string;
}

const users: User[] = [
  { id: "1", name: "Alice", email: "alice@example.com" },
  { id: "2", name: "Bob" },
];

// Data transformation pipelines — fully typed at each step
const processUsers = (users: User[]) =>
  pipe(
    users,
    (us) => us.filter((u) => u.email !== undefined),
    (us) => us.map((u) => ({ ...u, domain: u.email!.split("@")[1] })),
    (us) => groupBy(us, (u) => u.domain)
  );

// Function composition
const addTax = (rate: number) => (price: number) => price * (1 + rate);
const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`;
const calculateTotal = compose(formatCurrency, addTax(0.1));

console.log(calculateTotal(100)); // "$110.00"

// Performance optimizations
const expensiveCalculation = memoize((x: number) => x * x * x);

const debouncedSave = debounce((data: unknown) => {
  // Save to database
}, 300);
```

## 📚 API Reference

### Result\<T, E\>

| Function | Description |
| --- | --- |
| `ok(value)` | Create a successful Result |
| `err(error)` | Create a failed Result |
| `isOk(result)` | Type guard for Ok results |
| `isErr(result)` | Type guard for Err results |
| `map(result, fn)` | Transform Ok value |
| `mapErr(result, fn)` | Transform Err value |
| `andThen(result, fn)` | Chain Result operations |
| `orElse(result, fn)` | Handle Err with alternative Result |
| `match(result, patterns)` | Pattern match Ok/Err |
| `unwrap(result)` | Get Ok value or throw |
| `unwrapOr(result, default)` | Get Ok value or default |
| `unwrapOrElse(result, fn)` | Get Ok value or compute default |
| `expect(result, msg)` | Get Ok value or throw with message |
| `filter(result, pred, errFn)` | Keep Ok only if predicate holds |
| `combine(results)` | Collect `Result[]` → `Result<T[], E>` |
| `tryCatch(fn)` | Wrap throwing function into Result |
| `tryCatchAsync(fn)` | Async version of tryCatch |
| `mapAsync(result, fn)` | Async map over Ok value |
| `andThenAsync(result, fn)` | Async andThen |
| `combineAsync(results)` | Async combine |

Prefixed aliases (`Result_map`, `Result_andThen`, …) and the `ResultUtils` namespace are also exported for use when Result and Option utilities are imported together.

### Option\<T\>

| Function | Description |
| --- | --- |
| `some(value)` | Create an Option with value |
| `none` | Represents no value |
| `isSome(option)` | Type guard for Some |
| `isNone(option)` | Type guard for None |
| `fromNullable(value)` | Create from nullable value |
| `toNullable(option)` | Extract value or null |
| `toUndefined(option)` | Extract value or undefined |
| `map(option, fn)` | Transform Some value |
| `andThen(option, fn)` | Chain Option operations |
| `orElse(option, fn)` | Provide alternative Option |
| `filter(option, pred)` | Keep Some only if predicate holds |
| `match(option, patterns)` | Pattern match Some/None |
| `unwrap(option)` | Get Some value or throw |
| `unwrapOr(option, default)` | Get Some value or default |
| `unwrapOrElse(option, fn)` | Get Some value or compute default |
| `expect(option, msg)` | Get Some value or throw with message |
| `combine(options)` | Collect `Option[]` → `Option<T[]>` |
| `findSome(options)` | First Some in an array |
| `collectSome(options)` | All Some values from an array |
| `map2(o1, o2, fn)` | Combine two Options |
| `map3(o1, o2, o3, fn)` | Combine three Options |
| `mapAsync(option, fn)` | Async map |
| `andThenAsync(option, fn)` | Async andThen |
| `combineAsync(options)` | Async combine |

Prefixed aliases (`Option_map`, `Option_andThen`, …) and the `OptionUtils` namespace are also exported.

### Functional Utilities

| Function | Description |
| --- | --- |
| `pipe(value, ...fns)` | Left-to-right composition (typed up to 9 steps) |
| `compose(...fns)` | Right-to-left composition (typed up to 5 steps) |
| `curry2(fn)` | Curry a binary function |
| `curry3(fn)` | Curry a ternary function |
| `partial(fn, ...args)` | Partial application |
| `identity(value)` | Returns argument unchanged |
| `constant(value)` | Returns a function that always returns value |
| `flip(fn)` | Swap arguments of a binary function |
| `memoize(fn)` | Cache function results |
| `debounce(fn, delay)` | Delay function execution |
| `throttle(fn, interval)` | Limit function call rate |
| `safeGet(array, index)` | Array access returning Option |
| `safeProp(obj, key)` | Property access returning Option |
| `safeJsonParse(json)` | JSON.parse returning Option |
| `groupBy(array, keyFn)` | Group array elements by key |
| `chunk(array, size)` | Split array into chunks |
| `unique(array)` | Remove duplicates |
| `uniqueBy(array, keyFn)` | Remove duplicates by key |
| `zip(a, b)` | Zip two arrays into tuples |
| `partition(array, pred)` | Split array into [truthy, falsy] |
| `range(start, end?, step?)` | Generate number range |
| `createFilter(pred)` | Reusable filter function |
| `createMapper(fn)` | Reusable map function |
| `createReducer(fn, init)` | Reusable reduce function |

The `FnUtils` namespace is also exported for direct access: `FnUtils.pipe`, `FnUtils.groupBy`, etc.

## 🏗️ Integration Examples

### With Express.js

```typescript
import express from "express";
import { tryCatchAsync, match } from "@locci/rusty-utils";

app.get("/users/:id", async (req, res) => {
  const result = await tryCatchAsync(() => userService.findById(req.params.id));

  match(result, {
    ok: (user) => res.json(user),
    err: (error) => res.status(404).json({ error: error.message }),
  });
});
```

### With NestJS

```typescript
import { Injectable } from "@nestjs/common";
import { Result, ok, err, andThen } from "@locci/rusty-utils";

@Injectable()
export class UserService {
  async createUser(
    data: CreateUserDto
  ): Promise<Result<User, ValidationError>> {
    return andThen(this.validateInput(data), (validData) =>
      andThen(this.checkEmailExists(validData.email), () =>
        this.saveUser(validData)
      )
    );
  }
}
```

### With React

```typescript
import React from "react";
import { Option, match } from "@locci/rusty-utils";

interface Props {
  user: Option<User>;
}

const UserProfile: React.FC<Props> = ({ user }) => {
  return match(user, {
    some: (u) => (
      <div>
        <h1>{u.name}</h1>
        <p>{u.email}</p>
      </div>
    ),
    none: () => <div>No user found</div>,
  });
};
```

## 🎯 Why Use This Library?

### Before (Traditional Error Handling)

```typescript
// Prone to runtime errors, unclear error types
async function getUser(id: string) {
  try {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new Error("User not found");
    }

    if (!user.email) {
      throw new Error("User has no email");
    }

    return user.email.split("@")[1];
  } catch (error) {
    // What type of error is this?
    // Did findById throw? Was user null? Was email null?
    throw error;
  }
}
```

### After (With @locci/rusty-utils)

```typescript
// Type-safe, explicit error handling, composable
async function getUser(id: string): Promise<Result<string, UserError>> {
  return andThenAsync(
    tryCatchAsync(() => userRepository.findById(id)),
    (user) =>
      user
        ? andThen(fromNullable(user.email), (email) =>
            ok(email.split("@")[1])
          ) ?? err({ type: "NoEmail", userId: id })
        : err({ type: "NotFound", userId: id })
  );
}
```

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

## 📄 License

MIT License. See [LICENSE](LICENSE.md) file for details.

## 🙏 Acknowledgments

Inspired by:

- [Rust's Result and Option types](https://doc.rust-lang.org/std/)
- [Functional programming concepts](https://en.wikipedia.org/wiki/Functional_programming)
- [Railway Oriented Programming](https://fsharpforfunandprofit.com/rop/)

---

**Built with ❤️ for the Locci Cloud and the TypeScript community**
