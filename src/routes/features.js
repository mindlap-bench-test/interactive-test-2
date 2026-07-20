const express = require("express");
const {
  createFeature,
  getFeatureById,
  FeatureAlreadyExistsError,
} = require("../models/feature.js");

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function validateFeatureInput({ featureId, displayName, price } = {}) {
  const trimmedFeatureId = typeof featureId === "string" ? featureId.trim() : "";
  const trimmedDisplayName = typeof displayName === "string" ? displayName.trim() : "";
  const priceStr = String(price ?? "").trim();

  if (!trimmedFeatureId) {
    return { error: "featureId is required" };
  }
  if (!SLUG_RE.test(trimmedFeatureId)) {
    return { error: "featureId must be a lowercase slug (e.g. 'my-feature')" };
  }
  if (!trimmedDisplayName) {
    return { error: "displayName is required" };
  }
  if (!priceStr) {
    return { error: "price is required" };
  }
  const priceNum = Number(priceStr);
  if (!Number.isFinite(priceNum) || priceNum < 0) {
    return { error: "price must be a non-negative number" };
  }

  return {
    value: {
      featureId: trimmedFeatureId,
      displayName: trimmedDisplayName,
      price: priceStr,
    },
  };
}

function toFeatureResponse(row) {
  return {
    featureId: row.feature_id,
    displayName: row.display_name,
    price: row.price,
  };
}

const router = express.Router();

router.post("/features", (req, res) => {
  const { error, value } = validateFeatureInput(req.body || {});
  if (error) {
    return res.status(400).json({ error: "invalid_request", message: error });
  }
  try {
    const row = createFeature(value);
    return res.status(201).json(toFeatureResponse(row));
  } catch (err) {
    if (err instanceof FeatureAlreadyExistsError) {
      return res
        .status(409)
        .json({ error: "feature_already_exists", message: err.message });
    }
    throw err;
  }
});

router.get("/features/:featureId", (req, res) => {
  const row = getFeatureById(req.params.featureId);
  if (!row) {
    return res.status(404).json({
      error: "not_found",
      message: `Feature '${req.params.featureId}' not found`,
    });
  }
  return res.status(200).json(toFeatureResponse(row));
});

module.exports = router;
module.exports.validateFeatureInput = validateFeatureInput;
module.exports.toFeatureResponse = toFeatureResponse;
