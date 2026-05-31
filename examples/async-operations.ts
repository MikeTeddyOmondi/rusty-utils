/**
 * Async operations — Result and Option with Promises
 */

import {
  ok, err, isOk, isErr,
  mapAsync, andThenAsync, combineAsync, tryCatchAsync,
  some, none, isSome,
  mapAsync as optionMapAsync,
  andThenAsync as optionAndThenAsync,
  type Result, type AsyncResult, type Option,
} from '../src/index.js';

// ── Simulated async data layer ────────────────────────────────────────────────

interface User { id: string; name: string; roleId: string }
interface Role { id: string; label: string }

const fetchUser = async (id: string): AsyncResult<User, string> => {
  if (id === '1') return ok({ id: '1', name: 'Alice', roleId: 'admin' });
  return err(`user ${id} not found`);
};

const fetchRole = async (roleId: string): AsyncResult<Role, string> => {
  if (roleId === 'admin') return ok({ id: 'admin', label: 'Administrator' });
  return err(`role ${roleId} not found`);
};

// ── mapAsync ─────────────────────────────────────────────────────────────────

async function getUserName(id: string): Promise<Result<string, string>> {
  return mapAsync(fetchUser(id), user => user.name.toUpperCase());
}

// ── andThenAsync — chained async operations ───────────────────────────────────

async function getUserRole(userId: string): Promise<Result<Role, string>> {
  return andThenAsync(fetchUser(userId), user => fetchRole(user.roleId));
}

// ── combineAsync — parallel fetches ──────────────────────────────────────────

async function fetchMany(ids: string[]): Promise<Result<User[], string>> {
  return combineAsync(ids.map(id => fetchUser(id)));
}

// ── tryCatchAsync — wrap any async API ───────────────────────────────────────

async function safeFetch(url: string): AsyncResult<unknown, string> {
  return tryCatchAsync(
    async () => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
    (e) => `fetch failed: ${(e as Error).message}`,
  );
}

// ── Demo ──────────────────────────────────────────────────────────────────────

(async () => {
  const name = await getUserName('1');
  console.log(isOk(name) ? name.value : name.error); // "ALICE"

  const role = await getUserRole('1');
  console.log(isOk(role) ? role.value.label : role.error); // "Administrator"

  const missing = await getUserRole('999');
  console.log(isErr(missing) ? missing.error : 'ok'); // "user 999 not found"

  const batch = await fetchMany(['1']);
  console.log(isOk(batch) ? batch.value.length : batch.error); // 1
})();
