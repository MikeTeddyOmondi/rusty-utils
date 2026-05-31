/**
 * Form validation — composing Result chains for user input
 *
 * Pattern: each validator returns Result<T, ValidationError>, chain with andThen.
 */

import {
  ok, err, isOk, isErr,
  andThen, map, combine, match,
  type Result,
} from '../src/index.js';

// ── Domain types ──────────────────────────────────────────────────────────────

type ValidationError =
  | { field: string; message: string };

interface UserForm {
  username: string;
  email: string;
  age: string;
  password: string;
  confirmPassword: string;
}

interface ValidatedUser {
  username: string;
  email: string;
  age: number;
  password: string;
}

// ── Individual validators ─────────────────────────────────────────────────────

const validateUsername = (s: string): Result<string, ValidationError> =>
  s.length < 3  ? err({ field: 'username', message: 'Must be at least 3 characters' })
: s.length > 20 ? err({ field: 'username', message: 'Must be at most 20 characters' })
: /[^a-z0-9_]/.test(s) ? err({ field: 'username', message: 'Only lowercase letters, digits, underscores' })
: ok(s);

const validateEmail = (s: string): Result<string, ValidationError> =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
    ? ok(s)
    : err({ field: 'email', message: 'Invalid email address' });

const validateAge = (s: string): Result<number, ValidationError> => {
  const n = Number(s);
  if (!Number.isInteger(n)) return err({ field: 'age', message: 'Must be a whole number' });
  if (n < 18) return err({ field: 'age', message: 'Must be 18 or older' });
  if (n > 120) return err({ field: 'age', message: 'Invalid age' });
  return ok(n);
};

const validatePassword = (s: string): Result<string, ValidationError> =>
  s.length < 8
    ? err({ field: 'password', message: 'Must be at least 8 characters' })
    : ok(s);

const validateConfirmPassword = (
  password: string,
  confirm: string,
): Result<string, ValidationError> =>
  password === confirm
    ? ok(password)
    : err({ field: 'confirmPassword', message: 'Passwords do not match' });

// ── Compose into a full form validator ───────────────────────────────────────

const validateForm = (form: UserForm): Result<ValidatedUser, ValidationError> =>
  andThen(validateUsername(form.username),   username =>
  andThen(validateEmail(form.email),         email =>
  andThen(validateAge(form.age),             age =>
  andThen(validatePassword(form.password),   password =>
  andThen(
    validateConfirmPassword(password, form.confirmPassword),
    () => ok({ username, email, age, password }),
  )))));

// ── Usage ─────────────────────────────────────────────────────────────────────

const validForm: UserForm = {
  username: 'alice_99',
  email: 'alice@example.com',
  age: '25',
  password: 'secure123',
  confirmPassword: 'secure123',
};

const invalidForm: UserForm = {
  username: 'al',              // too short
  email: 'not-an-email',
  age: '16',                   // underage
  password: 'short',
  confirmPassword: 'different',
};

match(validateForm(validForm), {
  ok:  user  => console.log('Valid user:', user),
  err: error => console.log('Error:', error),
});
// Valid user: { username: 'alice_99', email: 'alice@example.com', age: 25, ... }

match(validateForm(invalidForm), {
  ok:  user  => console.log('Valid user:', user),
  err: error => console.log(`${error.field}: ${error.message}`),
});
// username: Must be at least 3 characters
// (validation stops at first error, like Rust's ? operator)
