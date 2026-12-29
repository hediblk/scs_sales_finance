// Only immutable, read-only endpoints belong here. All consumers of the same
// key share both the in-flight request and its result, including retries.
export function createResource() {
  const listeners = new Set();
  let state = { data: null, error: null };
  let pending;
  let loaded = false;

  function update(next) {
    state = next;
    listeners.forEach(listener => listener());
  }

  function load(loader, refresh = false) {
    if (pending) return pending;
    if (loaded && !refresh) return;
    pending = Promise.resolve().then(loader).then(
      data => {
        pending = undefined;
        loaded = true;
        update({ data, error: null });
      },
      error => {
        pending = undefined;
        loaded = false;
        update({ data: state.data, error });
      },
    );
    if (state.error) update({ data: state.data, error: null });
    return pending;
  }

  return {
    load,
    snapshot: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
