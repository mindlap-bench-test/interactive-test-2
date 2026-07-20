const crypto = require("node:crypto");
const db = require("../db/index.js");

function createSubscription({ featureId, orgId }) {
  const subscriptionId = crypto.randomUUID();
  const activatedAt = new Date().toISOString();
  const stmt = db.prepare(
    "INSERT INTO subscriptions (subscription_id, feature_id, org_id, status, activated_at) VALUES (?, ?, ?, 'active', ?)"
  );
  stmt.run(subscriptionId, featureId, orgId, activatedAt);
  return db
    .prepare("SELECT * FROM subscriptions WHERE subscription_id = ?")
    .get(subscriptionId);
}

function getActiveSubscription({ featureId, orgId }) {
  const row = db
    .prepare(
      "SELECT * FROM subscriptions WHERE feature_id = ? AND org_id = ? AND status = 'active'"
    )
    .get(featureId, orgId);
  return row || null;
}

module.exports = { createSubscription, getActiveSubscription };
