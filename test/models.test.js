const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");

process.env.DB_PATH = path.join(
  os.tmpdir(),
  `models-test-${crypto.randomUUID()}.db`
);

const { createFeature, getFeatureById, FeatureAlreadyExistsError } = require("../src/models/feature.js");
const { createSubscription, getActiveSubscription } = require("../src/models/subscription.js");
const { getAuthContext, FIXED_ORG_ID, FIXED_USER_ID } = require("../src/auth/context.js");

test("createFeature then getFeatureById round-trips all fields", () => {
  const created = createFeature({
    featureId: "feature_a",
    displayName: "Feature A",
    price: "19.99",
  });
  assert.equal(created.feature_id, "feature_a");
  assert.equal(created.display_name, "Feature A");
  assert.equal(created.price, "19.99");

  const fetched = getFeatureById("feature_a");
  assert.deepEqual(fetched, created);
});

test("createFeature with a duplicate featureId throws FeatureAlreadyExistsError", () => {
  createFeature({
    featureId: "feature_dup",
    displayName: "Feature Dup",
    price: "5.00",
  });

  assert.throws(
    () =>
      createFeature({
        featureId: "feature_dup",
        displayName: "Feature Dup Again",
        price: "6.00",
      }),
    FeatureAlreadyExistsError
  );
});

test("createSubscription then getActiveSubscription returns the row with status active", () => {
  createFeature({
    featureId: "feature_sub",
    displayName: "Feature Sub",
    price: "9.99",
  });
  const created = createSubscription({
    featureId: "feature_sub",
    orgId: "org_x",
  });
  assert.equal(created.status, "active");

  const active = getActiveSubscription({
    featureId: "feature_sub",
    orgId: "org_x",
  });
  assert.deepEqual(active, created);
});

test("getActiveSubscription for a feature/org with no subscription returns null", () => {
  const result = getActiveSubscription({
    featureId: "feature_nonexistent",
    orgId: "org_nonexistent",
  });
  assert.equal(result, null);
});

test("getAuthContext returns the fixed org+user shape", () => {
  const ctx = getAuthContext();
  assert.deepEqual(ctx, { orgId: FIXED_ORG_ID, userId: FIXED_USER_ID });
});
