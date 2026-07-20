const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");

process.env.DB_PATH = path.join(
  os.tmpdir(),
  `features-routes-test-${crypto.randomUUID()}.db`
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

test("POST /features creates a feature and GET /features/:featureId returns it", async () => {
  const createRes = await fetch(`${baseUrl}/features`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      featureId: "feature-a",
      displayName: "Feature A",
      price: "19.99",
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.deepEqual(created, {
    featureId: "feature-a",
    displayName: "Feature A",
    price: "19.99",
  });

  const fetchRes = await fetch(`${baseUrl}/features/feature-a`);
  assert.equal(fetchRes.status, 200);
  const fetched = await fetchRes.json();
  assert.deepEqual(fetched, created);
});

test("POST /features with a duplicate featureId returns 409 and does not overwrite", async () => {
  await fetch(`${baseUrl}/features`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      featureId: "feature-dup",
      displayName: "Feature Dup",
      price: "5.00",
    }),
  });

  const dupRes = await fetch(`${baseUrl}/features`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      featureId: "feature-dup",
      displayName: "Feature Dup Again",
      price: "6.00",
    }),
  });
  assert.equal(dupRes.status, 409);
  const dupBody = await dupRes.json();
  assert.equal(dupBody.error, "feature_already_exists");

  const fetchRes = await fetch(`${baseUrl}/features/feature-dup`);
  const fetched = await fetchRes.json();
  assert.equal(fetched.displayName, "Feature Dup");
  assert.equal(fetched.price, "5.00");
});

test("POST /features missing displayName returns 400", async () => {
  const res = await fetch(`${baseUrl}/features`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ featureId: "feature-b", price: "1.00" }),
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.error, "invalid_request");
});

test("POST /features with an invalid-slug featureId returns 400", async () => {
  const res = await fetch(`${baseUrl}/features`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      featureId: "Bad Id",
      displayName: "Bad",
      price: "1.00",
    }),
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.error, "invalid_request");
});

test("GET /features/:featureId for a nonexistent id returns 404", async () => {
  const res = await fetch(`${baseUrl}/features/does-not-exist`);
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.error, "not_found");
});
