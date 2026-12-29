import test from "node:test";
import assert from "node:assert/strict";
import { createResource } from "../src/data/resource.js";

test("concurrent consumers share a single load and see the cached value", async () => {
  const resource = createResource();
  let calls = 0;
  const load = async () => ++calls;
  const first = resource.load(load);
  assert.equal(resource.load(load), first);
  await first;
  await resource.load(load);
  assert.equal(calls, 1);
  assert.deepEqual(resource.snapshot(), { data: 1, error: null });
});

test("a failed request can be retried and unsubscribed readers are not notified", async () => {
  const resource = createResource();
  const changes = [];
  const stop = resource.subscribe(() => changes.push(resource.snapshot()));
  const error = new Error("unavailable");
  await resource.load(() => { throw error; });
  assert.equal(resource.snapshot().error, error);
  await resource.load(() => 42, true);
  assert.deepEqual(changes, [
    { data: null, error }, { data: null, error: null }, { data: 42, error: null },
  ]);
  stop();
  await resource.load(() => 43, true);
  assert.equal(changes.length, 3);
  assert.equal(resource.snapshot().data, 43);
});

test("a late profile response cannot overwrite another table's data", async () => {
  const orders = createResource();
  const customers = createResource();
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  const pending = orders.load(() => promise);
  await customers.load(() => ["customer"]);
  resolve(["order"]);
  await pending;
  assert.deepEqual(customers.snapshot().data, ["customer"]);
  assert.deepEqual(orders.snapshot().data, ["order"]);
});
