const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");

process.env.DB_PATH = path.join(
  os.tmpdir(),
  `billing-routes-test-${crypto.randomUUID()}.db`
);

const app = require("../../src/server.js");

let server;
let baseUrl;

test.before(() => {
  server = app.listen(0);
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(() => {
  server.close();
});

async function createFeature({ featureId, displayName, price }) {
  const res = await fetch(`${baseUrl}/features`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ featureId, displayName, price }),
  });
  assert.equal(res.status, 201);
  return res.json();
}

test("GET /billing/:featureId/state for a feature with no subscription", async () => {
  await createFeature({
    featureId: "feature-no-sub",
    displayName: "Feature No Sub",
    price: "9.99",
  });

  const res = await fetch(`${baseUrl}/billing/feature-no-sub/state`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.deepEqual(body, {
    featureId: "feature-no-sub",
    displayName: "Feature No Sub",
    price: "9.99",
    active: false,
    activatedAt: null,
  });
});

test("GET /billing/:featureId/state for a nonexistent feature returns 404", async () => {
  const res = await fetch(`${baseUrl}/billing/does-not-exist/state`);
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.error, "not_found");
});

test("POST /billing/:featureId/activate creates an active subscription", async () => {
  await createFeature({
    featureId: "feature-activate",
    displayName: "Feature Activate",
    price: "5.00",
  });

  const res = await fetch(`${baseUrl}/billing/feature-activate/activate`, {
    method: "POST",
    redirect: "manual",
  });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get("location"), "/billing/feature-activate");

  const stateRes = await fetch(`${baseUrl}/billing/feature-activate/state`);
  const state = await stateRes.json();
  assert.equal(state.active, true);
  assert.equal(typeof state.activatedAt, "string");
  assert.notEqual(state.activatedAt, null);
});

test("POST /billing/:featureId/activate is idempotent", async () => {
  await createFeature({
    featureId: "feature-idempotent",
    displayName: "Feature Idempotent",
    price: "5.00",
  });

  const firstRes = await fetch(`${baseUrl}/billing/feature-idempotent/activate`, {
    method: "POST",
    redirect: "manual",
  });
  assert.equal(firstRes.status, 303);
  const firstState = await (
    await fetch(`${baseUrl}/billing/feature-idempotent/state`)
  ).json();

  const secondRes = await fetch(`${baseUrl}/billing/feature-idempotent/activate`, {
    method: "POST",
    redirect: "manual",
  });
  assert.equal(secondRes.status, 303);
  assert.equal(secondRes.headers.get("location"), "/billing/feature-idempotent");

  const secondState = await (
    await fetch(`${baseUrl}/billing/feature-idempotent/state`)
  ).json();

  assert.equal(secondState.active, true);
  assert.equal(secondState.activatedAt, firstState.activatedAt);
});

test("POST /billing/:featureId/activate for a nonexistent feature returns 404", async () => {
  const res = await fetch(`${baseUrl}/billing/does-not-exist/activate`, {
    method: "POST",
    redirect: "manual",
  });
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.error, "not_found");
});

test("GET /billing/:featureId renders the no-subscription state", async () => {
  await createFeature({
    featureId: "feature-page-no-sub",
    displayName: "Feature Page No Sub",
    price: "3.50",
  });

  const res = await fetch(`${baseUrl}/billing/feature-page-no-sub`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /text\/html/);
  const body = await res.text();
  assert.match(body, /Feature Page No Sub/);
  assert.match(body, /3\.50/);
  assert.match(body, /Activate/);
  assert.match(body, /action="\/billing\/feature-page-no-sub\/activate"/);
  assert.doesNotMatch(body, /Active since/);
});

test("GET /billing/:featureId renders the active state and nothing else", async () => {
  await createFeature({
    featureId: "feature-page-active",
    displayName: "Feature Page Active",
    price: "7.00",
  });
  await fetch(`${baseUrl}/billing/feature-page-active/activate`, {
    method: "POST",
    redirect: "manual",
  });

  const res = await fetch(`${baseUrl}/billing/feature-page-active`);
  assert.equal(res.status, 200);
  const body = await res.text();
  assert.match(body, /Active since/);
  assert.doesNotMatch(body, /Feature Page Active/);
  assert.doesNotMatch(body, /7\.00/);
  assert.doesNotMatch(body, /Activate<\/button>/);
});

test("GET /billing/:featureId for a nonexistent feature returns 404", async () => {
  const res = await fetch(`${baseUrl}/billing/does-not-exist`);
  assert.equal(res.status, 404);
  assert.match(res.headers.get("content-type"), /text\/html/);
});
