// Browser stub for Node's `node:async_hooks`. expo-font's server-only code path
// imports AsyncLocalStorage at module scope but never instantiates it in the
// browser (guarded by `typeof window` checks), so a no-op shape is enough.
class AsyncLocalStorage {
  getStore() {
    return undefined;
  }

  run(_store, callback) {
    return callback();
  }
}

module.exports = { AsyncLocalStorage };
