const db = require("../db/index.js");

class FeatureAlreadyExistsError extends Error {
  constructor(featureId) {
    super(`Feature already exists: ${featureId}`);
    this.name = "FeatureAlreadyExistsError";
    this.featureId = featureId;
  }
}

function createFeature({ featureId, displayName, price }) {
  const stmt = db.prepare(
    "INSERT INTO features (feature_id, display_name, price) VALUES (?, ?, ?)"
  );
  try {
    stmt.run(featureId, displayName, price);
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_PRIMARYKEY") {
      throw new FeatureAlreadyExistsError(featureId);
    }
    throw error;
  }
  return getFeatureById(featureId);
}

function getFeatureById(featureId) {
  const row = db
    .prepare("SELECT * FROM features WHERE feature_id = ?")
    .get(featureId);
  return row || null;
}

module.exports = { createFeature, getFeatureById, FeatureAlreadyExistsError };
