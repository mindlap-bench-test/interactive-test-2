const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");

process.env.DB_PATH = path.join(
  os.tmpdir(),
  `admin-routes-test-${crypto.randomUUID()}.db`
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

test("GET /admin renders the form", async () => {
  const res = await fetch(`${baseUrl}/admin`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /text\/html/);
  const body = await res.text();
  assert.match(body, /<form/);
  assert.match(body, /name="featureId"/);
  assert.match(body, /name="displayName"/);
  assert.match(body, /name="price"/);
});

test("POST /admin/features with valid fields redirects and creates the feature", async () => {
  const res = await fetch(`${baseUrl}/admin/features`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      featureId: "feature-admin",
      displayName: "Feature Admin",
      price: "12.50",
    }),
    redirect: "manual",
  });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get("location"), "/admin?created=feature-admin");

  const confirmRes = await fetch(`${baseUrl}${res.headers.get("location")}`);
  assert.equal(confirmRes.status, 200);
  const confirmBody = await confirmRes.text();
  assert.match(confirmBody, /Feature Admin/);
  assert.match(confirmBody, /12\.50/);

  const apiRes = await fetch(`${baseUrl}/features/feature-admin`);
  assert.equal(apiRes.status, 200);
  const apiBody = await apiRes.json();
  assert.deepEqual(apiBody, {
    featureId: "feature-admin",
    displayName: "Feature Admin",
    price: "12.50",
  });
});

test("POST /admin/features with a duplicate featureId returns 409 with no redirect", async () => {
  await fetch(`${baseUrl}/admin/features`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      featureId: "feature-admin-dup",
      displayName: "Feature Admin Dup",
      price: "3.00",
    }),
  });

  const dupRes = await fetch(`${baseUrl}/admin/features`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      featureId: "feature-admin-dup",
      displayName: "Feature Admin Dup Again",
      price: "4.00",
    }),
    redirect: "manual",
  });
  assert.equal(dupRes.status, 409);
  const body = await dupRes.text();
  assert.match(body, /already exists/i);
});

test("POST /admin/features missing price returns 400 and echoes submitted values", async () => {
  const res = await fetch(`${baseUrl}/admin/features`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      featureId: "feature-missing-price",
      displayName: "Feature Missing Price",
    }),
    redirect: "manual",
  });
  assert.equal(res.status, 400);
  const body = await res.text();
  assert.match(body, /price is required/i);
  assert.match(body, /value="feature-missing-price"/);
  assert.match(body, /value="Feature Missing Price"/);
});
